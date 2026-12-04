-- Requires: {{schema}}.roles (foreign key target)
-- Registered accounts (W05). email is the username; only a bcrypt hash of the password is stored.
CREATE TABLE IF NOT EXISTS {{schema}}.users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id INTEGER REFERENCES {{schema}}.roles(role_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- Foreign keys are not indexed automatically in PostgreSQL; this speeds up the roles join
CREATE INDEX IF NOT EXISTS idx_users_role_id ON {{schema}}.users(role_id);
