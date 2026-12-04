-- Deletes every registered account
TRUNCATE TABLE {{schema}}.users RESTART IDENTITY;
