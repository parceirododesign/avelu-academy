import { useEffect, useState } from 'react';
import { downloadCounts, listMyDownloads, listTemplates } from '../lib/db';
import type { Template } from '../lib/types';

// MVP: só downloads. Visitas e simulações por criativo entram na fase 2.
export default function Desempenho() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [mine, setMine] = useState(0);
  useEffect(() => {
    void listTemplates().then(setTemplates);
    void downloadCounts().then(setCounts);
    void listMyDownloads().then((r) => setMine(r.length));
  }, []);
  const ranked = [...templates].sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0));
  return (
    <>
      <h1>Desempenho</h1>
      <section className="card">
        <h2>Meu desempenho</h2>
        <p>Você baixou <strong>{mine}</strong> criativos. Visitas e simulações vindas de cada criativo aparecem aqui quando a loja passar a registrar a origem.</p>
      </section>
      <section className="card">
        <h2>Mais baixados na Academy</h2>
        <p className="muted">Downloads somados de todos os assinantes. Download não é venda nem conversão.</p>
        <ol>
          {ranked.map((t) => <li key={t.id}>{t.title} · {counts[t.id] ?? 0} downloads</li>)}
        </ol>
      </section>
    </>
  );
}
