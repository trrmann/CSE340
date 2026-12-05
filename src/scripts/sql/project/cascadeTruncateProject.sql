-- Also empties {{schema}}.project_category and {{schema}}.project_volunteer
TRUNCATE TABLE {{schema}}.project RESTART IDENTITY CASCADE;
