-- Includes the role name so it can be stored in the session (W05 team activity)
SELECT u.user_id, u.name, u.email, u.password_hash, r.role_name
FROM {{schema}}.users u
JOIN {{schema}}.roles r ON u.role_id = r.role_id
WHERE u.email = $1;