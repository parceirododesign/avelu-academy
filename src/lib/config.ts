const env = import.meta.env;

export const config = {
  authUrl: (env.VITE_NEON_AUTH_URL as string | undefined) ?? '',
  dataApiUrl: (env.VITE_NEON_DATA_API_URL as string | undefined) ?? '',
  storeBaseUrl: (env.VITE_STORE_BASE_URL as string | undefined) ?? 'https://app.aveluconsorcios.com.br/',
};

// Sem o Neon configurado, o site roda em modo demonstração com dados de exemplo.
export const isDemo = !config.dataApiUrl || !config.authUrl;

export function storeLinks(slug: string, templateId: string) {
  const base = config.storeBaseUrl.endsWith('/') ? config.storeBaseUrl : config.storeBaseUrl + '/';
  const full = `${base}${slug}`;
  const tracked = `${full}?utm_source=academy&utm_medium=criativo&utm_content=${encodeURIComponent(templateId)}`;
  const short = full.replace(/^https?:\/\//, '');
  return { full, tracked, short };
}

export function slugify(text: string) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
}
