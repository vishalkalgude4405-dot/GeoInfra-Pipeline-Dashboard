# Project-Wise Pipeline Progress Dashboard

This project tracks the progress of water supply pipelines. The dashboard shows planned, laid and remaining pipeline lengths, progress percentages and pipeline status. Users can filter the dashboard by project.

## Tech Stack
- Frontend: React, Vite, Chart.js, react-chartjs-2
- Backend: Python, FastAPI, Uvicorn, psycopg2
- Database: PostgreSQL

## Project Structure
- `backend/` - API and database connection
- `frontend/` - React dashboard
- `database/` - SQL scripts and sample data
- `screenshots/` - Dashboard screenshots
- `DESIGN_NOTE.md` - Database design and calculations

## How to Run (Windows PowerShell)

### 1. Database
Create an empty database named `geoinfra_db` in PostgreSQL using pgAdmin. Run `database/schema.sql` once, then run `database/reports.sql` in the Query Tool.

### 2. Backend
Open a terminal in the main project folder and run:
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```
Update `.env` with your PostgreSQL credentials. The default port is `5432`. Keep this file private.

Start the backend:
```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```
API documentation: http://127.0.0.1:8000/docs

### 3. Frontend
Open another terminal in the main project folder and run:
```powershell
cd frontend
npm.cmd ci
npm.cmd run dev -- --port 5173 --strictPort
```
Open http://localhost:5173/ and keep both servers running.

## API Endpoints
| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/projects` | Project list |
| GET | `/api/dashboard/summary` | Dashboard summary |
| GET | `/api/dashboard/projects` | Project-wise progress |
| GET | `/api/projects/{project_id}/pipelines` | Pipeline details |

The summary and project-wise progress APIs support filtering using `?project_id=PRJ03`.

## Expected Output
The sample data contains 3 projects, 8 pipelines and 13 laying records.

| Project | Pipelines | Planned (m) | Laid (m) | Remaining (m) | Progress | Complete / Pending |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| All Projects | 8 | 2580 | 1740 | 840 | 67.4% | 2 / 6 |
| PRJ01 | 3 | 1000 | 800 | 200 | 80.0% | 1 / 2 |
| PRJ02 | 2 | 650 | 500 | 150 | 76.9% | 1 / 1 |
| PRJ03 | 3 | 930 | 440 | 490 | 47.3% | 0 / 3 |

PL-08 has no laying records, so it shows 0 m laid, 150 m remaining, 0.0% progress and no last laying date. Pipeline status comes from the pipeline master table.

The application is a reporting dashboard. Data entry, authentication and deployment are not included.
