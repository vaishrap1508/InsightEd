# InsightEd
### AI-Powered Student Performance & Career Analytics Platform

InsightED is an AI-powered educational platform that helps students monitor their academic performance, identify skill gaps, explore career opportunities, and receive personalized learning recommendations through an intelligent and interactive dashboard.
The platform combines academic analytics, machine learning, career intelligence, and AI-powered guidance into a single modern web application.


## Running it locally

You need Node.js 20+ and Python 3.11+. Run these from the project root (macOS/Linux).

**1. Backend (first time only)**

```bash
cd backend
python3 -m venv venv
./venv/bin/pip install -r requirements.txt
cp .env.example .env        # then set SECRET_KEY
./venv/bin/python seed_data.py    # demo accounts, subjects, 200 sample students
./venv/bin/python seed_roles.py   # career roles and skills
cd ..
```

**2. Frontend (first time only)**

```bash
npm install
cp .env.example .env.local
```

**3. Start both**

```bash
npm run dev:all
```

Open http://localhost:3001.

| Demo account | Login | Password |
| --- | --- | --- |
| Student | `aarav@insighted.demo` | `Demo@1234` |
| Faculty (Neural Networks, Computer Vision) | `faculty@insighted.demo` | `Faculty@1234` |
| Faculty (the other four subjects) | `priya@insighted.demo` | `Faculty@1234` |
| Admin | `admin@insighted.demo` | `Admin@1234` |

Already set up before? Run `cd backend && ./venv/bin/python seed_data.py` once more to add the
staff accounts, their classes and sample company drives. It resets Aarav's demo records and moves his
reminders to today, so run it on the day of a demo too.

### Setting up classes

Sign in as admin on the Faculty / Admin tab to add faculty accounts and subjects, assign classes, and
edit students' section, semester, CGPA, credits and backlogs, and list company drives.

### Entering marks and attendance

Sign in on the Faculty tab, pick a class and fill in the table, or download the CSV, edit it and
upload it. Nothing is stored until you press **Save changes**. Blank CSV cells leave the existing
value as it is. New students must sign up with their roll number first; then add them to the class.

### Login problems

| Message | What to do |
| --- | --- |
| Can't reach the InsightED server | The backend isn't running. Use `npm run dev:all`. |
| Incorrect email/roll number or password | If it's a demo account, run `seed_data.py` first. |
| Too many attempts | That account is locked for 15 minutes after 5 wrong passwords. |
| This account is a student account | Switch to the Student tab. |
