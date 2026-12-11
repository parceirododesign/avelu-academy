# Prompt mestre: vídeos do Ricardo com o Muse (fluxo manual)

Adaptado em 11/12/2026 do "Prompt mestre: filmes com o Muse" (original guardado em `prompt-original-referencia.md`). Aqui o personagem é **o Ricardo**, avatar realista e representante da Avelu Consórcios (vendas e aulas do Academy). O original era para animação de canal; este é para vídeo realista institucional.

A Avelu **não monetiza canal no YouTube** (decisão de 11/12/2026): as regras de YPP são só referência; valem as de IA, identidade e conteúdo enganoso.

Segue as diretrizes em `.claude/` (monetização, IA e direitos, publicidade, comunidade). Se este prompt conflitar com elas, valem elas, e eu aviso.

## Como funciona (tudo manual)

- Claude **não acessa o Muse** e o MCP do Muse não é usado.
- Claude prepara cada pedido: texto exato a colar, imagens a anexar (com o caminho) e o nome do arquivo para salvar.
- O usuário cola no Muse, baixa o resultado e salva na pasta indicada.
- Claude confere o arquivo salvo (ffprobe, ffmpeg) e só então entrega o próximo pedido.

Pré-requisitos: Node e ffmpeg no computador onde a montagem for feita, e o Muse aberto pelo usuário no navegador.

## Ferramentas (decidido em 11/12/2026)

- **Imagens** (partida e cortes de ângulo): geradas no **Flow, com o Nano Banana**. Mesmos anexos, mesma descrição fixa do Ricardo e mesma conferência.
- **Vídeos** (animação das cenas): **Muse**, a partir da imagem aprovada.
- **Pendente:** guardar em `docs/muse/` a prova de que os termos do Flow permitem uso comercial (como foi feito para o Muse).

## 0. Regras de trabalho

- **Formato de cada pedido:** (1) número e nome, ex.: "Pedido 4: cena 3, vídeo"; (2) onde colar: conversa nova ou a mesma; (3) anexos, com caminho completo e ordem; (4) texto para colar, em bloco de código; (5) como salvar: nome exato e pasta; (6) o que conferir na tela antes de baixar.
- **Um pedido por vez.**
- **Pontos de aprovação** (esperar o "aprovo"): (a) roteiro + plano de cenas com total de pedidos; (b) imagem de partida; (c) a cada 3 cenas prontas; (d) vídeo montado; (e) revisão jurídica do roteiro.
- **Custo:** o plano diz quantos pedidos ao Muse serão usados: imagens + vídeos + margem para refazer.
- **O que vai para o Muse:** só texto preparado aqui e as imagens do datasheet do Ricardo (`public/ricardo/`) ou geradas neste trabalho. **Nunca foto de pessoa real**, nem do usuário.
- **Pessoas reais:** nenhuma pessoa real viva é reproduzida. O Ricardo é personagem **inventado**; se alguém notar semelhança forte com pessoa real, trocar o rosto e atualizar o datasheet.
- **Conteúdo:** público adulto; sem sangue, violência, nudez, criança em perigo; sem logotipo ou marca de terceiros (bancos, administradoras, concorrentes).
- **Texto na tela:** o Muse não gera texto. Textos (aviso, legendas, valores) entram **na montagem, com ffmpeg**.
- **Som:** sem música. Só som de ambiente, efeitos e a fala do Ricardo.
- **Falha repetida:** se a mesma falha voltar 3 vezes, parar, explicar o que foi tentado e perguntar.

### Regras específicas da Avelu (roteiro)

- **A Avelu não é a administradora de consórcios.** A palavra "consórcio" pode ser usada, mas nunca de modo que sugira que a Avelu administra grupos. A Avelu é uma **plataforma com várias administradoras no portfólio**, e o Ricardo deixa isso claro. Evitar "nosso consórcio", "nossos grupos", "a Avelu administra".
- Ricardo se apresenta como **assistente virtual / personagem da Avelu** (nas falas, só "da Avelu"), nunca como consultor humano real nem especialista financeiro.
- Nenhuma promessa de contemplação, prazo, valorização ou ganho. Contemplação depende de sorteio ou lance.
- Ao citar parcela ou crédito, citar também as taxas; números sempre como "simulação ilustrativa".
- Sem depoimento de "cliente" ou "contemplado" com o rosto do Ricardo ou de pessoa gerada.
- **Todo roteiro passa pelo jurídico/compliance da Avelu antes de gerar vídeo** (ponto de aprovação e).

## 1. Descrição fixa do Ricardo (colar em TODO pedido)

Mantém o rosto idêntico entre cenas. Não alterar.

