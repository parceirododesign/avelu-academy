-- Avelu Academy: esquema inicial do banco (Neon Postgres + Data API + Neon Auth)
--
-- Regra de ouro: o site é estático e fala direto com o banco pela Data API.
-- Por isso TODA tabela exposta tem RLS ligado, e nenhuma regra aceita usuário vazio.
--
-- Login único com a Avelu: quem emite o token (JWT) é a plataforma Avelu, e o Neon
-- valida o token pela chave pública (JWKS) da Avelu. O token precisa ter:
--   sub                 id do usuário na Avelu
--   role                "authenticated"
--   store_slug          o <nome> de app.aveluconsorcios.com.br/<nome>
--   store_name          nome de exibição da loja
--   subscription_status "active" quando a assinatura está em dia
-- auth.user_id() devolve o "sub". As outras claims são lidas por jwt_claim().
--
-- Rode este arquivo no SQL Editor do Neon depois de ativar a Data API.

create extension if not exists pgcrypto;

-- Lê uma claim do token da requisição (padrão PostgREST, usado pela Data API).
create or replace function jwt_claim(name text)
returns text
language sql stable
as $$
  select nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> name;
$$;

-- ---------------------------------------------------------------------------
-- Papéis do time Avelu
-- ---------------------------------------------------------------------------
create table if not exists staff_roles (
  user_id    text primary key,
  role       text not null check (role in ('admin_avelu', 'editor_avelu', 'operador_avelu')),
  created_at timestamptz not null default now()
);

-- Verdadeiro se o usuário logado tem um dos papéis pedidos.
create or replace function is_staff(roles text[] default array['admin_avelu','editor_avelu','operador_avelu'])
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from staff_roles
    where user_id = auth.user_id() and role = any(roles)
  );
$$;

