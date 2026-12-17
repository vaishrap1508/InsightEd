"""Career recommendation, skill extraction, and ATS resume scoring service."""
import io
import re
from dataclasses import dataclass

from pypdf import PdfReader
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import Session, joinedload

from ..models import CareerRole, Resume, RoleSkill, Skill, SkillSource, Student, StudentSkill

MAX_RESUME_BYTES = 2 * 1024 * 1024  # 2 MB

_SECTION_PATTERNS = [
    re.compile(r"\beducation\b", re.IGNORECASE),
    re.compile(r"\b(?:technical\s+)?skills?\b", re.IGNORECASE),
    re.compile(r"\bprojects?\b", re.IGNORECASE),
    re.compile(r"\b(?:work\s+)?(?:experience|internships?)\b", re.IGNORECASE),
    re.compile(r"\bcertifications?\b", re.IGNORECASE),
]

_GITHUB_PATTERN = re.compile(r"(?:github\.com|\bgithub\b)", re.IGNORECASE)
_LINKEDIN_PORTFOLIO_PATTERN = re.compile(
    r"(?:linkedin\.com|\blinkedin\b|\bportfolio\b)", re.IGNORECASE
)
_URL_PATTERN = re.compile(r"https?://[^\s)>\]\"']+", re.IGNORECASE)


@dataclass
class RoleMatchResult:
    role: CareerRole
    match_score: float       # M in [0, 1]
    cosine_similarity: float
    coverage: float          # C in [0, 1]
    missing_skills: list[dict]


def extract_pdf_text(content: bytes) -> str:
    """Extract text from PDF bytes using pypdf; raises ValueError on bad/scanned PDFs."""
    try:
        reader = PdfReader(io.BytesIO(content))
    except Exception as exc:  # noqa: BLE001
        raise ValueError(
            "Could not read PDF file. Please upload a valid text-based PDF."
        ) from exc

    pages_text: list[str] = []
    for page in reader.pages:
        try:
            text = page.extract_text() or ""
        except Exception:  # noqa: BLE001
            text = ""
        if text.strip():
            pages_text.append(text.strip())

    full_text = "\n".join(pages_text).strip()
    if len(re.findall(r"[A-Za-z0-9]", full_text)) < 10:
        raise ValueError(
            "No selectable text found in PDF (scanned or empty PDF). Please upload a text-based PDF."
        )
    return full_text


def extract_skills(text: str, db: Session) -> dict[int, tuple[Skill, int, int]]:
    """Case-insensitive whole-word match against known skills.

    Proficiency is 70 if mentioned once, 85 if mentioned more than once.
    """
    if not text or not text.strip():
        return {}

    skills = db.query(Skill).all()
    found: dict[int, tuple[Skill, int, int]] = {}
    for skill in skills:
        pattern = re.compile(
            rf"(?<![A-Za-z0-9]){re.escape(skill.name)}(?![A-Za-z0-9])",
            re.IGNORECASE,
        )
        matches = pattern.findall(text)
        count = len(matches)
        if count > 0:
            proficiency = 85 if count > 1 else 70
            found[skill.id] = (skill, proficiency, count)
    return found


def upsert_resume_skills(
    student: Student, extracted: dict[int, tuple[Skill, int, int]], db: Session
) -> None:
    """Upsert extracted resume skills into student_skills with source='resume'."""
    existing_rows = {row.skill_id: row for row in student.skills}

    # Remove previous resume-only skills no longer present in the new upload
    for skill_id, row in list(existing_rows.items()):
        if row.source == SkillSource.resume and skill_id not in extracted:
            db.delete(row)

    for skill_id, (_skill, proficiency, _count) in extracted.items():
        row = existing_rows.get(skill_id)
        if row is None:
            db.add(
                StudentSkill(
                    student_id=student.id,
                    skill_id=skill_id,
                    proficiency=proficiency,
                    source=SkillSource.resume,
                )
            )
        else:
            row.proficiency = proficiency
            row.source = SkillSource.resume

    db.flush()
    db.refresh(student)


def _role_coverage(
    role: CareerRole, student_skills_map: dict[int, int]
) -> tuple[float, list[dict]]:
    """Compute weighted skill coverage C and missing skills sorted by weight."""
    req_skills = list(role.required_skills)
    if not req_skills:
        return 0.0, []

    total_weight = sum(rs.weight for rs in req_skills)
    weighted_sum = 0.0
    missing: list[dict] = []

    for rs in req_skills:
        current = int(student_skills_map.get(rs.skill_id, 0))
        req_level = max(int(rs.min_proficiency), 1)
        weighted_sum += rs.weight * min(current / req_level, 1.0)
        if current < req_level:
            missing.append(
                {
                    "skill_id": rs.skill_id,
                    "name": rs.skill.name if rs.skill else f"Skill {rs.skill_id}",
                    "weight": rs.weight,
                    "required_level": req_level,
                    "current_level": current,
                    "gap": req_level - current,
                }
            )

    coverage = (weighted_sum / total_weight) if total_weight > 0 else 0.0
    missing.sort(key=lambda item: (-item["weight"], -item["gap"], item["name"]))
    return coverage, missing


