import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CreativePreview, { variablesFor } from '../components/CreativePreview';
import { useAccount } from '../lib/account';
import { getTemplate, recordDownload } from '../lib/db';
import { downloadCanvas, fill } from '../lib/render';
import type { Format, Template } from '../lib/types';

const formatNames: Record<Format['format'], string> = { post: 'Post (1080x1080)', story: 'Story (1080x1920)', status: 'Status do WhatsApp' };

export default function Criativo() {
  const { id } = useParams();
  const { account } = useAccount();
  const [template, setTemplate] = useState<Template | null | undefined>();
  const [format, setFormat] = useState<Format | null>(null);
  const [cta, setCta] = useState<string>('');
  const [message, setMessage] = useState('');
  const canvas = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    void getTemplate(id!).then((t) => {
      setTemplate(t);
      if (t) {
        setFormat(t.formats[0]!);
        setCta(t.allowed_ctas[0] ?? '');
      }
    });
  }, [id]);

  if (template === undefined) return <p>Carregando…</p>;
  if (!template || !format) return <p>Criativo não encontrado. <Link to="/criativos">Voltar</Link></p>;

  const vars = variablesFor(account!, template, cta);
  const caption = template.caption ? fill(template.caption, vars) : vars.link_rastreado;

  async function download(type: 'png' | 'jpg') {
    downloadCanvas(canvas.current!, `${account!.store_slug}-${template!.id}-${format!.format}`, type);
    try {
      await recordDownload({ template_id: template!.id, format: format!.format, field_values: { chamada: cta }, avatar_id: account!.avatar_id });
      setMessage('Baixado e salvo em Meus criativos.');
    } catch (e) {
      setMessage('O arquivo foi baixado, mas não foi possível registrar: ' + (e as Error).message);
    }
  }

  return (
    <>
      <p><Link to="/criativos">← Criativos</Link></p>
      <h1>{template.title}</h1>
      <div className="detail">
        <CreativePreview ref={canvas} template={template} account={account!} format={format} cta={cta} className="preview big" />
        <div className="card">
          <label>
            Formato
            <select value={format.format} onChange={(e) => setFormat(template.formats.find((f) => f.format === e.target.value)!)}>
              {template.formats.map((f) => <option key={f.format} value={f.format}>{formatNames[f.format]}</option>)}
            </select>
          </label>
          {template.edit_level !== 'locked' && template.allowed_ctas.length > 1 && (
            <label>
              Chamada
              <select value={cta} onChange={(e) => setCta(e.target.value)}>
                {template.allowed_ctas.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
          )}
          <p className="muted">Nome, link e QR code vêm da sua loja. Para mudar, use Minha loja. O texto legal do rodapé não pode ser alterado.</p>
          <div className="row">
            <button className="primary" onClick={() => download('png')}>Baixar PNG</button>
            <button onClick={() => download('jpg')}>Baixar JPG</button>
          </div>
          {message && <p className="ok">{message}</p>}
          <label>
            Legenda sugerida
            <textarea readOnly value={caption} rows={4} />
          </label>
          <button onClick={() => navigator.clipboard.writeText(caption).then(() => setMessage('Legenda copiada.'))}>Copiar legenda</button>
        </div>
      </div>
    </>
  );
}