```
Ricardo: homem adulto de cerca de 30 anos, pele clara de tom levemente quente, cabelo castanho-escuro curto com volume e textura no topo e laterais e nuca curtas e afiladas, olhos azul-acinzentados, sobrancelhas castanho-escuras bem marcadas, barba rala curta e bem aparada, sorriso discreto de canto de boca, porte atlético médio, postura ereta. Veste polo branca de piquê com o logotipo azul "avelu consórcios" pequeno bordado no peito esquerdo, calça jeans azul escura reta e tênis azul-acinzentado escuro de sola branca.
```

## 2. Referência e imagem de partida

- **Referência:** já existe, é o datasheet. Usar `public/ricardo/frente.jpg` (corpo inteiro) e `public/ricardo/rosto-frontal.jpg` (rosto). Não é preciso gerar outra.
- **Imagem de partida:** UMA imagem que é o primeiro quadro do vídeo, no cenário da história (ex.: escritório da Avelu, estúdio claro), com o Ricardo em plano médio, anexando as referências acima. Salvar como `partida.png`. Conferir e esperar aprovação **(b)**.
- Pedir cenário sem texto, sem logotipo de terceiros e com o logo do peito do Ricardo legível.

## 3. Cenas

- Cenas de **10 segundos**, uma ação por cena. Número de cenas = duração ÷ 10.
- Escolher um som de fundo por lugar (ex.: "ambiente de escritório silencioso") e repetir o mesmo texto em todas as cenas desse lugar.
- Plano aprovado em **(a)** traz: cenas, lugares, sons, falas, lista numerada de pedidos e nomes dos arquivos.
- **Continuação** (cena anterior termina calma): extrair o último quadro (`cena-NN-fim.png`) e a nova cena começa EXATAMENTE nele.
- **Corte de plano** (cena anterior termina em movimento, ou a continuação ficaria parada): pedir imagem nova (`cena-NN-corte.png`) anexando `cena-NN-fim.png` e a referência: mesmo cenário, luz, roupa e posição, só com outro enquadramento. Em todo close repetir a descrição fixa do Ricardo.
- Nunca começar uma cena só da referência ou de imagem inventada do zero.

### Pedido de cada cena

Antes, redimensionar com ffmpeg as duas imagens para 1248x704 (16:9), salvar como `-1248.png`:

```
ffmpeg -i entrada.png -vf "scale=1248:704:force_original_aspect_ratio=increase,crop=1248:704" saida-1248.png
```

Anexo 1: ponto de partida ("o vídeo começa EXATAMENTE nesta imagem"). Anexo 2: referência do Ricardo ("o personagem é exatamente este").

Texto base (preencher o que está entre colchetes):

```
Ricardo (descrição fixa acima) [ação desta cena]. Ninguém se transforma: Ricardo fica sempre com o mesmo rosto, o mesmo corpo, a mesma idade e a mesma roupa, e não aparecem personagens novos. O logotipo azul "avelu consórcios" no peito esquerdo da polo nunca muda de cor, forma ou posição. A roupa não ganha emblemas, cintos nem cores novas. Mantenha a mesma luz, cor e exposição da imagem anexada. Som de fundo: [som deste lugar]. Sem música. Sem texto na tela. Fala em português do Brasil, sempre com o mesmo sotaque neutro e a mesma voz masculina calma e confiante. Ricardo fala: "[fala curta]". Boca sincronizada com a fala, olhar para a câmera, gestos naturais e discretos. No último segundo, Ricardo fica em plano médio, com o rosto bem visível, no meio de um gesto natural. Um só vídeo de 10 segundos, 16:9. Não me faça perguntas.
```

- Cena sem fala: "Nesta cena ninguém fala: só o som de fundo e efeitos."
- Falas curtas (cabem em 10 s, cerca de 25 a 30 palavras).
- Salvar como `cena-NN.mp4`.

## 4. Conferir cada arquivo salvo

- **Resolução:** largura via ffprobe. Se menos de 600 px, baixar de novo pelo tamanho original.
- **Primeiro quadro x Anexo 1** (SSIM):
  ```
  ffmpeg -i cena.mp4 -i anexo1.png -lavfi "[0]trim=end_frame=1,scale=256:256,format=gray[a];[1]scale=256:256,format=gray[b];[a][b]ssim" -f null -
  ```
