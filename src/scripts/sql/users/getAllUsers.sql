-- Every registered user with their role (never the password hash)
SELECT u.user_id, u.name, u.email, r.role_name, u.created_at
FROM {{schema}}.users u
LEFT JOIN {{schema}}.roles r ON u.role_id = r.role_id
ORDER BY u.name, u.email;
