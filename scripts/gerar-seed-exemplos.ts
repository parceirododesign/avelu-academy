// Gera db/seed-exemplos.sql a partir dos criativos, aulas e dicas de src/lib/demo.ts.
// Uso: node --experimental-strip-types scripts/gerar-seed-exemplos.ts > db/seed-exemplos.sql
import { demoLessons, demoTemplates, demoTips } from '../src/lib/demo.ts';

const q = (v: unknown) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const out: string[] = [
  '-- Criativos, aulas e dicas de EXEMPLO para testar a Academy com o banco de verdade.',
  '-- Os criativos entram publicados com revisão marcada como EXEMPLO: arquive antes de lançar.',
  '-- Gerado por scripts/gerar-seed-exemplos.ts. Rode depois de seed.sql.',
  '',
];
for (const t of demoTemplates) {
  out.push(
    `with t as (insert into templates (title, layers, formats, edit_level, allowed_ctas, caption, status, compliance_reviewed_by, compliance_reviewed_at, published_at)
  values (${q(t.title)}, ${q(JSON.stringify(t.layers))}::jsonb, ${q(JSON.stringify(t.formats))}::jsonb, ${q(t.edit_level)}, array[${t.allowed_ctas.map(q).join(', ')}], ${q(t.caption)}, 'published', 'EXEMPLO - revisar antes de lançar', now(), now())
  returning id)
insert into template_categories (template_id, category_id)
  select t.id, c.id from t, categories c where (c.kind, c.name) in (${t.categories.map((c) => `(${q(c.kind)}, ${q(c.name === 'Qualquer data' ? 'Qualquer data' : c.name)})`).join(', ')});`,
  );
}
demoLessons.forEach((l, i) =>
  out.push(`insert into lessons (track, title, video_url, duration_min, position, published) values (${q(l.track)}, ${q(l.title)}, '', ${l.duration_min ?? 'null'}, ${i}, true);`),
);
for (const tip of demoTips) out.push(`insert into tips (title, body) values (${q(tip.title)}, ${q(tip.body)});`);
console.log(out.join('\n\n'));
