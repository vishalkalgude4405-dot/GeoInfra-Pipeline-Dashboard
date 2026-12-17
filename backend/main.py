
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from psycopg2.extras import RealDictCursor
from database import get_connection

app = FastAPI(title="Pipeline Progress Dashboard")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["GET"],
    allow_headers=["*"]
)


# Execute a database query
def fetch_data(query, params=()):
    connection = get_connection()

    try:
        with connection.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(query, params)
            return cursor.fetchall()
    finally:
        connection.close()


@app.get("/")
def home():
    return {"message": "Pipeline Progress API is running"}


# Get projects for the dropdown
@app.get("/api/projects")
def get_projects():
    query = """
        SELECT project_id, project_name, location
        FROM project_master
        ORDER BY project_id
    """
    return fetch_data(query)


# Get dashboard summary
@app.get("/api/dashboard/summary")
def get_summary(project_id: str = None):
    query = """
        SELECT
            COUNT(*) AS total_projects,
            COALESCE(SUM(total_pipelines), 0)
                AS total_pipelines,
            COALESCE(SUM(planned_length_m), 0)
                AS planned_length_m,
            COALESCE(SUM(laid_length_m), 0)
                AS laid_length_m,
            COALESCE(SUM(remaining_length_m), 0)
                AS remaining_length_m,
            COALESCE(ROUND(
                SUM(laid_length_m) /
                NULLIF(SUM(planned_length_m), 0) * 100, 1
            ), 0) AS overall_progress,
            COALESCE(SUM(complete_pipelines), 0)
                AS complete_pipelines,
            COALESCE(SUM(pending_pipelines), 0)
                AS pending_pipelines
        FROM project_progress
    """

    params = ()

    if project_id:
        query += " WHERE project_id = %s"
        params = (project_id,)

    result = fetch_data(query, params)
    return result[0]


# Get project-wise progress
@app.get("/api/dashboard/projects")
def get_project_progress(project_id: str = None):
    query = "SELECT * FROM project_progress"
    params = ()

    if project_id:
        query += " WHERE project_id = %s"
        params = (project_id,)

    query += " ORDER BY project_id"

    return fetch_data(query, params)


# Get pipelines of a selected project
@app.get("/api/projects/{project_id}/pipelines")
def get_pipelines(project_id: str):
    query = """
        SELECT *
        FROM pipeline_progress
        WHERE project_id = %s
        ORDER BY pipeline_id
    """

    return fetch_data(query, (project_id,))
