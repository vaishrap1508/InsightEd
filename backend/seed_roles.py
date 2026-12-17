"""Idempotent seed script for InsightED career roles and skills catalogue.

Run from backend/:
    python seed_roles.py
"""
from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, engine
from app.models import CareerRole, RoleSkill, Skill

ROLES_DATA: list[dict] = [
    # ---------- Six core paper roles (exact profiles & weighted skills) ----------
    {
        "title": "Data Analyst",
        "description": "analyse business data with sql python pandas excel build dashboards in power bi tableau statistics reporting",
        "min_cgpa": 7.0,
        "skills": [
            ("SQL", "Data", 3, 70),
            ("Python", "Programming", 2, 60),
            ("Excel", "Analytics", 2, 60),
            ("Statistics", "Analytics", 2, 60),
            ("Power BI", "Analytics", 1, 50),
        ],
    },
    {
        "title": "Machine Learning Engineer",
        "description": "train and deploy machine learning models python scikit-learn pytorch tensorflow feature engineering mlops docker",
        "min_cgpa": 7.5,
        "skills": [
            ("Python", "Programming", 3, 80),
            ("Machine Learning", "AI/ML", 3, 70),
            ("Deep Learning", "AI/ML", 2, 60),
            ("SQL", "Data", 1, 50),
            ("Docker", "Cloud & DevOps", 1, 50),
        ],
    },
    {
        "title": "Full Stack Developer",
        "description": "build web applications react next.js node.js javascript typescript rest apis databases html css git",
        "min_cgpa": 7.0,
        "skills": [
            ("JavaScript", "Programming", 3, 70),
            ("React", "Frontend", 3, 70),
            ("Node.js", "Backend", 2, 60),
            ("SQL", "Data", 1, 50),
            ("Git", "Tools", 1, 50),
        ],
    },
    {
        "title": "Backend Developer",
        "description": "design rest apis and services java spring python fastapi databases sql postgresql caching docker",
        "min_cgpa": 7.0,
        "skills": [
            ("Java", "Programming", 2, 60),
            ("Python", "Programming", 2, 60),
            ("SQL", "Data", 3, 70),
            ("REST API", "Backend", 2, 60),
            ("Docker", "Cloud & DevOps", 1, 50),
        ],
    },
    {
        "title": "Cloud / DevOps Engineer",
        "description": "automate infrastructure on aws azure with docker kubernetes terraform ci/cd linux monitoring",
        "min_cgpa": 7.0,
        "skills": [
            ("AWS", "Cloud & DevOps", 3, 60),
            ("Docker", "Cloud & DevOps", 2, 60),
            ("Kubernetes", "Cloud & DevOps", 2, 50),
            ("Linux", "Systems", 2, 60),
            ("CI/CD", "Cloud & DevOps", 1, 50),
        ],
    },
    {
        "title": "Cybersecurity Analyst",
        "description": "monitor networks detect threats penetration testing linux networking siem incident response cryptography",
        "min_cgpa": 6.5,
        "skills": [
            ("Networking", "Security", 3, 70),
            ("Linux", "Systems", 2, 60),
            ("Security", "Security", 3, 60),
            ("Python", "Programming", 1, 40),
        ],
    },
    # ---------- Six additional common CS roles ----------
    {
        "title": "Frontend Developer",
        "description": "build responsive user interfaces html css javascript typescript react next.js tailwind accessibility git",
        "min_cgpa": 6.5,
        "skills": [
            ("JavaScript", "Programming", 3, 75),
            ("React", "Frontend", 3, 70),
            ("TypeScript", "Programming", 2, 65),
            ("HTML", "Frontend", 2, 70),
            ("CSS", "Frontend", 2, 70),
        ],
    },
    {
        "title": "Mobile Developer",
        "description": "build cross platform mobile applications react native flutter kotlin swift android ios rest api git",
        "min_cgpa": 6.5,
        "skills": [
            ("React Native", "Mobile", 3, 70),
            ("Flutter", "Mobile", 2, 60),
            ("JavaScript", "Programming", 2, 60),
            ("REST API", "Backend", 2, 60),
            ("Git", "Tools", 1, 50),
        ],
    },
    {
        "title": "Data Engineer",
        "description": "build etl data pipelines spark kafka airflow sql python postgresql data warehousing aws docker",
        "min_cgpa": 7.0,
        "skills": [
            ("SQL", "Data", 3, 75),
            ("Python", "Programming", 3, 70),
            ("Spark", "Data", 2, 60),
            ("AWS", "Cloud & DevOps", 2, 55),
            ("Docker", "Cloud & DevOps", 1, 50),
        ],
    },
    {
        "title": "Software Tester / QA",
        "description": "design test plans automated ui api testing selenium playwright pytest jira ci/cd bug tracking sql",
        "min_cgpa": 6.5,
        "skills": [
            ("Testing", "Quality", 3, 70),
            ("Python", "Programming", 2, 60),
            ("JavaScript", "Programming", 2, 55),
            ("SQL", "Data", 2, 50),
            ("CI/CD", "Cloud & DevOps", 1, 50),
        ],
    },
    {
        "title": "UI/UX Designer",
        "description": "design wireframes prototypes design systems figma user research usability testing accessibility html css",
        "min_cgpa": 6.0,
        "skills": [
            ("Figma", "Design", 3, 75),
            ("UI/UX", "Design", 3, 75),
            ("Prototyping", "Design", 2, 65),
            ("HTML", "Frontend", 1, 50),
            ("CSS", "Frontend", 1, 50),
        ],
    },
    {
        "title": "Product Analyst",
        "description": "analyse product funnels experimentation retention cohorts sql python excel statistics tableau power bi",
        "min_cgpa": 7.0,
        "skills": [
            ("SQL", "Data", 3, 70),
            ("Statistics", "Analytics", 3, 70),
            ("Excel", "Analytics", 2, 65),
            ("Python", "Programming", 2, 55),
            ("Power BI", "Analytics", 1, 50),
        ],
    },
]

