"""Resume analysis, career recommendations, and skill radar endpoints."""
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import CareerRole, Resume, RoleSkill, Student, User
from ..security import get_current_user
from ..services.career_service import (
    MAX_RESUME_BYTES,
    extract_pdf_text,
    extract_skills,
    get_latest_resume_record,
    match,
    resolve_target_role,
    resume_score,
    upsert_resume_skills,
)
from ..services.drive_service import upcoming_drives

router = APIRouter(prefix="/api/v1", tags=["career"])


def _require_student(current_user: User) -> Student:
    if current_user.student is None:
        raise HTTPException(status_code=404, detail="Student profile not found")
    return current_user.student


def _serialize_resume(
    record: Resume,
    student: Student,
    db: Session,
) -> dict:
    recommendations = match(record.extracted_text, student, db)
    target_role, is_explicit = resolve_target_role(student, recommendations)
    student_skills_map = {ss.skill_id: ss.proficiency for ss in student.skills}
    scored = resume_score(record.extracted_text, target_role, student_skills_map)

    extracted_skills = sorted(
        [
            {
                "skill_id": ss.skill_id,
                "name": ss.skill.name,
                "proficiency": ss.proficiency,
                "source": ss.source.value,
            }
            for ss in student.skills
            if ss.skill is not None
        ],
        key=lambda item: (-item["proficiency"], item["name"]),
    )

    return {
        "has_resume": True,
        "resume": {
            "id": record.id,
            "filename": record.filename,
            "uploaded_at": record.uploaded_at.isoformat() if record.uploaded_at else None,
            "ats_score": scored["overall"],
            "sub_scores": scored["sub_scores"],
            "word_count": scored["word_count"],
            "sections_found": scored["sections_found"],
            "matched_keywords": scored["matched_keywords"],
            "missing_keywords": scored["missing_keywords"],
            "target_role_id": target_role.id if target_role else None,
            "target_role_title": target_role.title if target_role else None,
            "target_role_explicit": is_explicit,
            "extracted_skills": extracted_skills,
        },
    }


