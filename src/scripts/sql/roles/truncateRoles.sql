-- Fails while users references roles; use cascadeTruncateRoles or truncate everything together
TRUNCATE TABLE {{schema}}.roles RESTART IDENTITY;
