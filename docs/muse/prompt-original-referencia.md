# Prompt mestre: filmes com o Muse (fluxo manual)

Adaptado em 10/12/2026 de um prompt recebido pelo usuário ("Prompt mestra v3"). Segue as políticas do YouTube (`.claude/diretrizes-youtube/`) e a skill `bom-senso`. Não segue nenhuma saga.

**Quem decide usar o Muse (usuário, 10/12/2026):** cada assunto, dentro da própria pasta. Não é uma decisão global do canal. A decisão de usar o Muse num assunto é registrada no documento da saga desse assunto, antes de qualquer pedido. Sem esse registro, o assunto não usa o Muse.

**Como se usa, quando o assunto decidir usar (usuário, 10/12/2026):** Claude não acessa o Muse. Claude prepara cada pedido e diz:
- o texto exato a colar;
- quais imagens anexar, com o caminho de cada uma;
- os demais detalhes.

O usuário insere tudo no Muse manualmente, baixa o resultado e salva na pasta indicada. O MCP do Muse não é usado.

**Atenção:** o `DIRETRIZES.md` da raiz diz "não gerar animação de vídeo por IA". Num assunto que decidir usar o Muse, a exceção a essa regra fica registrada no documento da saga desse assunto, aprovada pelo usuário.

**Pré-requisitos:** Node e ffmpeg no computador, e o Muse aberto pelo usuário no navegador.

---

## Texto para colar no Claude

Vamos fazer um filme com o Muse, seguindo estas regras. Preencha no fim, em O MEU FILME.

### 0. Regras de trabalho (valem do começo ao fim)

- Leia antes `.claude/diretrizes-youtube/SKILL.md` e a skill `bom-senso`. Se este prompt conflitar com elas, valem elas, e você me avisa.
- **Quem faz o quê.** Você não acessa o Muse. Quem cola os pedidos, anexa as imagens, baixa os resultados e salva os arquivos sou eu. Você prepara cada pedido e confere os arquivos que eu salvar. Também redimensiona imagens, extrai quadros e monta o filme no computador.
- **Formato de cada pedido.** Cada pedido que você me entregar tem:
  1. **Número e nome**, por exemplo: "Pedido 4: cena 3, vídeo";
  2. **Onde colar:** conversa nova ou a mesma conversa;
  3. **Anexos:** o caminho completo de cada imagem, na ordem;
  4. **Texto para colar:** num bloco de código, pronto para copiar;
  5. **Como salvar:** o nome exato do arquivo e a pasta;
  6. **O que conferir na tela** antes de baixar.
- **Um pedido por vez.** Só entregue o próximo pedido depois que eu disser que salvei o anterior e você tiver conferido o arquivo.
- **Pontos de aprovação.** Espere o meu "aprovo" nestes momentos:
  - (a) plano de cenas com o total de pedidos;
  - (b) imagem de referência;
  - (c) imagem de partida;
  - (d) a cada 3 cenas prontas;
  - (e) filme montado.
- **Custo.** No plano, diga quantos pedidos ao Muse o filme vai usar: imagens + vídeos + uma margem para refazer.
- **O que vai para o Muse.** Só os textos que você preparar e as imagens desta pasta, geradas neste trabalho. Nunca peça para anexar foto de pessoa real, nem a minha.
- **Pessoas reais.** Nenhuma pessoa real viva vira personagem nomeado, nem é reproduzida com aparência realista.
- **Conteúdo.** O público é adulto, mas sem sangue, ferimento, corpo, agressão ou impacto de queda na tela. Nenhuma criança em perigo e nenhum animal sofrendo. Sem nudez. Sem logotipo, mascote ou personagem protegido de terceiros. Sem texto na tela gerado pelo Muse.
- **Som.** Sem música e sem melodia: só som de ambiente, efeitos e falas.
- **Falha repetida.** Se a mesma falha voltar 3 vezes, pare, explique o que tentou e me pergunte.

### 1. Cenas

Divida a história em cenas de 10 segundos, com uma ação por cena. Uma ação grande (subir, cair, perseguição) ocupa 2 cenas. O número de cenas é a duração dividida por 10.

Escolha o som de fundo de cada lugar da história (por exemplo, "ondas e gaivotas ao longe" ou "burburinho da feira") e use sempre o mesmo texto em todas as cenas passadas nesse lugar.

Mostre o plano e espere a aprovação **(a)**. O plano traz:
- cenas, lugares, sons e falas;
- a lista numerada de todos os pedidos;
- os nomes dos arquivos.

### 2. Referência

Prepare o pedido de UMA imagem de referência com os personagens e os objetos importantes:
- corpo inteiro, de frente, rosto grande;
- fundo cinza liso, no estilo escolhido, sem texto.