def match(resume_text: str, student: Student, db: Session) -> list[RoleMatchResult]:
    """Rank all career roles using M = 0.4 * cos + 0.6 * C."""
    roles = (
        db.query(CareerRole)
        .options(joinedload(CareerRole.required_skills).joinedload(RoleSkill.skill))
        .order_by(CareerRole.id.asc())
        .all()
    )
    if not roles:
        return []

    clean_resume = (resume_text or "").strip()
    role_docs = [(role.description or role.title) for role in roles]

    if clean_resume:
        vectorizer = TfidfVectorizer(ngram_range=(1, 2), stop_words="english")
        try:
            tfidf_matrix = vectorizer.fit_transform([clean_resume] + role_docs)
            cos_scores = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:])[0]
        except ValueError:
            cos_scores = [0.0] * len(roles)
    else:
        cos_scores = [0.0] * len(roles)

    student_skills_map = {ss.skill_id: ss.proficiency for ss in student.skills}

    results: list[RoleMatchResult] = []
    for idx, role in enumerate(roles):
        cos_val = float(cos_scores[idx])
        cov_val, missing = _role_coverage(role, student_skills_map)
        score_m = 0.4 * cos_val + 0.6 * cov_val
        results.append(
            RoleMatchResult(
                role=role,
                match_score=score_m,
                cosine_similarity=cos_val,
                coverage=cov_val,
                missing_skills=missing,
            )
        )

    results.sort(key=lambda r: (-r.match_score, -r.coverage, r.role.id))
    return results


def resume_score(
    text: str,
    target_role: CareerRole | None,
    student_skills_map: dict[int, int],
) -> dict:
    """Compute overall ATS score (0-100) and four sub-scores for a resume."""
    # 1. Keyword relevance: coverage C for target role x 100
    if target_role is not None:
        cov, missing_list = _role_coverage(target_role, student_skills_map)
        keyword_score = round(cov * 100.0)
        matched_keywords = [
            rs.skill.name
            for rs in sorted(target_role.required_skills, key=lambda r: -r.weight)
            if rs.skill and student_skills_map.get(rs.skill_id, 0) > 0
        ]
        missing_keywords = [item["name"] for item in missing_list]
    else:
        keyword_score = 0
        matched_keywords = []
        missing_keywords = []

    # 2. Quantified impact: share of lines with numbers or %, scaled so >=30% = 100
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    if lines:
        quant_lines = sum(1 for ln in lines if re.search(r"(\d|%)", ln))
        impact_score = round(min(100.0, ((quant_lines / len(lines)) / 0.30) * 100.0))
    else:
        impact_score = 0

    # 3. Structure & length: sections found / 5 * 100, -20 if <250 or >1000 words
    found_sections = sum(1 for pat in _SECTION_PATTERNS if pat.search(text))
    word_count = len(text.split())
    structure_raw = (found_sections / 5.0) * 100.0
    if word_count < 250 or word_count > 1000:
        structure_raw -= 20.0
    structure_score = round(max(0.0, min(100.0, structure_raw)))

    # 4. Profile links: GitHub +50, LinkedIn or portfolio URL +50
    links_score = 0
    if _GITHUB_PATTERN.search(text):
        links_score += 50

    has_linkedin_or_portfolio = bool(_LINKEDIN_PORTFOLIO_PATTERN.search(text))
    if not has_linkedin_or_portfolio:
        other_urls = [
            url for url in _URL_PATTERN.findall(text) if "github.com" not in url.lower()
        ]
        has_linkedin_or_portfolio = len(other_urls) > 0
    if has_linkedin_or_portfolio:
        links_score += 50

    overall = round(
        0.4 * keyword_score
        + 0.2 * impact_score
        + 0.2 * structure_score
        + 0.2 * links_score
    )

    return {
        "overall": int(max(0, min(100, overall))),
        "sub_scores": {
            "keyword_relevance": int(keyword_score),
            "quantified_impact": int(impact_score),
            "structure_length": int(structure_score),
            "profile_links": int(links_score),
        },
        "word_count": word_count,
        "sections_found": found_sections,
        "matched_keywords": matched_keywords,
        "missing_keywords": missing_keywords,
    }


def resolve_target_role(
    student: Student, recommendations: list[RoleMatchResult]
) -> tuple[CareerRole | None, bool]:
    """Return (target_role, is_explicit) using target_role_id or top match."""
    if student.target_role_id is not None:
        for rec in recommendations:
            if rec.role.id == student.target_role_id:
                return rec.role, True
    if recommendations:
        return recommendations[0].role, False
    return None, False


def get_latest_resume_record(student_id: int, db: Session) -> Resume | None:
    """Return the most recently uploaded resume for a student."""
    return (
        db.query(Resume)
        .filter(Resume.student_id == student_id)
        .order_by(Resume.uploaded_at.desc(), Resume.id.desc())
        .first()
    )
