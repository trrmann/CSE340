-- Also empties {{schema}}.users and {{schema}}.project_volunteer (every registered account and sign-up!)
TRUNCATE TABLE {{schema}}.roles RESTART IDENTITY CASCADE;
