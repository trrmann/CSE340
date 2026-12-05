-- Remove a user from a project; RETURNING gives one row when there was a sign-up to remove
DELETE FROM {{schema}}.project_volunteer
WHERE user_id = $1 AND project_id = $2
RETURNING user_id, project_id;
