const env = import.meta.env;

export const config = {
  dataApiUrl: (env.VITE_NEON_DATA_API_URL as string | undefined) ?? '',
  // Página da plataforma Avelu que faz o login e devolve o token para a Academy.
  aveluLoginUrl: (env.VITE_AVELU_LOGIN_URL as string | undefined) ?? '',
  storeBaseUrl: (env.VITE_STORE_BASE_URL as string | undefined) ?? 'https://app.aveluconsorcios.com.br/',
};

// Sem banco configurado, o site roda em modo demonstração com dados de exemplo.
export const isDemo = !config.dataApiUrl || !config.aveluLoginUrl;

export function storeLinks(slug: string, templateId: string) {
  const base = config.storeBaseUrl.endsWith('/') ? config.storeBaseUrl : config.storeBaseUrl + '/';
  const full = `${base}${slug}`;
  const tracked = `${full}?utm_source=academy&utm_medium=criativo&utm_content=${encodeURIComponent(templateId)}`;
  const short = full.replace(/^https?:\/\//, '');
  return { full, tracked, short };
}