-- ---------------------------------------------------------------------------
-- Contas (uma por loja de vendedor)
-- ---------------------------------------------------------------------------
create table if not exists accounts (
  id                  uuid primary key default gen_random_uuid(),
  owner_user_id       text not null unique default auth.user_id(),
  store_slug          text not null unique check (store_slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'),
  display_name        text not null check (char_length(display_name) between 2 and 60),
  whatsapp            text,
  primary_color       text not null default '#0B5FFF' check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  logo_path           text,
  avatar_id           uuid,
  -- Espelho do status da Avelu para o painel admin; 'blocked' bloqueia só na Academy.
  -- Só o time Avelu muda (ver grants abaixo).
  subscription_status text not null default 'active'
                      check (subscription_status in ('pending', 'active', 'blocked', 'cancelled')),
  onboarded_at        timestamptz,
  created_at          timestamptz not null default now()
);

-- Id da conta do usuário logado (ou null).
create or replace function my_account_id()
returns uuid
language sql stable security definer set search_path = public
as $$
  select id from accounts where owner_user_id = auth.user_id();
$$;

-- Verdadeiro se a assinatura está ativa. A fonte da verdade é a Avelu (claim do token),
-- e o admin ainda pode bloquear uma conta na Academy (status 'blocked').
create or replace function my_account_active()
returns boolean
language sql stable security definer set search_path = public
as $$
  select auth.user_id() is not null
     and jwt_claim('subscription_status') = 'active'
     and not exists (
       select 1 from accounts
       where owner_user_id = auth.user_id() and subscription_status = 'blocked'
     );
$$;

-- ---------------------------------------------------------------------------
-- Acervo (compartilhado, somente leitura para assinantes)
-- ---------------------------------------------------------------------------
create table if not exists categories (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null check (kind in ('data_comemorativa', 'tipo_bem', 'formato', 'objetivo')),
  name       text not null,
  date_start date,
  date_end   date,
  unique (kind, name)
);

create table if not exists templates (
  id                     uuid primary key default gen_random_uuid(),
  title                  text not null,
  -- Camadas do template: fundo, textos, avatar, QR e rodapé travado. Ver src/lib/render.ts.
  layers                 jsonb not null,
  -- Formatos disponíveis: [{ "format": "post", "width": 1080, "height": 1080 }, ...]
  formats                jsonb not null default '[{"format":"post","width":1080,"height":1080}]',
  edit_level             text not null default 'fields' check (edit_level in ('locked', 'fields', 'advanced')),
  allowed_ctas           text[] not null default array['Simule na minha loja'],
  caption                text,
  status                 text not null default 'draft'
                         check (status in ('draft', 'in_review', 'published', 'archived')),
  compliance_reviewed_by text,
  compliance_reviewed_at timestamptz,
  published_at           timestamptz,
  created_by             text default auth.user_id(),
  created_at             timestamptz not null default now(),
  -- Nada é publicado sem revisão de compliance.
  constraint published_needs_review check (
    status <> 'published' or (compliance_reviewed_by is not null and compliance_reviewed_at is not null)
  )
);

create table if not exists template_categories (
  template_id uuid not null references templates(id) on delete cascade,
  category_id uuid not null references categories(id) on delete cascade,
  primary key (template_id, category_id)
);

create table if not exists avatars (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  image_path       text not null,
  license_doc_path text not null,
  active           boolean not null default true
);

alter table accounts
  add constraint accounts_avatar_fk foreign key (avatar_id) references avatars(id);

-- ---------------------------------------------------------------------------
-- Dados do vendedor (isolados por conta)
-- ---------------------------------------------------------------------------
create table if not exists creative_versions (
  id           uuid primary key default gen_random_uuid(),
  account_id   uuid not null default my_account_id() references accounts(id) on delete cascade,
  template_id  uuid not null references templates(id),
  format       text not null,
  avatar_id    uuid references avatars(id),
  field_values jsonb not null default '{}',
  created_at   timestamptz not null default now()
);

create table if not exists downloads (
  id                  uuid primary key default gen_random_uuid(),
  account_id          uuid not null default my_account_id() references accounts(id) on delete cascade,
  creative_version_id uuid references creative_versions(id) on delete set null,
  template_id         uuid not null references templates(id),
  created_at          timestamptz not null default now()
);

create table if not exists lessons (
  id           uuid primary key default gen_random_uuid(),
  track        text not null,
  title        text not null,
  video_url    text not null,
  duration_min int,
  position     int not null default 0,
  published    boolean not null default false
);

create table if not exists lesson_progress (
  account_id   uuid not null default my_account_id() references accounts(id) on delete cascade,
  lesson_id    uuid not null references lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (account_id, lesson_id)
);

create table if not exists tips (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  body        text not null,
  category_id uuid references categories(id),
  publish_on  date not null default current_date
);

create table if not exists consents (
  id          uuid primary key default gen_random_uuid(),
  account_id  uuid not null default my_account_id() references accounts(id) on delete cascade,
  kind        text not null check (kind in ('termos', 'imagem', 'biometria')),
  version     text not null,
  accepted_at timestamptz not null default now(),
  revoked_at  timestamptz
);

create table if not exists audit_logs (
  id         bigint generated always as identity primary key,
  actor_id   text not null default auth.user_id(),
  action     text not null,
  target     text,
  payload    jsonb,
  created_at timestamptz not null default now()
);

-- Ranking de downloads sem expor quem baixou (só números agregados).
create or replace view template_download_counts
with (security_invoker = false)
as
  select template_id, count(*)::int as downloads
  from downloads
  group by template_id;

-- ---------------------------------------------------------------------------
-- Permissões por coluna: o vendedor não consegue mudar o próprio status
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anonymous;
revoke insert, update on accounts from authenticated;
grant select on accounts to authenticated;
grant insert (store_slug, display_name, whatsapp, primary_color) on accounts to authenticated;
-- store_slug não entra no update: vem do token da Avelu e não pode ser trocado.
grant update (display_name, whatsapp, primary_color, logo_path, avatar_id, onboarded_at)
  on accounts to authenticated;
revoke update on audit_logs from authenticated;
revoke delete on audit_logs from authenticated;
grant select on template_download_counts to authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table staff_roles        enable row level security;
alter table accounts           enable row level security;
alter table categories         enable row level security;
alter table templates          enable row level security;
alter table template_categories enable row level security;
alter table avatars            enable row level security;
alter table creative_versions  enable row level security;
alter table downloads          enable row level security;
alter table lessons            enable row level security;
alter table lesson_progress    enable row level security;
alter table tips               enable row level security;
alter table consents           enable row level security;
alter table audit_logs         enable row level security;

-- staff_roles: cada um vê o próprio papel; só admin gerencia.
create policy staff_self_read on staff_roles for select
  using (user_id = auth.user_id() or is_staff(array['admin_avelu']));
create policy staff_admin_write on staff_roles for all
  using (is_staff(array['admin_avelu'])) with check (is_staff(array['admin_avelu']));

-- accounts: dono lê e edita a própria; time Avelu lê todas; admin altera status.
create policy accounts_owner_read on accounts for select
  using (owner_user_id = auth.user_id() or is_staff());
-- A conta é criada no primeiro acesso, presa ao slug da loja que veio no token.
create policy accounts_owner_insert on accounts for insert
  with check (owner_user_id = auth.user_id() and store_slug = jwt_claim('store_slug'));
create policy accounts_owner_update on accounts for update
  using (owner_user_id = auth.user_id() or is_staff(array['admin_avelu']))
  with check (owner_user_id = auth.user_id() or is_staff(array['admin_avelu']));

-- Acervo: assinante ativo lê o que está publicado; editor e admin fazem tudo.
create policy categories_read on categories for select
  using (my_account_active() or is_staff());
create policy categories_write on categories for all
  using (is_staff(array['admin_avelu','editor_avelu']))
  with check (is_staff(array['admin_avelu','editor_avelu']));

create policy templates_read on templates for select
  using ((status = 'published' and my_account_active()) or is_staff());
create policy templates_write on templates for all
  using (is_staff(array['admin_avelu','editor_avelu']))
  with check (is_staff(array['admin_avelu','editor_avelu']));

create policy template_categories_read on template_categories for select
  using (my_account_active() or is_staff());
create policy template_categories_write on template_categories for all
  using (is_staff(array['admin_avelu','editor_avelu']))
  with check (is_staff(array['admin_avelu','editor_avelu']));

create policy avatars_read on avatars for select
  using ((active and my_account_active()) or is_staff());
create policy avatars_write on avatars for all
  using (is_staff(array['admin_avelu','editor_avelu']))
  with check (is_staff(array['admin_avelu','editor_avelu']));

create policy lessons_read on lessons for select
  using ((published and my_account_active()) or is_staff());
create policy lessons_write on lessons for all
  using (is_staff(array['admin_avelu','editor_avelu']))
  with check (is_staff(array['admin_avelu','editor_avelu']));

create policy tips_read on tips for select
  using ((publish_on <= current_date and my_account_active()) or is_staff());
create policy tips_write on tips for all
  using (is_staff(array['admin_avelu','editor_avelu']))
  with check (is_staff(array['admin_avelu','editor_avelu']));

-- Dados do vendedor: só a própria conta (e o time Avelu em leitura, para suporte).
create policy versions_own on creative_versions for all
  using (account_id = my_account_id())
  with check (account_id = my_account_id() and my_account_active());
create policy versions_staff_read on creative_versions for select using (is_staff());

create policy downloads_own_read on downloads for select
  using (account_id = my_account_id() or is_staff());
create policy downloads_own_insert on downloads for insert
  with check (account_id = my_account_id() and my_account_active());

create policy progress_own on lesson_progress for all
  using (account_id = my_account_id())
  with check (account_id = my_account_id());

create policy consents_own_read on consents for select
  using (account_id = my_account_id() or is_staff());
create policy consents_own_insert on consents for insert
  with check (account_id = my_account_id());
create policy consents_own_revoke on consents for update
  using (account_id = my_account_id()) with check (account_id = my_account_id());

create policy audit_staff_read on audit_logs for select using (is_staff(array['admin_avelu']));
create policy audit_insert on audit_logs for insert with check (actor_id = auth.user_id());
