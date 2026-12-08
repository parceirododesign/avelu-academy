import { useState } from 'react';
import { useAccount } from '../lib/account';
import { storeLinks } from '../lib/config';
import { updateAccount } from '../lib/db';

// Primeiro acesso em 3 passos: confirmar loja, escolher cor, confirmar WhatsApp.
export default function Onboarding() {
  const { account, setAccount } = useAccount();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(account!.display_name);
  const [color, setColor] = useState(account!.primary_color);
  const [whatsapp, setWhatsapp] = useState(account!.whatsapp ?? '');
  const [saving, setSaving] = useState(false);
  const link = storeLinks(account!.store_slug, '').full;

  async function finish() {
    setSaving(true);
    setAccount(await updateAccount({ display_name: name, primary_color: color, whatsapp: whatsapp || null, onboarded_at: new Date().toISOString() }));
  }

  return (
    <div className="center">
      <div className="card narrow">
        <p className="muted">Passo {step} de 3</p>
        {step === 1 && (
          <>
            <h2>Confirme sua loja</h2>
            <label>Nome que aparece nos criativos<input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></label>
            <p className="muted">Link da loja: {link}</p>
            <button className="primary" disabled={name.trim().length < 2} onClick={() => setStep(2)}>Continuar</button>
          </>
        )}
        {step === 2 && (
          <>
            <h2>Escolha a cor da sua marca</h2>
            <label>Cor principal<input type="color" value={color} onChange={(e) => setColor(e.target.value)} /></label>
            <button className="primary" onClick={() => setStep(3)}>Continuar</button>
          </>
        )}
        {step === 3 && (
          <>
            <h2>Seu WhatsApp</h2>
            <label>WhatsApp (opcional)<input value={whatsapp} placeholder="(11) 99999-9999" onChange={(e) => setWhatsapp(e.target.value)} /></label>
            <p className="muted">A escolha de avatar entra quando o banco de avatares licenciados estiver pronto.</p>
            <button className="primary" disabled={saving} onClick={finish}>Começar</button>
          </>
        )}
      </div>
    </div>
  );
}
