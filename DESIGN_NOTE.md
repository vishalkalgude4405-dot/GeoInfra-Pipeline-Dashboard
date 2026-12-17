# Database Design and Calculations

## Table design

The database uses three related tables. `project_master` stores one record for each water supply project. `pipeline_master` stores pipeline information, including its planned length, material and status. Each pipeline belongs to a project. `pipeline_laying` stores individual laying entries, including the date, length laid and user ID.

The relationship from projects to pipelines and from pipelines to laying entries is one-to-many. Primary keys uniquely identify each record. Foreign keys maintain the relationships, and a composite foreign key ensures a laying entry belongs to the correct pipeline and project. Check constraints prevent non-positive planned lengths, diameters and laying quantities and restrict pipeline status to Complete or Pending.

## Report calculations

- Laid length = sum of laying entries for each pipeline.
- Remaining length = planned length minus laid length.
- Progress (%) = laid length divided by planned length, multiplied by 100 and rounded to one decimal place.
- Last laying date = maximum laying date for the pipeline.
- Project and overall progress use the total laid length divided by total planned length, rather than averaging individual percentages.

The `pipeline_progress` view uses a LEFT JOIN and COALESCE so pipelines without laying entries are included with zero laid length. The `project_progress` view aggregates these pipeline-level results, which avoids counting planned length multiple times. Complete and Pending counts use the status stored in the pipeline master.

## Application flow

The React dashboard sends requests to FastAPI. The backend queries PostgreSQL and returns the results as JSON. Selecting a project changes the API filter and updates the summary, chart and tables. Database credentials are stored in a local `.env` file rather than in source code.

## Sample checks

The expected overall progress is 67.4%. South Zone (PRJ03) has 47.3% progress, and PL-08 appears with 0.0% progress even though it has no laying records.
