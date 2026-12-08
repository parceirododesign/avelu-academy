import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listMyDownloads } from '../lib/db';
import type { DownloadRow } from '../lib/types';

export default function MeusCriativos() {
  const [rows, setRows] = useState<DownloadRow[] | null>(null);
  useEffect(() => {
    void listMyDownloads().then(setRows);
  }, []);
  if (!rows) return <p>Carregando…</p>;
  return (
    <>
      <h1>Meus criativos</h1>
      {rows.length === 0 ? (
        <p className="muted">Você ainda não baixou nenhum criativo. <Link to="/criativos">Ver o acervo</Link></p>
      ) : (
        <div className="table-wrap"><table>
          <thead><tr><th>Criativo</th><th>Baixado em</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.title}</td>
                <td>{new Date(r.created_at).toLocaleString('pt-BR')}</td>
                <td><Link to={`/criativos/${r.template_id}`}>Baixar de novo</Link></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  );
}
