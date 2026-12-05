-- Removes every volunteer sign-up. Nothing references project_volunteer, so a plain truncate is always safe
TRUNCATE TABLE {{schema}}.project_volunteer;
