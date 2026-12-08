// Teste automático de isolamento entre contas (RLS), num Postgres em memória.
// Uso: npm run test:db   — sai com erro se qualquer verificação falhar.
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';

const read = (f) => fs.readFileSync(new URL(`../db/${f}`, import.meta.url), 'utf8');
const db = new PGlite();

// Simula o que o Neon fornece: papéis da Data API e auth.user_id() lendo o usuário do token.
await db.exec(`
  create role authenticated nologin; create role anonymous nologin;
  create schema auth;
  create function auth.user_id() returns text language sql stable
    as $$ select nullif(current_setting('test.uid', true), '') $$;
  grant usage on schema auth, public to authenticated;
`);
await db.exec(read('migrations/001_schema.sql'));
await db.exec(read('seed.sql'));
await db.exec(read('seed-exemplos.sql'));
// Grants padrão que o Console do Neon aplica ao ativar a Data API, reaplicando as restrições do esquema.
await db.exec(`
  grant select, insert, update, delete on all tables in schema public to authenticated;
  grant usage on all sequences in schema public to authenticated;
  revoke insert, update on accounts from authenticated;
  grant insert (store_slug, display_name, contact_email, whatsapp, primary_color, onboarded_at) on accounts to authenticated;
  grant update (store_slug, display_name, whatsapp, primary_color, logo_path, avatar_id, onboarded_at, subscription_status) on accounts to authenticated;
  revoke update, delete on audit_logs from authenticated;
  insert into staff_roles values ('admin1', 'admin_avelu');
`);

async function as(uid, sql) {
  await db.exec(`select set_config('test.uid', '${uid}', false); set role authenticated;`);
  try {
    return { rows: (await db.query(sql)).rows };
  } catch (e) {
    return { error: e.message };
  } finally {
    await db.exec('reset role');
  }
}

let failures = 0;
function check(label, ok) {
  console.log(`${ok ? 'ok  ' : 'FALHOU'}  ${label}`);
  if (!ok) failures++;
}

const a = await as('userA', `insert into accounts (store_slug, display_name) values ('loja-a', 'Loja A') returning id, subscription_status`);
const b = await as('userB', `insert into accounts (store_slug, display_name) values ('loja-b', 'Loja B') returning id`);
const idA = a.rows[0].id;
check('conta nova nasce pendente', a.rows[0].subscription_status === 'pending');
check('vendedor não cria conta já ativa', !!(await as('userC', `insert into accounts (store_slug, display_name, subscription_status) values ('c', 'C', 'active')`)).error);
check('vendedor não se ativa sozinho', !!(await as('userA', `update accounts set subscription_status = 'active'`)).error);
check('vendedor não troca o link da loja', !!(await as('userA', `update accounts set store_slug = 'outra'`)).error);
check('pendente não vê o acervo', (await as('userA', `select count(*)::int n from templates`)).rows[0].n === 0);
check('admin libera contas', !(await as('admin1', `update accounts set subscription_status = 'active'`)).error);
check('ativo vê o acervo publicado', (await as('userA', `select count(*)::int n from templates`)).rows[0].n === 3);
check('A só vê a própria conta', (await as('userA', `select count(*)::int n from accounts`)).rows[0].n === 1);
check('A registra download', !(await as('userA', `insert into downloads (template_id) select id from templates limit 1`)).error);
check('B não vê downloads de A', (await as('userB', `select count(*)::int n from downloads`)).rows[0].n === 0);
check('B não grava download na conta de A', !!(await as('userB', `insert into downloads (account_id, template_id) select '${idA}', id from templates limit 1`)).error);
check('B não edita a conta de A', (await as('userB', `update accounts set display_name = 'x' where id = '${idA}' returning id`)).rows?.length === 0);
check('sem login não vê nada', (await as('', `select count(*)::int n from accounts`)).rows[0].n === 0);
check('ranking mostra só números', (await as('userB', `select * from template_download_counts`)).rows.length === 1);
check('vendedor não publica template', !!(await as('userA', `insert into templates (title, layers) values ('x', '[]')`)).error);
check('vendedor não vira admin', !!(await as('userA', `insert into staff_roles values ('userA', 'admin_avelu')`)).error);
check('template não publica sem revisão de compliance', !!(await as('admin1', `insert into templates (title, layers, status) values ('x', '[]', 'published')`)).error);
check('B está vazio de verdade', b.rows.length === 1);

console.log(failures ? `\n${failures} verificação(ões) falharam.` : '\nTodas as verificações passaram.');
process.exit(failures ? 1 : 0);
