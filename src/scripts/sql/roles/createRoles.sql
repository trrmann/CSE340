-- Roles a user can hold (W05). users references roles, so roles is built first.
CREATE TABLE IF NOT EXISTS {{schema}}.roles (
    role_id SERIAL PRIMARY KEY,
    role_name VARCHAR(50) UNIQUE NOT NULL,
    role_description TEXT
);
