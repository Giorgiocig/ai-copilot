create or replace function get_foreign_keys()
returns text
language sql
security definer
as $$
  select string_agg(
    kcu.table_name || '.' || kcu.column_name ||
    ' → ' ||
    ccu.table_name || '.' || ccu.column_name,
    E'\n'
  )
  from information_schema.table_constraints tc
  join information_schema.key_column_usage kcu
    on tc.constraint_name = kcu.constraint_name
    and tc.table_schema = kcu.table_schema
  join information_schema.constraint_column_usage ccu
    on ccu.constraint_name = tc.constraint_name
    and ccu.table_schema = tc.table_schema
  where tc.constraint_type = 'FOREIGN KEY'
  and tc.table_schema = 'public';
$$;