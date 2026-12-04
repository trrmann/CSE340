SELECT user_id, name, email, password_hash, role_id
FROM {{schema}}.users
WHERE email = $1;