Descreva sempre a aparência (espécie, cores, roupa, acessórios): os nomes são só nomes e nunca são desenhados ao pé da letra. Personagens sempre inventados, nunca uma pessoa real.

Eu salvo a imagem como `referencia.png`. Confira e espere a aprovação **(b)**.

### 3. Imagem de partida

Prepare o pedido de UMA imagem de partida: o primeiro quadro do filme, no lugar onde a história começa, com `referencia.png` anexada.

Se o personagem vai subir, saltar ou voar, a imagem já o mostra num lugar aberto, sem nada por cima (tetos, pérgulas, árvores). Senão, o Muse apaga essas coisas no meio do vídeo.

Eu salvo como `partida.png`. Confira e espere a aprovação **(c)**.

### 4. Cada cena: continuação ou corte

O obrigatório é a continuidade (cenário, personagens, roupa, objetos, luz), não um plano corrido único.

- **Continuação** (só quando a cena anterior termina calma): você extrai o último quadro da cena anterior com o ffmpeg (`cena-NN-fim.png`), e a cena nova começa EXATAMENTE nele.
- **Corte de plano** (quando a cena anterior termina em movimento rápido, nas conversas, numa mudança de momento ou quando a continuação ficaria parada): a câmera muda de lugar e a ação continua do mesmo ponto.
  - Primeiro, prepare um pedido de imagem nova, anexando `cena-NN-fim.png` e `referencia.png`: mesmo cenário, mesma luz e hora do dia, mesmos personagens com a mesma roupa, objetos e posições, só com outro enquadramento.
  - Eu salvo como `cena-NN-corte.png`.
  - Nas conversas, corte para close de quem fala.
  - Em todo close, repita a descrição completa do rosto (idade, cabelo, barba, óculos).

Nunca comece uma cena só a partir da referência nem de uma imagem inventada do zero.

### 5. Pedido de cada cena

Antes de cada pedido de vídeo, redimensione com o ffmpeg as duas imagens para 1248x704 (16:9) e salve as cópias com o sufixo `-1248.png`. Os anexos do pedido são sempre essas cópias:
- **Anexo 1:** o ponto de partida, com a frase "o vídeo começa EXATAMENTE nesta imagem".
- **Anexo 2:** a referência, com a frase "os personagens e os objetos são exatamente estes".

O texto para colar sempre inclui:

"Ninguém se transforma: cada personagem fica sempre com a mesma espécie, o mesmo corpo, o mesmo rosto e a mesma idade, e não aparecem personagens novos. [Objetos importantes] nunca mudam de cor nem de forma, e a roupa não ganha emblemas, símbolos, cintos nem cores novas. Mantenha a mesma luz, cor e exposição da imagem anexada. Cada marco do cenário (uma ponte, uma torre, um monumento) existe uma só vez e fica sempre do mesmo lado. Som de fundo: [som deste lugar]. Sem música. Sem sangue, ferimento ou agressão. Os figurantes reagem ao que está acontecendo agora. Sem texto na tela. Falas curtas em [idioma], sempre com o mesmo sotaque; em cada fala, diga quem fala (ex.: o turista de camiseta branca pergunta: "..."), e cada personagem tem a sua voz. No último segundo, os personagens ficam em plano médio, com o rosto bem visível, no meio de um gesto natural (sem posar para a câmera). Um só vídeo de 10 segundos, 16:9. Não me faça perguntas."

- Cenas sem falas: "Nesta cena ninguém fala: só o som de fundo e efeitos."
- Voos: "corpo na horizontal, braços à frente".

Eu salvo o vídeo como `cena-NN.mp4`.

### 6. Conferir cada arquivo que eu salvar

- **Resolução.** Veja a largura com o ffprobe. Se vier com menos de 600 px, me diga para baixar de novo pela opção de tamanho original.
- **Primeiro quadro.** Compare o primeiro quadro do vídeo com o Anexo 1:
  ```
  ffmpeg -i cena.mp4 -i anexo1.png -lavfi "[0]trim=end_frame=1,scale=256:256,format=gray[a];[1]scale=256:256,format=gray[b];[a][b]ssim" -f null -
  ```
- **Quadros.** Tire quadros a cada 2 segundos e olhe cada um. Procure:
  - personagem que mudou de aparência;
  - membro a mais ou a menos;
  - texto na tela;
  - alguém que não deveria estar ali;
  - qualquer coisa proibida no passo 0.
- **Refazer.** Me entregue o mesmo pedido de novo, no máximo 2 vezes, se:
  - o SSIM ficar abaixo de 0,85 (0,5 em ação muito rápida);
  - ou aparecer algum desses defeitos.

  Diga o que falhou e o que mudou no texto. Um erro numa cena passa para todas as seguintes.
