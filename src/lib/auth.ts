import { config, isDemo } from './config';

// Login único com a Avelu.
// 1. O botão "Entrar" leva para config.aveluLoginUrl com ?redirect=<endereço da Academy>.
// 2. A plataforma Avelu faz o login e volta para <redirect>#access_token=<JWT>.
// 3. A Academy guarda o token só nesta aba (sessionStorage) e o envia em cada chamada à Data API.
// O Neon valida a assinatura do token pela JWKS da Avelu; aqui só lemos as claims para a tela.

export type Claims = {
  sub: string;
  name?: string;
  email?: string;
  store_slug?: string;
  store_name?: string;
  subscription_status?: string;
  exp?: number;
};

const KEY = 'avelu_academy_token';

function decode(token: string): Claims | null {
  try {
    const part = token.split('.')[1];
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '='));
    return JSON.parse(decodeURIComponent(escape(json))) as Claims;
  } catch {
    return null;
  }
}

// Lê o token que a Avelu devolveu no endereço e limpa o endereço.
export function captureTokenFromUrl() {
  const match = window.location.hash.match(/access_token=([^&]+)/);
  if (!match) return;
  sessionStorage.setItem(KEY, decodeURIComponent(match[1]));
  history.replaceState(null, '', window.location.pathname + '#/');
}

export function getToken(): string | null {
  if (isDemo) return null;
  const token = sessionStorage.getItem(KEY);
  if (!token) return null;
  const claims = decode(token);
  if (!claims || (claims.exp && claims.exp * 1000 < Date.now())) {
    sessionStorage.removeItem(KEY);
    return null;
  }
  return token;
}

export function getClaims(): Claims | null {
  if (isDemo) {
    return {
      sub: 'demo',
      name: 'Vendedor Demonstração',
      store_slug: 'minha-loja',
      store_name: 'Minha Loja Consórcios',
      subscription_status: 'active',
    };
  }
  const token = getToken();
  return token ? decode(token) : null;
}

export function login() {
  if (isDemo) return;
  const back = window.location.origin + window.location.pathname;
  window.location.href = `${config.aveluLoginUrl}?redirect=${encodeURIComponent(back)}`;
}

export function logout() {
  sessionStorage.removeItem(KEY);
  window.location.hash = '#/entrar';
}
