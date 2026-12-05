-- Also empties {{schema}}.project_volunteer (every volunteer sign-up)
TRUNCATE TABLE {{schema}}.users RESTART IDENTITY CASCADE;
