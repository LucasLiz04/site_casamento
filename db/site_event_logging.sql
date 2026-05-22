create schema if not exists api;
create schema if not exists app_private;

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'web_anon') then
    create role web_anon nologin;
  end if;
end
$$;

create table if not exists app_private.site_event_log (
  id bigint generated always as identity primary key,
  occurred_at timestamptz not null default now(),
  event_name text not null check (event_name in ('gift_list_opened', 'pix_code_copied', 'pix_key_copied', 'pix_opened')),
  source text not null check (source in ('gifts_section', 'pix_page')),
  target_name text not null,
  page_path text not null,
  visitor_id uuid not null,
  metadata jsonb not null default '{}'::jsonb,
  referer text,
  user_agent text,
  forwarded_for text
);

create index if not exists site_event_log_occurred_at_idx
  on app_private.site_event_log (occurred_at desc);

create index if not exists site_event_log_event_name_idx
  on app_private.site_event_log (event_name, occurred_at desc);

create index if not exists site_event_log_target_name_idx
  on app_private.site_event_log (target_name, occurred_at desc);

create or replace function api.log_site_event(
  event_name text,
  source text,
  target_name text,
  page_path text,
  visitor_id uuid,
  metadata jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = app_private, public
as $$
declare
  request_headers jsonb := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
begin
  insert into app_private.site_event_log (
    event_name,
    source,
    target_name,
    page_path,
    visitor_id,
    metadata,
    referer,
    user_agent,
    forwarded_for
  )
  values (
    event_name,
    source,
    target_name,
    left(page_path, 300),
    visitor_id,
    coalesce(metadata, '{}'::jsonb),
    nullif(request_headers ->> 'referer', ''),
    nullif(request_headers ->> 'user-agent', ''),
    coalesce(
      nullif(request_headers ->> 'x-forwarded-for', ''),
      nullif(request_headers ->> 'x-real-ip', '')
    )
  );
end;
$$;

revoke all on schema app_private from public;
revoke all on all tables in schema app_private from public;

grant usage on schema api to web_anon;
grant execute on function api.log_site_event(text, text, text, text, uuid, jsonb) to web_anon;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'casamento_app') then
    grant web_anon to casamento_app;
  else
    raise notice 'Ajuste o GRANT final do arquivo para o usuário que o PostgREST usa na conexão.';
  end if;
end
$$;
