-- Sign a user up for a project. Signing up twice changes nothing (no error):
-- RETURNING gives one row when the sign-up is new, and no rows when it already existed
INSERT INTO {{schema}}.project_volunteer (user_id, project_id)
VALUES ($1, $2)
ON CONFLICT (user_id, project_id) DO NOTHING
RETURNING user_id, project_id;
