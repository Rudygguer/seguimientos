-- App de hábitos: avisos (notificaciones push). Separado de las tablas de Cro.
-- Aplicada en el proyecto de Supabase "crochet".

create table public.habitos_avisos (
  id uuid primary key default gen_random_uuid(),
  clave_hash text not null unique,          -- huella de la clave del celular (la clave nunca se guarda)
  suscripcion jsonb not null,               -- datos del navegador para enviarle avisos
  zona text not null default 'America/Bogota',
  recordatorios jsonb not null default '[]',-- [{ id, nombre, hora 'HH:MM', dias [0..6], meta }]
  hora_resumen text,
  hora_racha text,
  estado jsonb not null default '{}',       -- { fecha, tocan, faltan, pendientes [ids], racha }
  enviados jsonb not null default '{}',     -- { fecha: [avisos ya enviados ese día] }
  actualizado timestamptz not null default now()
);
alter table public.habitos_avisos enable row level security;
revoke all on public.habitos_avisos from anon, authenticated;

-- Configuración interna del servicio de avisos (llaves). Nadie de afuera la puede leer.
create table public.habitos_config (
  clave text primary key,
  valor text not null
);
alter table public.habitos_config enable row level security;
revoke all on public.habitos_config from anon, authenticated;

insert into public.habitos_config (clave, valor)
values ('cron', encode(extensions.gen_random_bytes(24), 'hex'));

-- Guardar o actualizar los avisos de un celular, identificado por su clave.
create or replace function public.habitos_guardar(p_clave text, p_datos jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_clave is null or length(p_clave) < 32 or length(p_clave) > 128 then
    raise exception 'clave no válida';
  end if;
  if p_datos is null or length(p_datos::text) > 30000 or jsonb_typeof(p_datos->'suscripcion') <> 'object' then
    raise exception 'datos no válidos';
  end if;

  insert into public.habitos_avisos as a
    (clave_hash, suscripcion, zona, recordatorios, hora_resumen, hora_racha, estado, actualizado)
  values (
    encode(extensions.digest(p_clave, 'sha256'), 'hex'),
    p_datos->'suscripcion',
    coalesce(nullif(p_datos->>'zona', ''), 'America/Bogota'),
    coalesce(p_datos->'recordatorios', '[]'::jsonb),
    p_datos->>'hora_resumen',
    p_datos->>'hora_racha',
    coalesce(p_datos->'estado', '{}'::jsonb),
    now()
  )
  on conflict (clave_hash) do update set
    suscripcion = excluded.suscripcion,
    zona = excluded.zona,
    recordatorios = excluded.recordatorios,
    hora_resumen = excluded.hora_resumen,
    hora_racha = excluded.hora_racha,
    estado = excluded.estado,
    actualizado = now();
end;
$$;

-- Dejar de recibir avisos.
create or replace function public.habitos_borrar(p_clave text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.habitos_avisos
  where clave_hash = encode(extensions.digest(p_clave, 'sha256'), 'hex');
$$;

revoke all on function public.habitos_guardar(text, jsonb) from public;
revoke all on function public.habitos_borrar(text) from public;
grant execute on function public.habitos_guardar(text, jsonb) to anon, authenticated;
grant execute on function public.habitos_borrar(text) to anon, authenticated;
