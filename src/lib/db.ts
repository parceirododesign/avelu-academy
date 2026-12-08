import { createClient } from '@neon/neon-js';
import { config, isDemo } from './config';
import { getClaims, getToken } from './auth';
import { demoCategories, demoLessons, demoTemplates, demoTips } from './demo';
import type { Account, Category, DownloadRow, Lesson, Template, Tip } from './types';

// Camada de dados. Em produção fala com a Data API do Neon com o token da Avelu;
// em modo demonstração usa os dados de exemplo e guarda o resto no navegador.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const api: any = isDemo
  ? null
  : createClient({ dataApi: { url: config.dataApiUrl, getToken: async () => getToken() ?? '' } });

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
export async function getOrCreateAccount(): Promise<Account> {
  const claims = getClaims();
  if (!claims) throw new Error('Sessão expirada');

  if (isDemo) {
    return local.get<Account>('account', {
      id: 'demo-account',
      store_slug: claims.store_slug ?? 'minha-loja',
      display_name: claims.store_name ?? 'Minha Loja',
      whatsapp: null,
      primary_color: '#0B5FFF',
      logo_path: null,
      avatar_id: null,
      subscription_status: 'active',
      onboarded_at: null,
    });
  }

  const { data, error } = await api.from('accounts').select('*').maybeSingle();
  fail(error);
  if (data) return data as Account;

  // Primeiro acesso: cria a conta presa ao slug da loja que veio no token.
  const created = await api
    .from('accounts')
    .insert({
      store_slug: claims.store_slug,
      display_name: claims.store_name ?? claims.store_slug,
    })
    .select('*')
    .single();
  fail(created.error);
  return created.data as Account;
}

export async function updateAccount(patch: Partial<Pick<Account, 'display_name' | 'whatsapp' | 'primary_color' | 'avatar_id' | 'onboarded_at'>>) {
  if (isDemo) {
    const current = await getOrCreateAccount();
    const next = { ...current, ...patch };
    local.set('account', next);
    return next;
  }
  const { data, error } = await api.from('accounts').update(patch).eq('owner_user_id', getClaims()?.sub).select('*').single();
  fail(error);
  return data as Account;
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
