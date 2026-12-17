-- Run after schema.sql in a new database.
-- Calculate progress for each pipeline, including pipelines without laying records.
CREATE OR REPLACE VIEW pipeline_progress AS
SELECT
    p.pipeline_id,
    p.project_id,
    p.pipeline_name,
    p.planned_length_m,
    COALESCE(SUM(l.length_laid_m), 0) AS laid_length_m,
    p.planned_length_m - COALESCE(SUM(l.length_laid_m), 0) AS remaining_length_m,
    ROUND(COALESCE(SUM(l.length_laid_m), 0) / p.planned_length_m * 100, 1) AS progress_percent,
    p.status,
    MAX(l.date_of_laying) AS last_laying_date
FROM pipeline_master p
LEFT JOIN pipeline_laying l ON p.pipeline_id = l.pipeline_id
GROUP BY p.pipeline_id, p.project_id, p.pipeline_name, p.planned_length_m, p.status;

-- Aggregate pipeline totals to avoid counting planned lengths more than once.
CREATE OR REPLACE VIEW project_progress AS
SELECT
    p.project_id,
    p.project_name,
    p.location,
    COUNT(pp.pipeline_id) AS total_pipelines,
    COALESCE(SUM(pp.planned_length_m), 0) AS planned_length_m,
    COALESCE(SUM(pp.laid_length_m), 0) AS laid_length_m,
    COALESCE(SUM(pp.remaining_length_m), 0) AS remaining_length_m,
    COALESCE(ROUND(SUM(pp.laid_length_m) / NULLIF(SUM(pp.planned_length_m), 0) * 100, 1), 0) AS progress_percent,
    COUNT(CASE WHEN pp.status = 'Complete' THEN 1 END) AS complete_pipelines,
    COUNT(CASE WHEN pp.status = 'Pending' THEN 1 END) AS pending_pipelines
FROM project_master p
LEFT JOIN pipeline_progress pp ON p.project_id = pp.project_id
GROUP BY p.project_id, p.project_name, p.location;

-- Check the project report.
SELECT * FROM project_progress ORDER BY project_id;

-- Check the overall summary.
SELECT
    COUNT(*) AS total_projects,
    COALESCE(SUM(total_pipelines), 0) AS total_pipelines,
    COALESCE(SUM(planned_length_m), 0) AS planned_length_m,
    COALESCE(SUM(laid_length_m), 0) AS laid_length_m,
    COALESCE(SUM(remaining_length_m), 0) AS remaining_length_m,
    COALESCE(ROUND(SUM(laid_length_m) / NULLIF(SUM(planned_length_m), 0) * 100, 1), 0) AS overall_progress,
    COALESCE(SUM(complete_pipelines), 0) AS complete_pipelines,
    COALESCE(SUM(pending_pipelines), 0) AS pending_pipelines
FROM project_progress;

-- Check the pipeline report for South Zone.
SELECT * FROM pipeline_progress WHERE project_id = 'PRJ03' ORDER BY pipeline_id;
