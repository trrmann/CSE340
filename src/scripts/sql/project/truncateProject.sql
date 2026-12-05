-- Fails if project_category or project_volunteer references project; use cascadeTruncateProject or truncate everything together
TRUNCATE TABLE {{schema}}.project RESTART IDENTITY;
