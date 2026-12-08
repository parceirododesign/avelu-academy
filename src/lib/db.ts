import { isDemo } from './config';
import { neon, type User } from './auth';
import { demoCategories, demoLessons, demoTemplates, demoTips } from './demo';
import type { Account, Category, DownloadRow, Lesson, Template, Tip } from './types';

// Camada de dados. Em produção fala com a Data API do Neon com o token do usuário logado;
// em modo demonstração usa os dados de exemplo e guarda o resto no navegador.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const api: any = neon;

function fail(error: { message?: string } | null) {
  if (error) throw new Error(error.message ?? 'Erro ao falar com o banco');
}

// ---------- modo demonstração: guarda no navegador ----------
const local = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem('demo_' + key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown) {
    localStorage.setItem('demo_' + key, JSON.stringify(value));
  },
};

// ---------- conta ----------
export async function getMyAccount(): Promise<Account | null> {
  if (isDemo) return local.get<Account | null>('account', null);
  const { data, error } = await api.from('accounts').select('*').eq('owner_user_id', (await neon!.auth.getSession()).data?.user?.id).maybeSingle();
  fail(error);
  return (data as Account) ?? null;
}

export async function createAccount(user: User, input: { display_name: string; store_slug: string; primary_color: string; whatsapp: string | null }): Promise<Account> {
  const row = { ...input, contact_email: user.email, onboarded_at: new Date().toISOString() };
  if (isDemo) {
    // Na demonstração a conta já nasce liberada, para dar para ver tudo.
    const account: Account = { id: 'demo-account', logo_path: null, avatar_id: null, subscription_status: 'active', ...row };
    local.set('account', account);
    return account;
  }
  const { data, error } = await api.from('accounts').insert(row).select('*').single();
  if (error && /duplicate|unique/i.test(error.message ?? '')) throw new Error('Esse link de loja já está em uso. Escolha outro.');
  fail(error);
  return data as Account;
}

export async function updateAccount(account: Account, patch: Partial<Pick<Account, 'display_name' | 'whatsapp' | 'primary_color' | 'avatar_id'>>) {
  if (isDemo) {
    const next = { ...account, ...patch };
    local.set('account', next);
    return next;
  }
  const { data, error } = await api.from('accounts').update(patch).eq('id', account.id).select('*').single();
  fail(error);
  return data as Account;
}

// ---------- time Avelu ----------
export type StaffRole = 'admin_avelu' | 'editor_avelu' | 'operador_avelu';

export async function getMyStaffRole(user: User): Promise<StaffRole | null> {
  // Na demonstração, quem já criou a loja também vê o painel admin.
  if (isDemo) return local.get<Account | null>('account', null) ? 'admin_avelu' : null;
  const { data, error } = await api.from('staff_roles').select('role').eq('user_id', user.id).maybeSingle();
  fail(error);
  return (data?.role as StaffRole) ?? null;
}

export async function listAccounts(): Promise<Account[]> {
  if (isDemo) {
    const mine = local.get<Account | null>('account', null);
    const others = local.get<Account[]>('other_accounts', [
      { id: 'demo-2', store_slug: 'ana-imoveis', display_name: 'Ana Imóveis e Consórcios', contact_email: 'ana@exemplo.com', whatsapp: null, primary_color: '#127A4B', logo_path: null, avatar_id: null, subscription_status: 'pending', onboarded_at: '2026-12-08' },
    ]);
    return mine ? [mine, ...others] : others;
  }
  const { data, error } = await api.from('accounts').select('*').order('created_at', { ascending: false });
  fail(error);
  return data as Account[];
}

export async function setAccountStatus(account: Account, status: Account['subscription_status']) {
  if (isDemo) {
    if (account.id === 'demo-account') local.set('account', { ...account, subscription_status: status });
    else {
      const others = await listAccounts();
      local.set('other_accounts', others.filter((a) => a.id !== 'demo-account').map((a) => (a.id === account.id ? { ...a, subscription_status: status } : a)));
    }
    return;
  }
  const { error } = await api.from('accounts').update({ subscription_status: status }).eq('id', account.id);
  fail(error);
  await api.from('audit_logs').insert({ action: 'account.status', target: account.id, payload: { status } });
}

