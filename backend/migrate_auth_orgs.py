"""Safe, idempotent SQLite migration for organizations and SSO-ready user columns.

Run from backend/:
    python migrate_auth_orgs.py
"""
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "insighted.db"


def _col_info(conn: sqlite3.Connection, table: str) -> dict[str, tuple]:
    return {row[1]: row for row in conn.execute(f"PRAGMA table_info({table})").fetchall()}


def migrate(db_path: Path = DB_PATH) -> None:
    conn = sqlite3.connect(db_path)
    try:
        conn.execute("PRAGMA foreign_keys = OFF")

        # 1. Create organizations table & seed HITAM
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS organizations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name VARCHAR(200) NOT NULL,
                email_domain VARCHAR(120) UNIQUE,
                sso_provider VARCHAR(40),
                sso_enabled BOOLEAN NOT NULL DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        existing_org = conn.execute(
            "SELECT id FROM organizations WHERE lower(email_domain) = 'hitam.org'"
        ).fetchone()
        if existing_org is None:
            conn.execute(
                """
                INSERT INTO organizations (name, email_domain, sso_provider, sso_enabled)
                VALUES (?, ?, ?, ?)
                """,
                ("Hyderabad Institute of Technology and Management", "hitam.org", None, 0),
            )

        # 2. Add new columns to users if missing
        user_cols = _col_info(conn, "users")
        new_user_cols = [
            ("auth_provider", "VARCHAR(30) NOT NULL DEFAULT 'password'"),
            ("organization_id", "INTEGER REFERENCES organizations(id)"),
            ("email_verified", "BOOLEAN NOT NULL DEFAULT 0"),
            ("last_login_at", "DATETIME"),
            ("failed_login_count", "INTEGER NOT NULL DEFAULT 0"),
            ("locked_until", "DATETIME"),
        ]
        for col_name, col_def in new_user_cols:
            if col_name not in user_cols:
                conn.execute(f"ALTER TABLE users ADD COLUMN {col_name} {col_def}")

        conn.execute(
            "UPDATE users SET auth_provider = 'password' WHERE auth_provider IS NULL OR auth_provider = ''"
        )

        # 3. Make users.password_hash nullable if currently NOT NULL
        user_cols = _col_info(conn, "users")
        if user_cols.get("password_hash") and user_cols["password_hash"][3] == 1:
            conn.execute(
                """
                CREATE TABLE users_new (
                    id INTEGER PRIMARY KEY,
                    email VARCHAR(255) NOT NULL UNIQUE,
                    password_hash VARCHAR(255),
                    full_name VARCHAR(120) NOT NULL,
                    role VARCHAR(20) NOT NULL DEFAULT 'student',
                    is_active BOOLEAN NOT NULL DEFAULT 1,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    auth_provider VARCHAR(30) NOT NULL DEFAULT 'password',
                    organization_id INTEGER REFERENCES organizations(id),
                    email_verified BOOLEAN NOT NULL DEFAULT 0,
                    last_login_at DATETIME,
                    failed_login_count INTEGER NOT NULL DEFAULT 0,
                    locked_until DATETIME
                )
                """
            )
            conn.execute(
                """
                INSERT INTO users_new (
                    id, email, password_hash, full_name, role, is_active, created_at,
                    auth_provider, organization_id, email_verified, last_login_at,
                    failed_login_count, locked_until
                )
                SELECT
                    id, email, password_hash, full_name, role, is_active, created_at,
                    auth_provider, organization_id, email_verified, last_login_at,
                    failed_login_count, locked_until
                FROM users
                """
            )
            conn.execute("DROP TABLE users")
            conn.execute("ALTER TABLE users_new RENAME TO users")
            conn.execute("CREATE UNIQUE INDEX IF NOT EXISTS ix_users_email ON users (email)")

        # 4. Make students.roll_no nullable if currently NOT NULL (optional roll_no on signup)
        stu_cols = _col_info(conn, "students")
        if stu_cols.get("roll_no") and stu_cols["roll_no"][3] == 1:
            conn.execute(
                """
                CREATE TABLE students_new (
                    id INTEGER PRIMARY KEY,
                    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
                    roll_no VARCHAR(20) UNIQUE,
                    branch VARCHAR(40) NOT NULL DEFAULT 'CSE',
                    section VARCHAR(5),
                    current_semester INTEGER NOT NULL DEFAULT 7,
                    batch_year INTEGER NOT NULL,
                    cgpa FLOAT,
                    credits_earned INTEGER NOT NULL DEFAULT 0,
                    active_backlogs INTEGER NOT NULL DEFAULT 0,
                    weekly_study_hours FLOAT,
                    target_role_id INTEGER REFERENCES career_roles(id),
                    target_cgpa FLOAT,
                    attendance_alert_threshold INTEGER NOT NULL DEFAULT 75,
                    mentor_id INTEGER REFERENCES faculty(id),
                    linkedin_url VARCHAR(255),
                    github_url VARCHAR(255),
                    leetcode_url VARCHAR(255)
                )
                """
            )
            conn.execute(
                """
                INSERT INTO students_new (
                    id, user_id, roll_no, branch, section, current_semester, batch_year,
                    cgpa, credits_earned, active_backlogs, weekly_study_hours, target_role_id,
                    target_cgpa, attendance_alert_threshold, mentor_id, linkedin_url,
                    github_url, leetcode_url
                )
                SELECT
                    id, user_id, roll_no, branch, section, current_semester, batch_year,
                    cgpa, credits_earned, active_backlogs, weekly_study_hours, target_role_id,
                    target_cgpa, attendance_alert_threshold, mentor_id, linkedin_url,
                    github_url, leetcode_url
                FROM students
                """
            )
            conn.execute("DROP TABLE students")
            conn.execute("ALTER TABLE students_new RENAME TO students")
            conn.execute("CREATE UNIQUE INDEX IF NOT EXISTS ix_students_roll_no ON students (roll_no)")

        conn.commit()
    finally:
        conn.execute("PRAGMA foreign_keys = ON")
        conn.close()


if __name__ == "__main__":
    migrate()
    conn = sqlite3.connect(DB_PATH)
    print("organizations:", conn.execute("SELECT id, name, email_domain, sso_enabled FROM organizations").fetchall())
    print("users cols:", [r[1] for r in conn.execute("PRAGMA table_info(users)")])
    print("user count:", conn.execute("SELECT count(*) FROM users").fetchone()[0])
    conn.close()
