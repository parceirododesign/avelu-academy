import { useState } from 'react';
import { useSession } from '../lib/account';
import { slugify, storeLinks } from '../lib/config';
import { createAccount } from '../lib/db';

// Primeiro acesso em 3 passos: loja e link, cor da marca, WhatsApp.
export default function Onboarding() {
  const { user, reload } = useSession();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [color, setColor] = useState('#0B5FFF');
  const [whatsapp, setWhatsapp] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const finalSlug = slugTouched ? slug : slugify(name);

  async function finish() {
    setSaving(true);
    setError('');
    try {
      await createAccount(user!, { display_name: name.trim(), store_slug: finalSlug, primary_color: color, whatsapp: whatsapp || null });
      await reload();
    } catch (e) {
      setError((e as Error).message);
      setStep(1);
      setSaving(false);
    }
  }

  return (
    <div className="center">
      <div className="card narrow">
        <p className="muted">Passo {step} de 3</p>
        {step === 1 && (
          <>
            <h2>Sua loja</h2>
            <label>Nome que aparece nos criativos<input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="João Consórcios" /></label>
            <label>
              Link da sua loja
              <input value={finalSlug} onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)); }} placeholder="joao-consorcios" />
            </label>
            <p className="muted">Vai aparecer nos criativos como {storeLinks(finalSlug || 'sua-loja', '').short}</p>
            {error && <p className="error">{error}</p>}
            <button className="primary" disabled={name.trim().length < 2 || finalSlug.length < 2} onClick={() => setStep(2)}>Continuar</button>
          </>
        )}
        {step === 2 && (
          <>
            <h2>Cor da sua marca</h2>
            <label>Cor principal<input type="color" value={color} onChange={(e) => setColor(e.target.value)} /></label>
            <button className="primary" onClick={() => setStep(3)}>Continuar</button>
          </>
        )}
        {step === 3 && (
          <>
            <h2>Seu WhatsApp</h2>
            <label>WhatsApp (opcional)<input value={whatsapp} placeholder="(11) 99999-9999" onChange={(e) => setWhatsapp(e.target.value)} /></label>
            <button className="primary" disabled={saving} onClick={finish}>Concluir cadastro</button>
          </>
        )}
      </div>
    </div>
  );
}
