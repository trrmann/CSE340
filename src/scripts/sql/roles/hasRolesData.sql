SELECT EXISTS (SELECT 1 FROM {{schema}}.roles) AS has_data;