# Extra CS skills recognized during resume extraction even if not direct weighted targets
EXTRA_SKILLS: list[tuple[str, str]] = [
    ("Pandas", "Data"),
    ("NumPy", "Data"),
    ("Tableau", "Analytics"),
    ("Scikit-learn", "AI/ML"),
    ("PyTorch", "AI/ML"),
    ("TensorFlow", "AI/ML"),
    ("MLOps", "AI/ML"),
    ("Next.js", "Frontend"),
    ("Tailwind CSS", "Frontend"),
    ("FastAPI", "Backend"),
    ("Spring", "Backend"),
    ("PostgreSQL", "Data"),
    ("MongoDB", "Data"),
    ("Azure", "Cloud & DevOps"),
    ("Terraform", "Cloud & DevOps"),
    ("SIEM", "Security"),
    ("Cryptography", "Security"),
    ("Kotlin", "Mobile"),
    ("Swift", "Mobile"),
    ("Kafka", "Data"),
    ("Airflow", "Data"),
    ("Selenium", "Quality"),
    ("Playwright", "Quality"),
    ("Pytest", "Quality"),
    ("C++", "Programming"),
]


def _get_or_create_skill(db: Session, name: str, category: str | None) -> Skill:
    skill = db.query(Skill).filter(Skill.name == name).first()
    if skill is None:
        skill = Skill(name=name, category=category)
        db.add(skill)
        db.flush()
    elif category and not skill.category:
        skill.category = category
    return skill


def seed_roles(db: Session) -> tuple[int, int]:
    """Upsert career roles, skills, and weighted role-skill mappings."""
    for name, category in EXTRA_SKILLS:
        _get_or_create_skill(db, name, category)

    for item in ROLES_DATA:
        role = db.query(CareerRole).filter(CareerRole.title == item["title"]).first()
        if role is None:
            role = CareerRole(
                title=item["title"],
                description=item["description"],
                min_cgpa=item.get("min_cgpa"),
            )
            db.add(role)
            db.flush()
        else:
            role.description = item["description"]
            role.min_cgpa = item.get("min_cgpa")

        desired_skill_ids: set[int] = set()
        for skill_name, category, weight, min_prof in item["skills"]:
            skill = _get_or_create_skill(db, skill_name, category)
            desired_skill_ids.add(skill.id)
            rs = (
                db.query(RoleSkill)
                .filter(RoleSkill.role_id == role.id, RoleSkill.skill_id == skill.id)
                .first()
            )
            if rs is None:
                db.add(
                    RoleSkill(
                        role_id=role.id,
                        skill_id=skill.id,
                        weight=float(weight),
                        min_proficiency=int(min_prof),
                    )
                )
            else:
                rs.weight = float(weight)
                rs.min_proficiency = int(min_prof)

        # Keep role_skills clean if weights/skills change on re-seed
        for existing_rs in list(role.required_skills):
            if existing_rs.skill_id not in desired_skill_ids:
                db.delete(existing_rs)

    db.commit()
    role_count = db.query(CareerRole).count()
    skill_count = db.query(Skill).count()
    return role_count, skill_count


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    session = SessionLocal()
    try:
        roles, skills = seed_roles(session)
        print(f"Seeded {roles} career roles and {skills} skills.")
    finally:
        session.close()
