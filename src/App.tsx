import { HashRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { getClaims, logout } from './lib/auth';
import { AccountProvider, useAccount } from './lib/account';
import { isDemo } from './lib/config';
import Entrar from './pages/Entrar';
import Onboarding from './pages/Onboarding';
import Inicio from './pages/Inicio';
import Acervo from './pages/Acervo';
import Criativo from './pages/Criativo';
import MeusCriativos from './pages/MeusCriativos';
import MinhaLoja from './pages/MinhaLoja';
import Aprender from './pages/Aprender';
import Desempenho from './pages/Desempenho';

// Rotas com # (/#/criativos) funcionam em qualquer hospedagem estática, sem configurar redirecionamento.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/entrar" element={<Entrar />} />
        <Route path="/*" element={<Protected />} />
      </Routes>
    </HashRouter>
  );
}

function Protected() {
  const claims = getClaims();
  if (!claims) return <Navigate to="/entrar" replace />;
  if (claims.subscription_status !== 'active') return <Entrar blocked />;
  return (
    <AccountProvider>
      <Shell />
    </AccountProvider>
  );
}

const menu = [
  ['/', 'Início'],
  ['/criativos', 'Criativos'],
  ['/meus-criativos', 'Meus criativos'],
  ['/minha-loja', 'Minha loja'],
  ['/aprender', 'Aprender'],
  ['/desempenho', 'Desempenho'],
] as const;

function Shell() {
  const { account, error } = useAccount();
  if (error) return <div className="center"><p className="error">Não foi possível carregar sua conta: {error}</p></div>;
  if (!account) return <div className="center">Carregando…</div>;
  if (!account.onboarded_at) return <Onboarding />;
  return (
    <div className="shell">
      <header className="topbar">
        <strong className="brand">Avelu Academy</strong>
        <span className="store">{account.display_name}</span>
        <button className="link" onClick={logout}>Sair</button>
      </header>
      {isDemo && <div className="demo">Modo demonstração: dados de exemplo, nada é salvo no servidor.</div>}
      <nav className="menu">
        {menu.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>
        ))}
      </nav>
      <main className="content">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/criativos" element={<Acervo />} />
          <Route path="/criativos/:id" element={<Criativo />} />
          <Route path="/meus-criativos" element={<MeusCriativos />} />
          <Route path="/minha-loja" element={<MinhaLoja />} />
          <Route path="/aprender" element={<Aprender />} />
          <Route path="/desempenho" element={<Desempenho />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
