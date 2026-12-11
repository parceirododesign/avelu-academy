# Vídeo 1: Apresentação da Avelu (Ricardo)

Status: **rascunho aguardando aprovação (a)** e revisão do jurídico (e). Segue `docs/muse/PROMPT-FILMES-MUSE.md`.

- **Objetivo:** apresentar a Avelu e o que é ser associado/assinante da plataforma (público: futuros vendedores/associados).
- **Duração final: mínimo de 62 s.** Cenas do Muse têm 10 s e os cortes anti-tranco tiram parte de cada emenda. Por isso o plano usa **7 cenas (70 s brutos)** e uma **cena 8 de reserva**, usada só se a montagem ficar abaixo de 62 s.
- **Formato:** 16:9, 1920x1080, 30 fps. Realista, luz natural suave.
- **Cenário:** escritório da Avelu, criado do zero (assets abaixo).
- **Pasta:** `docs/muse/videos/apresentacao-avelu/`

## Regra de linguagem (usuário, 11/12/2026)
**A palavra "consórcio(s)" não aparece em nenhuma mídia do Ricardo**: falas, textos na tela, legendas, descrição, título, logo da polo e cenário. A Avelu nunca deve parecer a administradora; ela é a plataforma que reúne várias administradoras. Quando for preciso falar do que é vendido, usar "produtos" ou "planos das administradoras do nosso portfólio".

## Roteiro (rascunho, falas do Ricardo)

Cerca de 20 a 25 palavras por cena, para caber em 10 s.

| Cena | Fala |
|---|---|
| 1 | "Olá! Eu sou o Ricardo, assistente virtual da Avelu. Em pouco mais de um minuto, vou te mostrar como é ser associado." |
| 2 | "A Avelu não é uma administradora: somos uma plataforma com várias administradoras no nosso portfólio. Cada produto segue o contrato da administradora responsável." |
| 3 | "Como associado, você tem uma loja online com o seu nome, o seu link e o seu QR code, pronta para divulgar." |
| 4 | "Você recebe criativos prontos, já personalizados com a sua loja. É só baixar e publicar nas suas redes sociais." |
| 5 | "E no Avelu Academy você assiste a aulas e recebe dicas para apresentar os produtos com clareza e segurança." |
| 6 | "Você ainda acompanha o seu desempenho na plataforma, para ver o que funciona e ajustar o seu trabalho." |
| 7 | "Os resultados dependem do seu trabalho, e não há garantia de ganho. Quer conhecer? Fale com a equipe da Avelu. Eu te espero!" |
| 8 (reserva) | "Eu sou o Ricardo, assistente virtual da Avelu. Até já!" |

**A confirmar com a Avelu / jurídico antes de gerar vídeo:**
- **Posicionamento (definido pelo usuário em 11/12/2026):** a Avelu **não é a administradora**; é uma plataforma com várias administradoras no portfólio. O jurídico confirma a redação da cena 2 e como descrever a relação com as administradoras.
- Se as funções citadas (loja com link e QR code, criativos personalizados, Academy, desempenho) são o que a Avelu quer destacar. Vieram do README do projeto.
- Chamada final: "Fale com a equipe da Avelu" ou outro canal (site, WhatsApp, link)?
- Se há taxas ou valores a mostrar na tela (texto entra na montagem, nunca no Muse).

## Cenas e planos

| Cena | Local (som de fundo) | Plano | Ligação |
|---|---|---|---|
| 1 | Ângulo A: área aberta do escritório ("ambiente de escritório silencioso, ar-condicionado leve") | Médio, Ricardo em pé, aceno e sorriso | parte de `partida.png` |
| 2 | A, mesmo som | Médio, gesto de explicação | continuação da 1 |
| 3 | Ângulo B: mesa de trabalho com notebook de tela apagada, mesmo som | Médio, aponta para o notebook | **corte** |
| 4 | B | Médio, gesto leve | continuação da 3 |
| 5 | Ângulo C: parede com quadro branco **liso, sem escrita**, mesmo som | Médio, ao lado do quadro | **corte** |
| 6 | C | Médio | continuação da 5 |
| 7 | A | Médio, sorriso, aceno de despedida, rosto bem visível no último segundo | **corte** |
| 8 | A (reserva) | Médio | continuação da 7 |

Telas e quadro **sem texto** (o Muse não gera texto legível). Logo do peito do Ricardo é conferido em todo quadro.

## Assets do escritório (criar antes das cenas)

| # | Asset | Arquivo | Origem |
|---|---|---|---|
| A1 | Escritório amplo e vazio, ângulo A | `escritorio-a.png` | gerar no Muse |
| A2 | Mesmo escritório, ângulo B (mesa e notebook) | `escritorio-b.png` | gerar anexando A1 |
| A3 | Mesmo escritório, ângulo C (quadro branco liso) | `escritorio-c.png` | gerar anexando A1 |
| A0 | **Datasheet corrigido:** `frente.jpg` e `rosto-frontal.jpg` com o logo da polo só "avelu", sem a palavra "consórcios" | `frente-sem-texto.png`, `rosto-sem-texto.png` | pedir ao Muse que edite as imagens anexadas |
| A4 | Ricardo no ângulo A (primeiro quadro) | `partida.png` | anexa `frente-sem-texto.png`, `rosto-sem-texto.png`, `escritorio-a.png` |

Estilo do escritório: moderno e claro, madeira clara e branco, plantas, janela com luz natural de dia, sem logotipos nem textos legíveis nas paredes (o logo da Avelu, se necessário, entra na montagem).

## Pedidos ao Muse (estimativa)

- Imagens: 5 assets (A0 a A4) + 3 cortes (cenas 3, 5, 7) = **8** (A0 conta 2 edições se o Muse não fizer rosto e corpo juntos)
- Vídeos: 7 cenas = **7** (+ 1 se precisar da cena 8)
- Margem para refazer: **4**
- **Total estimado: 19 a 21 pedidos.**

## Montagem

- Aviso nos 3 primeiros segundos: **"Ricardo é um personagem virtual da Avelu, criado com IA"**.
- Conferir duração final ≥ 62 s antes de entregar. Se ficar abaixo, usar a cena 8.
- Sem música. Textos na tela (se houver) só pelo ffmpeg.
