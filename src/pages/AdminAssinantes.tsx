import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '../lib/account';
import { listAccounts, setAccountStatus } from '../lib/db';
import type { Account } from '../lib/types';

const labels: Record<Account['subscription_status'], string> = {
  pending: 'Aguardando', active: 'Ativa', blocked: 'Bloqueada', cancelled: 'Cancelada',
};

export default function AdminAssinantes() {
  const { account: mine, staffRole, reload } = useSession();
  const [rows, setRows] = useState<Account[] | null>(null);
  const [error, setError] = useState('');
  const load = () => listAccounts().then(setRows).catch((e) => setError(e.message));
  useEffect(() => {
    void load();
  }, []);

  async function change(a: Account, status: Account['subscription_status']) {
    try {
      await setAccountStatus(a, status);
      await load();
      if (a.id === mine?.id) await reload();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <h1>Assinantes</h1>
      {!mine && <p className="muted">Você entrou como time Avelu e ainda não tem loja. <Link to="/criar-conta">Criar minha loja para testar</Link></p>}
      {error && <p className="error">{error}</p>}
      {!rows ? <p>Carregando…</p> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Loja</th><th>Link</th><th>E-mail</th><th>Assinatura</th><th></th></tr></thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id}>
                <td>{a.display_name}</td>
                <td>{a.store_slug}</td>
                <td>{a.contact_email}</td>
                <td>{labels[a.subscription_status]}</td>
                <td>
                  {staffRole === 'admin_avelu' && (
                    <select value={a.subscription_status} onChange={(e) => change(a, e.target.value as Account['subscription_status'])}>
                      {Object.entries(labels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  );
}