@router.post("/resume")
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    if current_user.student is None:
        raise HTTPException(
            status_code=403,
            detail="Resume analysis is available for student accounts only.",
        )
    student = current_user.student
    filename = file.filename or "resume.pdf"
    if not filename.lower().endswith(".pdf") and file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF resumes (.pdf) are supported.")

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded PDF file is empty.")
    if len(content) > MAX_RESUME_BYTES:
        raise HTTPException(status_code=400, detail="Resume exceeds the 2 MB maximum file size.")

    try:
        extracted_text = extract_pdf_text(content)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    extracted_map = extract_skills(extracted_text, db)
    upsert_resume_skills(student, extracted_map, db)

    recommendations = match(extracted_text, student, db)
    target_role, _is_explicit = resolve_target_role(student, recommendations)
    student_skills_map = {ss.skill_id: ss.proficiency for ss in student.skills}
    scored = resume_score(extracted_text, target_role, student_skills_map)

    record = Resume(
        student_id=student.id,
        filename=filename,
        extracted_text=extracted_text,
        ats_score=float(scored["overall"]),
        matched_keywords=scored["matched_keywords"],
        missing_keywords=scored["missing_keywords"],
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    db.refresh(student)

    return _serialize_resume(record, student, db)


@router.get("/resume/latest")
def get_latest_resume(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    if current_user.student is None:
        return {"has_resume": False, "resume": None, "status": "not_applicable"}
    student = current_user.student
    record = get_latest_resume_record(student.id, db)
    if record is None:
        return {"has_resume": False, "resume": None}
    return _serialize_resume(record, student, db)


@router.get("/careers/roles")
def list_career_roles(
    _current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    roles = db.query(CareerRole).order_by(CareerRole.id.asc()).all()
    return [
        {
            "id": role.id,
            "title": role.title,
            "description": role.description,
            "min_cgpa": role.min_cgpa,
        }
        for role in roles
    ]


@router.get("/careers/recommend")
def recommend_careers(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    if current_user.student is None:
        return {
            "has_resume": False,
            "has_skills": False,
            "target_role": None,
            "recommendations": [],
            "status": "not_applicable",
        }
    student = current_user.student
    latest = get_latest_resume_record(student.id, db)
    resume_text = latest.extracted_text if latest else ""

    ranked = match(resume_text, student, db)
    target_role, is_explicit = resolve_target_role(student, ranked)

    top_5 = [
        {
            "role_id": item.role.id,
            "title": item.role.title,
            "description": item.role.description,
            "min_cgpa": item.role.min_cgpa,
            "match_score": round(item.match_score, 4),
            "match_pct": round(item.match_score * 100, 1),
            "cosine_similarity": round(item.cosine_similarity, 4),
            "coverage": round(item.coverage, 4),
            "missing_skills": item.missing_skills,
        }
        for item in ranked[:5]
    ]

    return {
        "has_resume": latest is not None,
        "has_skills": len(student.skills) > 0,
        "target_role": (
            {
                "id": target_role.id,
                "title": target_role.title,
                "is_explicit": is_explicit,
            }
            if target_role
            else None
        ),
        "recommendations": top_5,
    }


@router.get("/skills/radar")
def get_skills_radar(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    if current_user.student is None:
        return {
            "has_skills": False,
            "has_resume": False,
            "target_role": None,
            "role_match_pct": 0.0,
            "axes": [],
            "gaps": [],
            "status": "not_applicable",
        }
    student = current_user.student
    latest = get_latest_resume_record(student.id, db)
    resume_text = latest.extracted_text if latest else ""

    ranked = match(resume_text, student, db)
    target_role, is_explicit = resolve_target_role(student, ranked)
    if target_role is None:
        return {
            "has_skills": len(student.skills) > 0,
            "has_resume": latest is not None,
            "target_role": None,
            "role_match_pct": 0.0,
            "axes": [],
            "gaps": [],
        }

    # Ensure required_skills relationship is loaded
    target_role_full = (
        db.query(CareerRole)
        .options(joinedload(CareerRole.required_skills).joinedload(RoleSkill.skill))
        .filter(CareerRole.id == target_role.id)
        .first()
    )
    student_skills_map = {ss.skill_id: ss.proficiency for ss in student.skills}

    ordered_skills = sorted(
        list(target_role_full.required_skills) if target_role_full else [],
        key=lambda rs: (-rs.weight, -rs.min_proficiency, rs.skill.name if rs.skill else ""),
    )[:6]

    axes: list[dict] = []
    gaps: list[dict] = []
    matched_rec = next((r for r in ranked if r.role.id == target_role.id), None)

    for rs in ordered_skills:
        skill_name = rs.skill.name if rs.skill else f"Skill {rs.skill_id}"
        current_level = int(student_skills_map.get(rs.skill_id, 0))
        required_level = int(rs.min_proficiency)
        gap = max(0, required_level - current_level)
        axes.append(
            {
                "skill_id": rs.skill_id,
                "skill": skill_name,
                "current_level": current_level,
                "required_level": required_level,
                "weight": rs.weight,
                "gap": gap,
            }
        )
        if current_level < required_level:
            gaps.append(
                {
                    "skill_id": rs.skill_id,
                    "skill": skill_name,
                    "current_level": current_level,
                    "required_level": required_level,
                    "weight": rs.weight,
                    "gap": gap,
                }
            )

    gaps.sort(key=lambda item: (-item["weight"], -item["gap"], item["skill"]))

    return {
        "has_skills": len(student.skills) > 0,
        "has_resume": latest is not None,
        "target_role": {
            "id": target_role.id,
            "title": target_role.title,
            "is_explicit": is_explicit,
        },
        "role_match_pct": round((matched_rec.match_score * 100) if matched_rec else 0.0, 1),
        "coverage_pct": round((matched_rec.coverage * 100) if matched_rec else 0.0, 1),
        "axes": axes,
        "gaps": gaps,
    }


@router.get("/drives")
def list_drives(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    """Upcoming company drives with this student's eligibility."""
    return upcoming_drives(db, _require_student(current_user))
