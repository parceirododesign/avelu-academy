import type { Category, Lesson, Template, Tip } from './types';

// Dados de exemplo para o modo demonstração. Não vão para o banco.

const cat = (id: string, kind: Category['kind'], name: string): Category => ({ id, kind, name });

export const demoCategories: Category[] = [
  cat('c-natal', 'data_comemorativa', 'Natal'),
  cat('c-anonovo', 'data_comemorativa', 'Ano Novo'),
  cat('c-semana', 'data_comemorativa', 'Qualquer data'),
  cat('c-imovel', 'tipo_bem', 'Imóvel'),
  cat('c-convite', 'objetivo', 'Convite para simular'),
  cat('c-educa', 'objetivo', 'Educação sobre consórcio'),
];

const footer =
  'Consórcio não é financiamento. Há taxa de administração e fundo de reserva. A contemplação ocorre por sorteio ou lance, sem data garantida.';

const formats: Template['formats'] = [
  { format: 'post', width: 1080, height: 1080 },
  { format: 'story', width: 1080, height: 1920 },
  { format: 'status', width: 1080, height: 1920 },
];

export const demoTemplates: Template[] = [
  {
    id: 't-natal-casa',
    title: 'Natal: a casa nova começa no planejamento',
    formats,
    edit_level: 'fields',
    allowed_ctas: ['Simule na minha loja', 'Faça sua simulação grátis'],
    caption: 'Neste Natal, comece a planejar a casa nova. Simule grátis na minha loja: {{link_rastreado}}',
    published_at: '2026-12-01',
    categories: [demoCategories[0], demoCategories[3], demoCategories[4]],
    layers: [
      { type: 'rect', x: 0, y: 0, w: 1, h: 1, fill: '#7A1020' },
      { type: 'rect', x: 0, y: 0.62, w: 1, h: 0.38, fill: '{{cor_primaria}}', opacity: 0.92 },
      { type: 'text', text: 'FELIZ NATAL', x: 0.07, y: 0.08, w: 0.86, size: 0.05, color: '#F6D27A', weight: 700 },
      { type: 'text', text: 'A casa nova começa com um plano', x: 0.07, y: 0.16, w: 0.6, size: 0.075, color: '#FFFFFF', weight: 800, maxLines: 3 },
      { type: 'avatar', x: 0.7, y: 0.2, size: 0.24 },
      { type: 'text', text: '{{chamada}}', x: 0.07, y: 0.66, w: 0.58, size: 0.05, color: '#FFFFFF', weight: 700, maxLines: 2 },
      { type: 'text', text: '{{nome_loja}}', x: 0.07, y: 0.79, w: 0.58, size: 0.04, color: '#FFFFFF', weight: 600, maxLines: 1 },
      { type: 'text', text: '{{link_loja}}', x: 0.07, y: 0.84, w: 0.58, size: 0.03, color: '#FFFFFF', maxLines: 1 },
      { type: 'qr', x: 0.71, y: 0.66, size: 0.22 },
      { type: 'text', text: footer, x: 0.07, y: 0.93, w: 0.86, size: 0.017, color: '#FFFFFF', maxLines: 3, locked: true },
    ],
  },
  {
    id: 't-anonovo-meta',
    title: 'Ano Novo: sua meta de 2027 cabe num plano',
    formats,
    edit_level: 'fields',
    allowed_ctas: ['Simule na minha loja', 'Comece 2027 com um plano'],
    caption: 'Qual é a sua meta para 2027? Simule grátis na minha loja: {{link_rastreado}}',
    published_at: '2026-12-05',
    categories: [demoCategories[1], demoCategories[3], demoCategories[4]],
    layers: [
      { type: 'rect', x: 0, y: 0, w: 1, h: 1, fill: '#0E1530' },
      { type: 'rect', x: 0.05, y: 0.05, w: 0.9, h: 0.9, fill: 'transparent', radius: 0.03 },
      { type: 'text', text: '2027', x: 0.07, y: 0.08, w: 0.86, size: 0.16, color: '#F6D27A', weight: 800 },
      { type: 'text', text: 'Sua meta cabe num plano', x: 0.07, y: 0.3, w: 0.6, size: 0.07, color: '#FFFFFF', weight: 800, maxLines: 3 },
      { type: 'avatar', x: 0.7, y: 0.32, size: 0.24 },
      { type: 'rect', x: 0.07, y: 0.63, w: 0.86, h: 0.25, fill: '{{cor_primaria}}', radius: 0.03 },
      { type: 'text', text: '{{chamada}}', x: 0.1, y: 0.66, w: 0.55, size: 0.045, color: '#FFFFFF', weight: 700, maxLines: 2 },
      { type: 'text', text: '{{nome_loja}}', x: 0.1, y: 0.77, w: 0.55, size: 0.035, color: '#FFFFFF', weight: 600, maxLines: 1 },
      { type: 'text', text: '{{link_loja}}', x: 0.1, y: 0.82, w: 0.55, size: 0.026, color: '#FFFFFF', maxLines: 1 },
      { type: 'qr', x: 0.71, y: 0.655, size: 0.19 },
      { type: 'text', text: footer, x: 0.07, y: 0.92, w: 0.86, size: 0.017, color: '#C9CEE0', maxLines: 3, locked: true },
    ],
  },
  {
    id: 't-educa-lance',
    title: 'Educação: como funciona o lance no consórcio',
    formats,
    edit_level: 'fields',
    allowed_ctas: ['Simule na minha loja', 'Tire suas dúvidas comigo'],
    caption: 'Lance é uma forma de antecipar a contemplação, sem garantia de data. Quer entender melhor? {{link_rastreado}}',
    published_at: '2026-11-20',
    categories: [demoCategories[2], demoCategories[3], demoCategories[5]],
    layers: [
      { type: 'rect', x: 0, y: 0, w: 1, h: 1, fill: '#F4F1EA' },
      { type: 'rect', x: 0, y: 0, w: 1, h: 0.08, fill: '{{cor_primaria}}' },
      { type: 'text', text: 'VOCÊ SABIA?', x: 0.07, y: 0.12, w: 0.86, size: 0.04, color: '{{cor_primaria}}', weight: 800 },
      { type: 'text', text: 'O lance é uma oferta para tentar antecipar a contemplação', x: 0.07, y: 0.19, w: 0.86, size: 0.06, color: '#1B1B1B', weight: 800, maxLines: 3 },
      { type: 'text', text: 'Ele não garante data. Quem oferece o maior lance no grupo é contemplado naquela assembleia.', x: 0.07, y: 0.43, w: 0.55, size: 0.034, color: '#3A3A3A', maxLines: 5 },
      { type: 'avatar', x: 0.68, y: 0.42, size: 0.25 },
      { type: 'text', text: '{{chamada}}', x: 0.07, y: 0.7, w: 0.6, size: 0.042, color: '#1B1B1B', weight: 700, maxLines: 2 },
      { type: 'text', text: '{{nome_loja}} · {{link_loja}}', x: 0.07, y: 0.82, w: 0.6, size: 0.028, color: '#3A3A3A', maxLines: 2 },
      { type: 'qr', x: 0.72, y: 0.7, size: 0.2, dark: '#1B1B1B', light: '#F4F1EA' },
      { type: 'text', text: footer, x: 0.07, y: 0.93, w: 0.86, size: 0.017, color: '#555555', maxLines: 3, locked: true },
    ],
  },
];

export const demoLessons: Omit<Lesson, 'done'>[] = [
  { id: 'l1', track: 'Comece por aqui', title: 'Como usar a Avelu Academy', video_url: '', duration_min: 4 },
  { id: 'l2', track: 'Comece por aqui', title: 'Sua loja Avelu e o simulador', video_url: '', duration_min: 6 },
  { id: 'l3', track: 'Vender consórcio', title: 'Como explicar lance sem prometer data', video_url: '', duration_min: 7 },
  { id: 'l4', track: 'Redes sociais', title: 'Postando o criativo da semana no status', video_url: '', duration_min: 5 },
];

export const demoTips: Tip[] = [
  {
    id: 'd1',
    title: 'Dica da semana: Natal',
    body: 'Poste o criativo de Natal no status do WhatsApp na segunda e repita na quinta. Responda quem reagir com o link da simulação.',
  },
];
