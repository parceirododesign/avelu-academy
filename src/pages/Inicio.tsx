import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CreativePreview from '../components/CreativePreview';
import { useAccount } from '../lib/account';
import { listTemplates, listTips } from '../lib/db';
import type { Template, Tip } from '../lib/types';

export default function Inicio() {
  const { account } = useAccount();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [tips, setTips] = useState<Tip[]>([]);
  useEffect(() => {
    void listTemplates().then(setTemplates);
    void listTips().then(setTips);
  }, []);

  return (
    <>
      <h1>Olá, {account!.display_name}</h1>
      {tips[0] && (
        <section className="card tip">
          <h3>{tips[0].title}</h3>
          <p>{tips[0].body}</p>
        </section>
      )}
      <h2>Novos criativos</h2>
      <div className="grid">
        {templates.slice(0, 4).map((t) => (
          <Link key={t.id} to={`/criativos/${t.id}`} className="tile">
            <CreativePreview template={t} account={account!} />
            <span>{t.title}</span>
          </Link>
        ))}
      </div>
      <p><Link to="/criativos">Ver todo o acervo</Link></p>
    </>
  );
}
