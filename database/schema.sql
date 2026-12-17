-- Create tables in a new, empty geoinfra_db database.
BEGIN;

CREATE TABLE project_master (
    project_id VARCHAR(10) PRIMARY KEY,
    project_name VARCHAR(150) NOT NULL,
    location VARCHAR(100) NOT NULL,
    start_date DATE NOT NULL
);

CREATE TABLE pipeline_master (
    pipeline_id VARCHAR(10) PRIMARY KEY,
    project_id VARCHAR(10) NOT NULL,
    pipeline_name VARCHAR(150) NOT NULL,
    diameter_mm INTEGER NOT NULL CHECK (diameter_mm > 0),
    material VARCHAR(20) NOT NULL,
    planned_length_m NUMERIC(10,2) NOT NULL CHECK (planned_length_m > 0),
    status VARCHAR(20) NOT NULL CHECK (status IN ('Complete', 'Pending')),
    FOREIGN KEY (project_id) REFERENCES project_master(project_id),
    UNIQUE (pipeline_id, project_id)
);

CREATE TABLE pipeline_laying (
    laying_id VARCHAR(10) PRIMARY KEY,
    pipeline_id VARCHAR(10) NOT NULL,
    user_id VARCHAR(10) NOT NULL,
    project_id VARCHAR(10) NOT NULL,
    date_of_laying DATE NOT NULL,
    length_laid_m NUMERIC(10,2) NOT NULL CHECK (length_laid_m > 0),
    FOREIGN KEY (project_id) REFERENCES project_master(project_id),
    FOREIGN KEY (pipeline_id, project_id)
        REFERENCES pipeline_master(pipeline_id, project_id)
);

-- Insert sample projects.
INSERT INTO project_master VALUES
('PRJ01', 'North Zone Water Supply Scheme', 'Pune', '2026-09-01'),
('PRJ02', 'East Zone Distribution Network', 'Pune', '2026-09-15'),
('PRJ03', 'South Zone Trunk Main', 'Pune', '2026-10-01');

-- Insert sample pipelines.
INSERT INTO pipeline_master VALUES
('PL-01', 'PRJ01', 'Main Line A', 300, 'DI', 500, 'Complete'),
('PL-02', 'PRJ01', 'Branch Line A1', 160, 'HDPE', 300, 'Pending'),
('PL-03', 'PRJ01', 'Branch Line A2', 110, 'HDPE', 200, 'Pending'),
('PL-04', 'PRJ02', 'Main Line B', 250, 'DI', 400, 'Pending'),
('PL-05', 'PRJ02', 'Branch Line B1', 110, 'HDPE', 250, 'Complete'),
('PL-06', 'PRJ03', 'Trunk Main C', 315, 'HDPE', 600, 'Pending'),
('PL-07', 'PRJ03', 'Branch Line C1', 160, 'HDPE', 180, 'Pending'),
('PL-08', 'PRJ03', 'Branch Line C2', 110, 'HDPE', 150, 'Pending');

-- Insert daily pipeline laying records.
INSERT INTO pipeline_laying VALUES
('L001', 'PL-01', 'U01', 'PRJ01', '2026-10-05', 200),
('L002', 'PL-01', 'U01', 'PRJ01', '2026-10-12', 180),
('L003', 'PL-01', 'U02', 'PRJ01', '2026-10-20', 120),
('L004', 'PL-02', 'U02', 'PRJ01', '2026-10-22', 150),
('L005', 'PL-02', 'U01', 'PRJ01', '2026-11-03', 90),
('L006', 'PL-03', 'U03', 'PRJ01', '2026-11-05', 60),
('L007', 'PL-04', 'U03', 'PRJ02', '2026-10-08', 140),
('L008', 'PL-04', 'U04', 'PRJ02', '2026-10-25', 110),
('L009', 'PL-05', 'U04', 'PRJ02', '2026-10-15', 130),
('L010', 'PL-05', 'U04', 'PRJ02', '2026-10-28', 120),
('L011', 'PL-06', 'U05', 'PRJ03', '2026-11-02', 220),
('L012', 'PL-07', 'U05', 'PRJ03', '2026-11-10', 90),
('L013', 'PL-06', 'U02', 'PRJ03', '2026-11-14', 130);

COMMIT;
