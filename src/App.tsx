import { HashRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { signOut } from './lib/auth';
import { SessionProvider, useSession } from './lib/account';
import { isDemo } from './lib/config';
import Entrar from './pages/Entrar';
import Onboarding from './pages/Onboarding';
import Pendente from './pages/Pendente';
import Inicio from './pages/Inicio';
import Acervo from './pages/Acervo';
import Criativo from './pages/Criativo';
import MeusCriativos from './pages/MeusCriativos';
import MinhaLoja from './pages/MinhaLoja';
import Aprender from './pages/Aprender';
import Desempenho from './pages/Desempenho';
import AdminAssinantes from './pages/AdminAssinantes';

// Rotas com # (/#/criativos) funcionam em qualquer hospedagem estática, sem configurar redirecionamento.
export default function App() {
  return (
    <HashRouter>
      <SessionProvider>
        <Gate />
      </SessionProvider>
    </HashRouter>
  );
}

function Gate() {
  const { loading, user, account, staffRole, error } = useSession();
  if (loading) return <div className="center">Carregando…</div>;
  if (error) return <div className="center"><p className="error">Erro: {error}</p></div>;
  if (!user) return <Entrar />;
  if (!account && !staffRole) return <Onboarding />;
  if (account && account.subscription_status !== 'active' && !staffRole) return <Pendente />;
  return <Shell />;
}

function Shell() {
  const { account, staffRole } = useSession();
  const active = account?.subscription_status === 'active';
  const menu: [string, string][] = active
    ? [['/', 'Início'], ['/criativos', 'Criativos'], ['/meus-criativos', 'Meus criativos'], ['/minha-loja', 'Minha loja'], ['/aprender', 'Aprender'], ['/desempenho', 'Desempenho']]
    : [];
  if (staffRole) menu.push(['/admin/assinantes', 'Admin: assinantes']);

  return (
    <div className="shell">
      <header className="topbar">
        <strong className="brand">Avelu Academy</strong>
        <span className="store">{account?.display_name ?? 'Time Avelu'}</span>
        <button className="link" onClick={signOut}>Sair</button>
      </header>
      {isDemo && <div className="demo">Modo demonstração: dados de exemplo, salvos só neste navegador.</div>}
      <nav className="menu">
        {menu.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>
        ))}
      </nav>
      <main className="content">
        <Routes>
          {active && (
            <>
              <Route path="/" element={<Inicio />} />
              <Route path="/criativos" element={<Acervo />} />
              <Route path="/criativos/:id" element={<Criativo />} />
              <Route path="/meus-criativos" element={<MeusCriativos />} />
              <Route path="/minha-loja" element={<MinhaLoja />} />
              <Route path="/aprender" element={<Aprender />} />
              <Route path="/desempenho" element={<Desempenho />} />
            </>
          )}
          {staffRole && <Route path="/admin/assinantes" element={<AdminAssinantes />} />}
          {!active && !account && staffRole && <Route path="/criar-conta" element={<Onboarding />} />}
          <Route path="*" element={<Navigate to={active ? '/' : '/admin/assinantes'} replace />} />
        </Routes>
      </main>
    </div>
  );
}
