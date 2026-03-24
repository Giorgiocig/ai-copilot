create or replace function get_schema()
returns text
language sql
security definer
as $$
  select string_agg(
    'table ' || t.table_name || '(' ||
    (
      select string_agg(
        c.column_name || ' ' || c.data_type ||
        case when c.column_name in (
          select kcu.column_name
          from information_schema.table_constraints tc
          join information_schema.key_column_usage kcu
            on tc.constraint_name = kcu.constraint_name
          where tc.table_name = t.table_name
          and tc.constraint_type = 'PRIMARY KEY'
        ) then ' PK' else '' end ||
        case when c.is_nullable = 'NO' then ' NOT NULL' else '' end,
        ', '
        order by c.ordinal_position
      )
      from information_schema.columns c
      where c.table_name = t.table_name
      and c.table_schema = 'public'
    ) || ')',
    E'\n'
  )
  from information_schema.tables t
  where t.table_schema = 'public'
  and t.table_type = 'BASE TABLE';
$$;