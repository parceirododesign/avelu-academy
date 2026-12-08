import { createClient } from '@neon/neon-js';
import { config, isDemo } from './config';

// Cadastro e login da própria Academy, pelo Neon Auth (e-mail e senha).
// O mesmo cliente leva o token do usuário em cada chamada ao banco (Data API),
// e as regras de RLS no banco decidem o que cada um pode ver.

export const neon = isDemo ? null : createClient({ auth: { url: config.authUrl }, dataApi: { url: config.dataApiUrl } });

export type User = { id: string; email: string; name: string };

const DEMO_KEY = 'demo_user';

function msg(error: unknown, fallback: string) {
  const m = (error as { message?: string } | null)?.message ?? '';
  if (/invalid|incorrect|credentials/i.test(m)) return 'E-mail ou senha incorretos.';
  if (/exist|already/i.test(m)) return 'Já existe uma conta com este e-mail.';
  if (/password/i.test(m)) return 'A senha precisa ter pelo menos 8 caracteres.';
  return m || fallback;
}

export async function currentUser(): Promise<User | null> {
  if (isDemo) {
    const raw = localStorage.getItem(DEMO_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  }
  const { data } = await neon!.auth.getSession();
  const u = data?.user;
  return u ? { id: u.id, email: u.email, name: u.name ?? '' } : null;
}

export async function signIn(email: string, password: string): Promise<User> {
  if (isDemo) {
    // Modo demonstração: qualquer e-mail e senha entram.
    const user = { id: 'demo', email, name: email.split('@')[0] ?? 'Vendedor' };
    localStorage.setItem(DEMO_KEY, JSON.stringify(user));
    return user;
  }
  const { error } = await neon!.auth.signIn.email({ email, password });
  if (error) throw new Error(msg(error, 'Não foi possível entrar.'));
  return (await currentUser())!;
}

export async function signUp(name: string, email: string, password: string): Promise<User> {
  if (isDemo) return signIn(email, password);
  const { error } = await neon!.auth.signUp.email({ name, email, password });
  if (error) throw new Error(msg(error, 'Não foi possível criar a conta.'));
  return (await currentUser())!;
}

export async function signOut() {
  if (isDemo) localStorage.removeItem(DEMO_KEY);
  else await neon!.auth.signOut();
  window.location.hash = '#/entrar';
  window.location.reload();
}
