import { useState } from 'react';
import { useAccount } from '../lib/account';
import { storeLinks } from '../lib/config';
import { updateAccount } from '../lib/db';

export default function MinhaLoja() {
  const { account, setAccount } = useAccount();
  const [name, setName] = useState(account!.display_name);
  const [color, setColor] = useState(account!.primary_color);
  const [whatsapp, setWhatsapp] = useState(account!.whatsapp ?? '');
  const [msg, setMsg] = useState('');

  async function save() {
    try {
      setAccount(await updateAccount(account!, { display_name: name, primary_color: color, whatsapp: whatsapp || null }));
      setMsg('Salvo. Os criativos já usam os novos dados.');
    } catch (e) {
      setMsg('Erro ao salvar: ' + (e as Error).message);
    }
  }

  return (
    <>
      <h1>Minha loja</h1>
      <div className="card narrow">
        <label>Nome nos criativos<input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></label>
        <label>Link da loja (para mudar, fale com o time Avelu)<input value={storeLinks(account!.store_slug, '').full} readOnly /></label>
        <label>Cor principal<input type="color" value={color} onChange={(e) => setColor(e.target.value)} /></label>
        <label>WhatsApp<input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} /></label>
        <button className="primary" disabled={name.trim().length < 2} onClick={save}>Salvar</button>
        {msg && <p className="ok">{msg}</p>}
      </div>
    </>
  );
}