// ---------- acervo ----------
export async function listCategories(): Promise<Category[]> {
  if (isDemo) return demoCategories;
  const { data, error } = await api.from('categories').select('*').order('name');
  fail(error);
  return data as Category[];
}

const templateSelect = 'id,title,layers,formats,edit_level,allowed_ctas,caption,published_at,template_categories(categories(*))';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toTemplate(row: any): Template {
  return {
    ...row,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    categories: (row.template_categories ?? []).map((tc: any) => tc.categories).filter(Boolean),
  };
}

export async function listTemplates(): Promise<Template[]> {
  if (isDemo) return demoTemplates;
  const { data, error } = await api
    .from('templates')
    .select(templateSelect)
    .eq('status', 'published')
    .order('published_at', { ascending: false });
  fail(error);
  return (data ?? []).map(toTemplate);
}

export async function getTemplate(id: string): Promise<Template | null> {
  if (isDemo) return demoTemplates.find((t) => t.id === id) ?? null;
  const { data, error } = await api.from('templates').select(templateSelect).eq('id', id).maybeSingle();
  fail(error);
  return data ? toTemplate(data) : null;
}

// ---------- versões e downloads ----------
export async function recordDownload(input: { template_id: string; format: string; field_values: Record<string, string>; avatar_id: string | null }) {
  if (isDemo) {
    const list = local.get<DownloadRow[]>('downloads', []);
    const title = demoTemplates.find((t) => t.id === input.template_id)?.title ?? '';
    list.unshift({ id: crypto.randomUUID(), template_id: input.template_id, created_at: new Date().toISOString(), title });
    local.set('downloads', list.slice(0, 200));
    return;
  }
  const version = await api.from('creative_versions').insert(input).select('id').single();
  fail(version.error);
  const dl = await api.from('downloads').insert({ template_id: input.template_id, creative_version_id: version.data.id });
  fail(dl.error);
}

export async function listMyDownloads(): Promise<DownloadRow[]> {
  if (isDemo) return local.get<DownloadRow[]>('downloads', []);
  const { data, error } = await api
    .from('downloads')
    .select('id,template_id,created_at,templates(title)')
    .order('created_at', { ascending: false })
    .limit(100);
  fail(error);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((r: any) => ({ id: r.id, template_id: r.template_id, created_at: r.created_at, title: r.templates?.title ?? '' }));
}

export async function downloadCounts(): Promise<Record<string, number>> {
  if (isDemo) {
    const counts: Record<string, number> = { 't-natal-casa': 128, 't-anonovo-meta': 74, 't-educa-lance': 51 };
    for (const d of local.get<DownloadRow[]>('downloads', [])) counts[d.template_id] = (counts[d.template_id] ?? 0) + 1;
    return counts;
  }
  const { data, error } = await api.from('template_download_counts').select('*');
  fail(error);
  return Object.fromEntries((data ?? []).map((r: { template_id: string; downloads: number }) => [r.template_id, r.downloads]));
}

// ---------- aprender ----------
export async function listLessons(): Promise<Lesson[]> {
  if (isDemo) {
    const done = local.get<string[]>('lessons_done', []);
    return demoLessons.map((l) => ({ ...l, done: done.includes(l.id) }));
  }
  const [lessons, progress] = await Promise.all([
    api.from('lessons').select('*').eq('published', true).order('track').order('position'),
    api.from('lesson_progress').select('lesson_id'),
  ]);
  fail(lessons.error);
  fail(progress.error);
  const done = new Set((progress.data ?? []).map((p: { lesson_id: string }) => p.lesson_id));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (lessons.data ?? []).map((l: any) => ({ ...l, done: done.has(l.id) }));
}

export async function markLessonDone(id: string) {
  if (isDemo) {
    const done = local.get<string[]>('lessons_done', []);
    if (!done.includes(id)) local.set('lessons_done', [...done, id]);
    return;
  }
  const { error } = await api.from('lesson_progress').upsert({ lesson_id: id });
  fail(error);
}

export async function listTips(): Promise<Tip[]> {
  if (isDemo) return demoTips;
  const { data, error } = await api.from('tips').select('id,title,body').order('publish_on', { ascending: false }).limit(3);
  fail(error);
  return data as Tip[];
}
