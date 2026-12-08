# Avelu Academy

Área do assinante Avelu com criativos já personalizados com a loja do vendedor, aulas, dicas e desempenho.

- **Site estático**: o build gera a pasta `dist/`, que sobe em qualquer hospedagem (Hostinger, Netlify, Cloudflare Pages, Vercel, servidor próprio).
- **Banco**: Neon Postgres, acessado pelo navegador via Neon Data API. O isolamento entre contas é feito por RLS no banco.
- **Cadastro e login próprios**: e-mail e senha pelo Neon Auth. A assinatura fica guardada no banco, e o time Avelu libera cada conta no painel admin.
- **Artes geradas no navegador**: nome, link e QR code da loja entram na arte sem custo por renderização.

Documentação técnica: https://claude.ai/artifact/VqQXT9jh1RMgB4UMLoeAjH

## Rodar localmente

```bash
npm install
npm run dev
```

Sem o arquivo `.env`, o site abre em **modo demonstração**: qualquer e-mail e senha entram, há 3 criativos de exemplo e tudo fica salvo só no navegador.

## Gerar a pasta dist e publicar

```bash
npm run build
```

Envie todo o conteúdo de `dist/` para a hospedagem (pode ser a raiz ou uma subpasta). As rotas usam `#` (exemplo: `/#/criativos`), então não é preciso configurar redirecionamento no servidor.

As variáveis do `.env` são gravadas dentro do build. Depois de mudar o `.env`, rode `npm run build` de novo.

## Configurar o Neon

1. Crie um projeto no [Neon](https://neon.com) na região **AWS US East (N. Virginia)**.
2. Ative o **Auth** (Neon Auth) e copie o endereço para `VITE_NEON_AUTH_URL`.
3. Ative a **Data API** e copie o endereço para `VITE_NEON_DATA_API_URL`.
4. No **SQL Editor**, rode na ordem: `db/migrations/001_schema.sql`, `db/seed.sql` e, para testar com criativos de exemplo, `db/seed-exemplos.sql`.
5. Copie `.env.example` para `.env`, preencha e rode `npm run build`. Suba a nova pasta `dist/`.
6. Crie a sua conta pelo site (Cadastre-se) e torne-se admin no SQL Editor:

   ```sql
   insert into staff_roles (user_id, role)
   select id::text, 'admin_avelu' from neon_auth.user where email = 'seu-email@exemplo.com';
   ```

7. Entre de novo: aparece o menu **Admin: assinantes**, onde você libera (Ativa), bloqueia ou cancela cada vendedor.

## Como funciona a assinatura

1. O vendedor se cadastra (nome, e-mail, senha) e cria a loja: nome, link, cor e WhatsApp.
2. A conta nasce **Aguardando**. O vendedor vê um aviso até ser liberado.
3. O admin muda para **Ativa** em Admin: assinantes. A partir daí o vendedor vê o acervo, baixa criativos e acessa as aulas.
4. Bloquear ou cancelar corta o acesso na hora.

O vendedor não consegue mudar o próprio status nem o link da loja: o banco recusa, mesmo que alguém tente pelo navegador.

## Segurança

- Toda tabela tem RLS ligado. Nenhuma regra aceita usuário vazio.
- O vendedor não consegue mudar o próprio `subscription_status` nem o `store_slug` (permissões por coluna e trigger).
- `npm run test:db` roda 18 verificações de isolamento entre contas num Postgres em memória.
- Templates só são publicados com revisão de compliance registrada (restrição no banco).
- A senha do banco nunca vai para o navegador; o navegador só envia o token do usuário logado.

## Estrutura

```
db/migrations/001_schema.sql  tabelas, funções e regras de acesso
db/seed.sql                   categorias iniciais
db/seed-exemplos.sql          criativos, aulas e dicas de exemplo (gerado de src/lib/demo.ts)
scripts/testar-isolamento.mjs teste automático das regras de acesso
src/lib/auth.ts               cadastro e login (Neon Auth)
src/lib/db.ts                 acesso ao banco (e modo demonstração)
src/lib/render.ts             monta a arte no navegador (camadas, QR code)
src/lib/demo.ts               criativos de exemplo
src/pages/                    telas do assinante
```

## Próximos passos

- Painel admin completo: subir e publicar templates com checklist de compliance, avatares, aulas, dicas.
- Recuperação de senha por e-mail.
- Pagamento automático da assinatura (por exemplo Asaas, Mercado Pago ou Stripe) liberando a conta sozinho.
- Banco de avatares licenciados e armazenamento de imagens (Neon Object Storage).
- Fase 2: visitas e simulações por criativo vindas da loja (`utm_content`).
