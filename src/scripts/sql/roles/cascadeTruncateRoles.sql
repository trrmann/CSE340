-- Also empties {{schema}}.users (every registered account!)
TRUNCATE TABLE {{schema}}.roles RESTART IDENTITY CASCADE;
