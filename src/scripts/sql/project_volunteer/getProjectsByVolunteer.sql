-- Every project a user volunteers for, soonest first (the dashboard list)
SELECT p.project_id, p.title, p.project_date, p.location,
       o.organization_id, o.name AS organization_name, v.signed_up_at
FROM {{schema}}.project_volunteer v
JOIN {{schema}}.project p ON p.project_id = v.project_id
JOIN {{schema}}.organization o ON o.organization_id = p.organization_id
WHERE v.user_id = $1
ORDER BY p.project_date, p.title;
