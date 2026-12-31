-- ====================================================================
-- 061 — Ordem de serviço de máquina (v104)
-- ====================================================================
-- Objetos: tabela os_maquina (uma linha por OS aberta pelo app) e a
-- função os_maquina_abrir(p_id, p_payload), que dá o NÚMERO da OS.
-- Nenhuma tabela existente é alterada.
--
-- JÁ FOI APLICADO no Supabase (projeto syvehtgrbqteyuqhoban) em
-- 30/12/2026. Este arquivo fica no repositório como registro do que
-- está no banco. NÃO é preciso rodar nada.
--
-- RODAR DE NOVO É SEGURO: a tabela e os índices só são criados se não
-- existirem, a policy e a função são substituídas, nenhuma OS é
-- apagada e nenhum número é gasto (o arquivo não chama a função).
--
-- COMO FUNCIONA
--   • O número da OS é único no grupo e segue sempre a OS anterior
--     (0001, 0002, …). Quem dá o número é o BANCO, nunca o celular:
--     a OS nova recebe "último número + 1", com trava para dois
--     celulares nunca receberem o mesmo.
--   • O app chama POST /rest/v1/rpc/os_maquina_abrir com
--     {"p_id": "<id da OS no aparelho>", "p_payload": {...a OS...}} e
--     lê a resposta (um inteiro). Repetir a chamada com o MESMO id
--     devolve o MESMO número, sem criar outra OS — a fila offline do
--     app pode tentar de novo à vontade.
--   • A chave pública LÊ a tabela (policy de select) e NÃO grava direto
--     nela (sem policy de insert/update/delete). A única escrita é a
--     função. Nunca delete: cancelar OS, quando existir, será status.
--   • A conta da manutenção é da MÁQUINA (maquina_numero = número
--     pintado nela); unidade_id é só a fazenda de onde a OS saiu.
--
-- CAMPOS QUE A FUNÇÃO LÊ DO PAYLOAD: unidadeId, maquinaNumero,
-- maquinaId, maquinaNome, data (AAAA-MM-DD), parada ("SIM"/"NAO"),
-- defeito, solicitante. O resto do payload fica guardado como veio e o
-- banco acrescenta "numero" nele.
--
-- ATENÇÃO PARA TESTES: nunca chamar a função de verdade em teste —
-- cada chamada com id novo consome um número real de OS. Os testes do
-- app (scripts/teste_os.cjs) simulam o banco, sem rede.
-- ====================================================================

create table if not exists public.os_maquina (
  id              text primary key,
  numero          integer not null unique check (numero > 0),
  unidade_id      text,
  maquina_numero  text not null,
  maquina_id      text,
  maquina_nome    text,
  data            date not null,
  parada          boolean,
  defeito         text,
  solicitante     text,
  status          text not null default 'ABERTA',
  payload         jsonb not null default '{}'::jsonb,
  criado_em       timestamptz not null default now()
);

comment on table public.os_maquina is
  'v104 — ordem de serviço de máquina aberta pelo app (uma linha por OS). numero = sequência única do grupo, dada SÓ pela função os_maquina_abrir (a OS nova recebe o número seguinte ao da última). A conta é da máquina (maquina_numero = número pintado nela); unidade_id é só de onde a OS saiu. Nunca delete: cancelar é status.';
comment on column public.os_maquina.numero is 'Número da OS: último número + 1, dado pelo banco. Nunca muda e nunca se repete.';
comment on column public.os_maquina.maquina_numero is 'Número pintado na máquina (frota), sem zeros à esquerda.';
comment on column public.os_maquina.parada is 'A máquina estava parada ao abrir a OS (urgência).';
comment on column public.os_maquina.payload is 'A OS inteira como o app gravou (inclui o número devolvido pelo banco).';

create index if not exists os_maquina_maquina_idx on public.os_maquina (maquina_numero, data desc);
create index if not exists os_maquina_unidade_idx on public.os_maquina (unidade_id, data desc);

alter table public.os_maquina enable row level security;
drop policy if exists os_maquina_ler on public.os_maquina;
create policy os_maquina_ler on public.os_maquina for select using (true);

create or replace function public.os_maquina_abrir(p_id text, p_payload jsonb)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_num  integer;
  v_maq  text := btrim(coalesce(p_payload->>'maquinaNumero', ''));
  v_data date;
begin
  if p_id is null or btrim(p_id) = '' then
    raise exception 'os_maquina_abrir: id vazio';
  end if;

  select numero into v_num from public.os_maquina where id = p_id;
  if found then return v_num; end if;

  perform pg_advisory_xact_lock(hashtext('os_maquina_numero'));

  select numero into v_num from public.os_maquina where id = p_id;
  if found then return v_num; end if;

  if v_maq ~ '^[0-9]+$' then
    v_maq := coalesce(nullif(ltrim(v_maq, '0'), ''), '0');
  end if;
  if v_maq = '' then v_maq := '?'; end if;

  if coalesce(p_payload->>'data', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    begin
      v_data := (p_payload->>'data')::date;
    exception when others then
      v_data := null;
    end;
  end if;
  if v_data is null then
    v_data := (now() at time zone 'America/Sao_Paulo')::date;
  end if;

  select coalesce(max(numero), 0) + 1 into v_num from public.os_maquina;

  insert into public.os_maquina
    (id, numero, unidade_id, maquina_numero, maquina_id, maquina_nome, data, parada, defeito, solicitante, payload)
  values
    (p_id, v_num,
     nullif(btrim(coalesce(p_payload->>'unidadeId', '')), ''),
     v_maq,
     nullif(btrim(coalesce(p_payload->>'maquinaId', '')), ''),
     nullif(btrim(coalesce(p_payload->>'maquinaNome', '')), ''),
     v_data,
     case upper(coalesce(p_payload->>'parada', '')) when 'SIM' then true when 'NAO' then false else null end,
     nullif(btrim(coalesce(p_payload->>'defeito', '')), ''),
     nullif(btrim(coalesce(p_payload->>'solicitante', '')), ''),
     coalesce(p_payload, '{}'::jsonb) || jsonb_build_object('numero', v_num));

  return v_num;
end;
$$;

comment on function public.os_maquina_abrir(text, jsonb) is
  'v104 — abre a OS de máquina e devolve o número (último + 1). Repetir a chamada com o mesmo id devolve o MESMO número, sem criar outra OS: a fila offline do app pode tentar de novo à vontade.';

revoke all on function public.os_maquina_abrir(text, jsonb) from public;
grant execute on function public.os_maquina_abrir(text, jsonb) to anon, authenticated;
