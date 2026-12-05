-- Deletes every registered account. Fails while project_volunteer references users; use cascadeTruncateUsers

-- Deletes every registered account
TRUNCATE TABLE {{schema}}.users RESTART IDENTITY;
