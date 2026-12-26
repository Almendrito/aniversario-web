-- ==========================================================
-- Latido diario
-- ==========================================================
-- Se ejecuta UNA vez en Supabase > SQL Editor del proyecto
-- zfksqtrorfraifnrgaot. Se puede repetir sin romper nada.
--
-- Que hace: crea una tabla de una sola fila y una funcion que solo
-- actualiza su fecha. La tarea diaria de GitHub llama a la funcion para
-- que la base tenga actividad de escritura y no se pause por falta de
-- uso. No lee ni toca los mensajes ni los datos de las otras apps.

create table if not exists public.aniversario_latido (
  id      int primary key check (id = 1),   -- siempre hay una sola fila
  ultimo  timestamptz not null default now()
);
-- Nadie la lee ni la escribe directo desde afuera
alter table public.aniversario_latido enable row level security;
revoke all on public.aniversario_latido from anon, authenticated;

create or replace function public.aniversario_latir()
returns timestamptz
language sql
security definer
set search_path = public
as $$
  insert into public.aniversario_latido (id, ultimo) values (1, now())
  on conflict (id) do update set ultimo = excluded.ultimo
  returning ultimo;
$$;
revoke all on function public.aniversario_latir() from public;
grant execute on function public.aniversario_latir() to anon, authenticated;

-- Para que la API reconozca la funcion de inmediato
notify pgrst, 'reload schema';