- **Quadros a cada 2 s**, olhando cada um. Procurar: rosto ou cabelo diferente do datasheet, **logo da polo deformado ou ilegível**, membro a mais ou a menos, texto na tela, pessoa nova, algo proibido no item 0.
- **Refazer** (no máximo 2 vezes) se SSIM < 0,85 (0,5 em ação rápida) ou houver algum defeito. Dizer o que falhou e o que mudou no texto. Um erro numa cena passa para todas as seguintes.
- **Logo do peito:** se o Muse deformar, preferir planos em que o peito não aparece ou, na montagem, não depender dele. Nunca publicar logo errado da marca.
- **Limite do Muse:** se acabar, anotar em que cena parou e qual arquivo usar para continuar.
- A cada 3 cenas, mostrar e esperar aprovação **(c)**.

## 5. Montagem (só ffmpeg)

Juntar as cenas na ordem: 30 fps, 1920x1080, áudio 48 kHz estéreo. Saída H.264/AAC, `-pix_fmt yuv420p`, `-movflags +faststart`. Um script Node pequeno na pasta do vídeo, legível.

- **Trancos:** os vídeos do Muse começam devagar e quase param no fim. Medir o movimento:
  ```
  ffmpeg -i cena.mp4 -vf "scale=320:-1,format=gray,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=mov.txt" -f null -
  ```
  Início da cena seguinte: cortar quadros com movimento < 70% da mediana (segundos 1 a 3), no máximo 1,5 s. Fim da cena anterior: cortar só quadros quase parados (< 50% da mediana dos últimos 3 s), no máximo 1,2 s. A primeira cena guarda o começo e a última o fim.
- **Imagem:** fusões de 0.1 s (`xfade`). Sem transições longas nem tela preta. **Não cortar nem cobrir a marca d'água visível do Muse.**
- **Volume:** medir cada cena (`ffmpeg -i cena.mp4 -vn -af ebur128 -f null -`), igualar à mediana (máx. 6 dB) e normalizar o filme a -16 LUFS, pico abaixo de -1 dBTP.
- **Som nas emendas:** fusões de 0.6 s com `afade`; cada trecho com 0.3 s a mais antes e depois; `adelay` no tempo exato; `amix` com `normalize=0`. Não usar `acrossfade` em cadeia. Nos filtros, escrever `0.6`, nunca `.6`.
- **Aviso de IA (obrigatório):** nos 3 primeiros segundos, sobre a primeira cena: **"Ricardo é um personagem virtual da Avelu, criado com IA"**. Texto inteiro, legível, dentro da margem segura. Fica também na descrição.
- **Antes de entregar, conferir:** som e imagem com a mesma duração (< 0.1 s de diferença); nenhuma cena repetida para encher; duração de acordo com as cenas; 30 fps, 1920x1080, -16 LUFS; quadros a cada 2 s do filme inteiro. Dizer o que não foi conferido (ex.: áudio não ouvido) e esperar aprovação **(d)**.

## 6. Entrega e publicação

- **Público:** "Não, não é conteúdo para crianças".
- **Uso de IA (YouTube):** sempre "Sim". O Ricardo é pessoa realista sintetizada, e a montagem pode apagar metadados.
- **Descrição:** dizer que o Ricardo é personagem virtual da Avelu, criado com IA, e que valores são simulação ilustrativa. Sem promessa de contemplação.
- **Música/imagens de terceiros:** só com licença comercial guardada.
- **Revisão:** o usuário assiste ao vídeo inteiro, com som, antes de subir. O jurídico aprova o roteiro **(e)**.
- **Uso comercial do Muse: confirmado pelo usuário em 11/12/2026** (pesquisa própria). Os termos públicos do muse.ai (vigentes desde 17/11/2026) e os da Meta para o Brasil não dizem isso de forma expressa, então **guardar a prova (print/link do termo ou resposta oficial) em `docs/muse/`** para a Avelu ter registro.
  - A cláusula 4.25 dos termos do Muse proíbe remover a marca d'água, a marcação legível por máquina e os metadados que a Meta põe nas saídas. Ainda não se sabe se reprocessar no ffmpeg conta como remoção; até confirmar, não cortar nem cobrir marca d'água visível.
  - Não confundir com musevideo.ai: é outro site.

---

## O MEU VÍDEO (preencher)

- **Objetivo:** [ex.: apresentar a Avelu / benefícios de ser associado / aula X do Academy]
- **Duração:** [ex.: 1 minuto = 6 cenas]
- **Formato:** 16:9
- **Estilo:** vídeo realista, luz suave, cenário [escritório / estúdio claro / outro]
- **Idioma das falas:** português do Brasil
- **Personagem:** Ricardo (descrição fixa, item 1)
- **Roteiro (falas):** [texto do que o Ricardo diz, já revisado]
- **Pasta para salvar tudo:** `docs/muse/videos/<nome-do-video>/` (ou outra pasta)
