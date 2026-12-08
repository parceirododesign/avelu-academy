# Avelu Academy

Área do assinante Avelu com criativos já personalizados com a loja do vendedor, aulas, dicas e desempenho.

- **Site estático**: o build gera a pasta `dist/`, que sobe em qualquer hospedagem (Hostinger, Netlify, Cloudflare Pages, Vercel, servidor próprio).
- **Banco**: Neon Postgres, acessado pelo navegador via Neon Data API. O isolamento entre contas é feito por RLS no banco.
- **Login único com a Avelu**: a plataforma Avelu emite o token (JWT) e o Neon valida pela chave pública da Avelu.
- **Artes geradas no navegador**: nome, link e QR code da loja entram na arte sem custo por renderização.

Documentação técnica: https://claude.ai/artifact/VqQXT9jh1RMgB4UMLoeAjH

## Rodar localmente

```bash
npm install
npm run dev
```

Sem o arquivo `.env`, o site abre em **modo demonstração**, com 3 criativos de exemplo e dados salvos só no navegador.

## Gerar a pasta dist e publicar

```bash
npm run build
```

Envie todo o conteúdo de `dist/` para a hospedagem (pode ser a raiz ou uma subpasta). As rotas usam `#` (exemplo: `/#/criativos`), então não é preciso configurar redirecionamento no servidor.

As variáveis do `.env` são gravadas dentro do build. Depois de mudar o `.env`, rode `npm run build` de novo.

## Configurar o Neon

1. Crie um projeto no [Neon](https://neon.com) na região **AWS US East (N. Virginia)**.
2. Em **Data API**, ative a API e copie o endereço para `VITE_NEON_DATA_API_URL`.
3. Em **Data API > Authentication**, escolha **Other provider** e informe a URL da JWKS da Avelu (ver abaixo).
4. No **SQL Editor**, rode `db/migrations/001_schema.sql` e depois `db/seed.sql`.
5. Copie `.env.example` para `.env`, preencha e rode `npm run build`.

## O que a plataforma Avelu precisa fazer (login único)

A Academy não guarda senha. Quem faz o login é a plataforma Avelu. O time que mantém a Avelu precisa criar:

1. **Uma página de login para a Academy** (exemplo: `https://app.aveluconsorcios.com.br/academy-login`).
   - Recebe `?redirect=<endereço da Academy>`. Só aceite endereços da Academy (lista fixa).
   - Se o vendedor já estiver logado, não pede senha de novo.
   - Volta para `<redirect>#access_token=<JWT>`.
2. **O token (JWT)**, assinado com RS256 ou ES256, com validade curta (sugestão: 1 hora), contendo:

   | Claim | Exemplo | Uso |
   | --- | --- | --- |
   | `sub` | `"8431"` | Id do usuário na Avelu; separa os dados de cada conta |
   | `role` | `"authenticated"` | Obrigatório para o Neon aceitar a requisição |
   | `exp` | `1765300000` | Expiração |
   | `store_slug` | `"joao-consorcios"` | O `<nome>` de app.aveluconsorcios.com.br/<nome> |
   | `store_name` | `"João Consórcios"` | Nome inicial que aparece nos criativos |
   | `subscription_status` | `"active"` | Só `active` libera o acesso |
   | `name`, `email` | | Exibição |

3. **Uma URL pública com a chave pública (JWKS)**, por exemplo `https://app.aveluconsorcios.com.br/.well-known/jwks.json`, para o Neon validar a assinatura.

Como a assinatura vem no token, quando o vendedor cancela, o acesso acaba quando o token expira.

## Segurança

- Toda tabela tem RLS ligado. Nenhuma regra aceita usuário vazio.
- O vendedor não consegue mudar o próprio `subscription_status` nem o `store_slug` (permissões por coluna).
- Templates só são publicados com revisão de compliance registrada (restrição no banco).
- A senha do banco nunca vai para o navegador; o navegador só envia o token do usuário logado.

## Estrutura

```
db/migrations/001_schema.sql  tabelas, funções e regras de acesso
db/seed.sql                   categorias iniciais
src/lib/auth.ts               login único com a Avelu
src/lib/db.ts                 acesso ao banco (e modo demonstração)
src/lib/render.ts             monta a arte no navegador (camadas, QR code)
src/lib/demo.ts               criativos de exemplo
src/pages/                    telas do assinante
```

## Próximos passos

- Painel admin (subir e publicar templates com checklist de compliance, avatares, aulas, dicas).
- Banco de avatares licenciados e armazenamento de imagens (Neon Object Storage).
- Teste automático de isolamento entre contas.
- Fase 2: visitas e simulações por criativo vindas da loja (`utm_content`).
