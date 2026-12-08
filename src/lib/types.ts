export type Variables = {
  nome_loja: string;
  link_loja: string; // link curto mostrado na arte
  link_rastreado: string; // link completo com UTM, usado no QR e na legenda
  whatsapp: string;
  cor_primaria: string;
  chamada: string;
};

// Coordenadas e tamanhos são frações (0 a 1) da largura e altura da arte,
// assim o mesmo template serve para post, story e status.
export type Layer =
  | { type: 'rect'; x: number; y: number; w: number; h: number; fill: string; radius?: number; opacity?: number }
  | { type: 'image'; src: string; x: number; y: number; w: number; h: number }
  | { type: 'avatar'; x: number; y: number; size: number }
  | {
      type: 'text';
      text: string;
      x: number;
      y: number;
      w: number;
      size: number; // fração da largura
      color: string;
      weight?: number;
      align?: 'left' | 'center' | 'right';
      maxLines?: number;
      locked?: boolean; // texto regulatório: nunca muda
    }
  | { type: 'qr'; x: number; y: number; size: number; dark?: string; light?: string };

export type Format = { format: 'post' | 'story' | 'status'; width: number; height: number };

export type Category = {
  id: string;
  kind: 'data_comemorativa' | 'tipo_bem' | 'formato' | 'objetivo';
  name: string;
  date_start?: string | null;
  date_end?: string | null;
};

export type Template = {
  id: string;
  title: string;
  layers: Layer[];
  formats: Format[];
  edit_level: 'locked' | 'fields' | 'advanced';
  allowed_ctas: string[];
  caption: string | null;
  published_at: string | null;
  categories: Category[];
};

export type Account = {
  id: string;
  store_slug: string;
  display_name: string;
  contact_email: string | null;
  whatsapp: string | null;
  primary_color: string;
  logo_path: string | null;
  avatar_id: string | null;
  subscription_status: 'pending' | 'active' | 'blocked' | 'cancelled';
  onboarded_at: string | null;
};

export type DownloadRow = { id: string; template_id: string; created_at: string; title: string };

export type Lesson = { id: string; track: string; title: string; video_url: string; duration_min: number | null; done: boolean };

export type Tip = { id: string; title: string; body: string };
