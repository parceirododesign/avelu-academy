import { useState, type FormEvent } from 'react';
import { signIn, signUp } from '../lib/auth';
import { useSession } from '../lib/account';
import { isDemo } from '../lib/config';

export default function Entrar() {
  const { reload } = useSession();
  const [mode, setMode] = useState<'entrar' | 'cadastrar'>('entrar');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'entrar') await signIn(email, password);
      else await signUp(name, email, password);
      await reload();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="center">
      <form className="card narrow" onSubmit={submit}>
        <h1>Avelu Academy</h1>
        <p className="muted">Criativos prontos com a sua loja, aulas e dicas para vender consórcio.</p>
        {isDemo && <p className="demo-box">Modo demonstração: use qualquer e-mail e qualquer senha.</p>}
        {mode === 'cadastrar' && (
          <label>Seu nome<input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} autoComplete="name" /></label>
        )}
        <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></label>
        <label>Senha<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={isDemo ? 1 : 8} autoComplete={mode === 'entrar' ? 'current-password' : 'new-password'} /></label>
        {error && <p className="error">{error}</p>}
        <button className="primary" disabled={busy}>{mode === 'entrar' ? 'Entrar' : 'Criar minha conta'}</button>
        <p>
          {mode === 'entrar' ? 'Ainda não tem conta? ' : 'Já tem conta? '}
          <button type="button" className="link" onClick={() => setMode(mode === 'entrar' ? 'cadastrar' : 'entrar')}>
            {mode === 'entrar' ? 'Cadastre-se' : 'Entrar'}
          </button>
        </p>
      </form>
    </div>
  );
}
