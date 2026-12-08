import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CreativePreview from '../components/CreativePreview';
import { useAccount } from '../lib/account';
import { downloadCounts, listCategories, listTemplates } from '../lib/db';
import type { Category, Template } from '../lib/types';

const kinds: [Category['kind'], string][] = [
  ['data_comemorativa', 'Data'],
  ['tipo_bem', 'Tipo de bem'],
  ['objetivo', 'Objetivo'],
];

export default function Acervo() {
  const { account } = useAccount();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [q, setQ] = useState('');
  const [order, setOrder] = useState<'novos' | 'baixados'>('novos');

  useEffect(() => {
    void listTemplates().then(setTemplates);
    void listCategories().then(setCategories);
    void downloadCounts().then(setCounts);
  }, []);

  const shown = useMemo(() => {
    const list = templates.filter(
      (t) =>
        t.title.toLowerCase().includes(q.toLowerCase()) &&
        Object.values(filters).every((id) => !id || t.categories.some((c) => c.id === id)),
    );
    if (order === 'baixados') list.sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0));
    return list;
  }, [templates, filters, q, order, counts]);

  const top = useMemo(() => Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => id), [counts]);

  return (
    <>
      <h1>Criativos</h1>
      <div className="filters">
        <input placeholder="Buscar" value={q} onChange={(e) => setQ(e.target.value)} />
        {kinds.map(([kind, label]) => (
          <select key={kind} value={filters[kind] ?? ''} onChange={(e) => setFilters({ ...filters, [kind]: e.target.value })}>
            <option value="">{label}: todos</option>
            {categories.filter((c) => c.kind === kind).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        ))}
        <select value={order} onChange={(e) => setOrder(e.target.value as 'novos' | 'baixados')}>
          <option value="novos">Mais novos</option>
          <option value="baixados">Mais baixados</option>
        </select>
      </div>
      {shown.length === 0 && <p className="muted">Nenhum criativo com esses filtros.</p>}
      <div className="grid">
        {shown.map((t) => (
          <Link key={t.id} to={`/criativos/${t.id}`} className="tile">
            <CreativePreview template={t} account={account!} />
            {top.includes(t.id) && <span className="badge">Mais baixado</span>}
            <span>{t.title}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
