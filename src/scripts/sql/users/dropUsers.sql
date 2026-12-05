-- Drop {{schema}}.project_volunteer first (it references users)

DROP TABLE IF EXISTS {{schema}}.users;
