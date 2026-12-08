import { signOut } from '../lib/auth';
import { useSession } from '../lib/account';

const text: Record<string, string> = {
  pending: 'Seu cadastro foi recebido e está aguardando a liberação da assinatura pelo time Avelu.',
  blocked: 'Seu acesso está bloqueado. Fale com o time Avelu.',
  cancelled: 'Sua assinatura foi cancelada. Fale com o time Avelu para reativar.',
};

export default function Pendente() {
  const { account, reload } = useSession();
  return (
    <div className="center">
      <div className="card narrow">
        <h1>{account!.display_name}</h1>
        <p>{text[account!.subscription_status] ?? text.pending}</p>
        <div className="row">
          <button onClick={reload}>Verificar de novo</button>
          <button className="link" onClick={signOut}>Sair</button>
        </div>
      </div>
    </div>
  );
}
