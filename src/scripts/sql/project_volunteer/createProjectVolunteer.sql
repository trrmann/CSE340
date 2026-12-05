-- Requires: {{schema}}.users and {{schema}}.project (foreign key targets)
-- Many-to-many join table (W06): one row per (user, project) volunteer sign-up
CREATE TABLE IF NOT EXISTS {{schema}}.project_volunteer (
    user_id INTEGER NOT NULL REFERENCES {{schema}}.users(user_id) ON DELETE CASCADE,
    project_id INTEGER NOT NULL REFERENCES {{schema}}.project(project_id) ON DELETE CASCADE,
    signed_up_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, project_id)
);
-- The composite primary key already indexes lookups by user_id (the dashboard list);
-- this index speeds up lookups by project_id (and the cascade when a project is deleted)
CREATE INDEX IF NOT EXISTS idx_project_volunteer_project_id ON {{schema}}.project_volunteer(project_id);
