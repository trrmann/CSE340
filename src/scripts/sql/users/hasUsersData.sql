SELECT EXISTS (SELECT 1 FROM {{schema}}.users) AS has_data;
