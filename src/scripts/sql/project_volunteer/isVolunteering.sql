SELECT EXISTS (
    SELECT 1
    FROM {{schema}}.project_volunteer
    WHERE user_id = $1 AND project_id = $2
) AS is_volunteering;