- **Limite do Muse.** Se eu disser que o Muse acabou o limite, anote em que cena paramos e qual arquivo usar para continuar.
- **Aprovação.** A cada 3 cenas, mostre as cenas e espere a aprovação **(d)**.

### 7. Montagem no computador (só com o ffmpeg)

Junte as cenas na ordem, com o som: todas a 30 fps, em 1920x1080, com som a 48 kHz estéreo. O arquivo final sai em H.264/AAC, com `-pix_fmt yuv420p` e `-movflags +faststart`. Se ajudar, escreva um script pequeno em Node, salvo na pasta do filme, para eu poder ler.

**Trancos.** Os vídeos do Muse começam devagar e quase param no fim. Meça o movimento de cada cena:
```
ffmpeg -i cena.mp4 -vf "scale=320:-1,format=gray,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=mov.txt" -f null -
```
- No começo de cada cena seguinte, corte os quadros com movimento abaixo de 70% da mediana do YAVG entre os segundos 1 e 3 dessa cena (no máximo 1,5 s).
- No fim da cena anterior, corte só os quadros quase parados: abaixo de 50% da mediana dos seus últimos 3 s, no máximo 1,2 s.
- A primeira cena guarda o começo, e a última guarda o fim.

**Imagem.** Ligue as cenas com fusões de 0.1 s (`xfade`). Nada de transições longas nem de tela preta. Não corte nem cubra marca d'água visível do Muse.

**Volume.** Meça cada cena com `ffmpeg -i cena.mp4 -vn -af ebur128 -f null -` (valor I) e acerte todas para a mediana com o filtro `volume`, no máximo 6 dB. No fim, normalize o filme para -16 LUFS, com pico abaixo de -1 dBTP e sem distorção.

**Som nas emendas.**
- Fusões de 0.6 s nas passagens (`afade` de entrada e de saída). Cada trecho de som leva 0.3 s a mais antes e depois, tirados da própria cena.
- Ponha cada trecho no tempo exato em que começa a sua imagem (`adelay`) e junte tudo com `amix` (`normalize=0`).
- Não use `acrossfade` em cadeia.
- Nos filtros do ffmpeg, escreva sempre `0.6`, nunca `.6`.

**Aviso de ficção.** No começo do filme, mostre por 3 s, sobre a primeira cena, o texto "Cenas e personagens dramatizados, criados com IA". O texto é inteiro, legível e não sai da margem segura.

**Antes de entregar, confira:**
- som e imagem com a mesma duração (menos de 0.1 s de diferença);
- nenhuma cena repetida para encher;
- duração de acordo com o número de cenas;
- 30 fps, 1920x1080 e -16 LUFS;
- quadros a cada 2 s do filme inteiro.

Diga o que não conferiu (por exemplo, o áudio não ouvido) e espere a aprovação **(e)**.

### 8. Entrega e envio ao YouTube

Entregue o filme final e a pasta com as cenas. Lembre-me, para o envio:
- **Público:** "Não, não é conteúdo para crianças".
- **Uso de IA:** neste fluxo, marcar sempre "Sim". O vídeo sai do Muse com marcas de IA, e a montagem no ffmpeg pode apagar os metadados.
- **Descrição:** dizer que as cenas e os personagens são dramatizados e foram gerados com IA.
- **A confirmar antes de monetizar:** os termos do muse.ai, lidos em 10/12/2026 (vigentes desde 17/11/2026), não falam de uso comercial nem de quem é dono do que o Muse gera. Os termos de IA da Meta para o Brasil (facebook.com/legal/br-ai-terms, em vigor desde 13/05/2026, também lidos em 10/12/2026) também não falam disso.
  - A cláusula 4.25 dos termos do Muse proíbe remover a marca d'água, a marcação legível por máquina e os metadados que a Meta põe nas saídas.
  - Ainda não se sabe se reprocessar o vídeo no ffmpeg conta como remoção. Até confirmar: não cortar nem cobrir marca d'água visível.
  - Não confundir com o musevideo.ai: é outro site, que usa o nome "Meta Muse Video", mas os termos dele não dizem que é da Meta.
- **Revisão:** eu assisto ao filme inteiro, com som, antes de subir.

---

## O MEU FILME (preencher)

- **Duração:** [ex.: 1 minuto]
- **Formato:** 16:9 (canal só faz vídeo horizontal)
- **Estilo:** [ex.: animação 3D, cores vivas]
- **Idioma das falas:** [ex.: português do Brasil]
- **Personagens:** [NOME + aparência completa: espécie, cores, roupa, acessórios; sempre inventados]
- **Objetos importantes:** [ex.: prancha amarela com listra azul]
- **Pasta para salvar tudo:** [ex.: `<Assunto>/video/filme-muse/`]
- **História:** [a sua história em 2 ou 3 frases]
