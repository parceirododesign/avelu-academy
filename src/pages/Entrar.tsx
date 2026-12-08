import { Navigate } from 'react-router-dom';
import { getClaims, login, logout } from '../lib/auth';
import { isDemo } from '../lib/config';

export default function Entrar({ blocked = false }: { blocked?: boolean }) {
  if (!blocked && getClaims()) return <Navigate to="/" replace />;
  return (
    <div className="center">
      <div className="card narrow">
        <h1>Avelu Academy</h1>
        {blocked ? (
          <>
            <p>Sua assinatura Avelu não está ativa, então a Academy está bloqueada para esta conta.</p>
            <p>Regularize a assinatura na plataforma Avelu e entre de novo.</p>
            <button onClick={logout}>Sair</button>
          </>
        ) : (
          <>
            <p>Criativos prontos com a sua loja, aulas e dicas para vender consórcio.</p>
            <button className="primary" onClick={login} disabled={isDemo}>Entrar com a minha conta Avelu</button>
            {isDemo && <p className="muted">Modo demonstração: o login ainda não está configurado.</p>}
          </>
        )}
      </div>
    </div>
  );
}
