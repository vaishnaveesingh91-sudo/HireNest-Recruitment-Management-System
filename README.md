# HireNest Recruitment Management System

A portfolio full-stack project inspired by the HireNest Full Stack Developer Intern job description.

## Features
- Student registration and candidate listing
- Candidate search
- Resume filename/link field
- Hiring team dashboard with application statistics
- Update candidate status: Applied, Shortlisted, Selected, Rejected
- REST API built with Django REST Framework
- React + TypeScript frontend
- SQLite for easy local setup; PostgreSQL configuration included

## Tech stack
- Frontend: React, TypeScript, Vite
- Backend: Python, Django, Django REST Framework
- Database: SQLite by default; PostgreSQL supported through environment variables

## Requirements
- Python 3.10+
- Node.js 18+

## Run the backend
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```
Backend API: http://127.0.0.1:8000/api/candidates/

## Run the frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (usually http://localhost:5173).

## PostgreSQL (optional)
Install `psycopg[binary]` (already included in requirements) and set:
```bash
# Windows PowerShell example
$env:DB_NAME="HireNest_db"
$env:DB_USER="postgres"
$env:DB_PASSWORD="your_password"
$env:DB_HOST="localhost"
$env:DB_PORT="5432"
```
Create the database `HireNest_db`, then run migrations.

## Demo workflow
1. Open the dashboard.
2. Register a sample candidate using the form.
3. See the candidate appear in the table.
4. Change the candidate's status using the dropdown.
5. Observe the dashboard counts update.

## Notes for submission
- This is a learning/portfolio project, not an official HireNest product.
- Add your own name, screenshots, and GitHub repository link before submitting.
- Do not claim that it is deployed or used by real users unless you actually deploy it.
- Resume uploads are represented by a URL/filename field in this starter version; secure file storage can be added next.
