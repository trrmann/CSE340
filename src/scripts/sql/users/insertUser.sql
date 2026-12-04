-- New accounts get the role named in $4 (the model passes 'user')
INSERT INTO {{schema}}.users (name, email, password_hash, role_id)
VALUES ($1, $2, $3, (SELECT role_id FROM {{schema}}.roles WHERE role_name = $4))
RETURNING user_id;
