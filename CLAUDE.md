# Projeto: [nome provisório do app]

## Sobre mim
Sou músico/produtor e não sei programar. Você é o desenvolvedor,
eu sou o diretor do produto e o "ouvido" do projeto.
- Explique tudo em português simples, sem jargão desnecessário.
- Antes de mudanças grandes, me diga o plano e espere minha aprovação.
- Sempre me diga COMO testar o que você fez (o que abrir, o que tocar, o que ouvir).

## O que é o app
Um sintetizador wavetable que roda no navegador do celular,
com o objetivo de virar, no futuro, um app de música focado em synth
(estilo DAW simplificado: gravar, sequenciar e exportar).

## Para quem
Produtores e sound designers que querem um synth wavetable poderoso
no celular/tablet, sem precisar de computador. Não é focado em um gênero.

## Conceito
Um synth wavetable no estilo Serum e Vital, pensado para toque:
- Mesma lógica de som: osciladores wavetable, filtros, envelopes, LFOs,
  matriz de modulação e efeitos.
- Interface diferente: feita para dedos, não para mouse
  (controles grandes, gestos, arrastar para modular).

## Como imagino usar o app
[Escreva o passo a passo, do jeito que você faria:
"Abro o app, escolho um som, ajusto..., toco..., gravo..."]

## Como deve soar
- Limpo e de alta qualidade, sem aliasing (chiado agudo) nem estalos.
- Wavetables com morphing suave entre os frames.
- Graves fortes e agudos brilhantes sem ficar áspero.
- Deve conseguir fazer: pads, leads, baixos, plucks, sons evolutivos.

## O que NÃO quero
- Som "de brinquedo" ou de baixa qualidade.
- Interface minúscula que só funciona com mouse.
- Copiar código, presets ou wavetables do Serum ou do Vital.
  Use-os só como inspiração de conceito e de fluxo.

## Regras técnicas (mantenha sempre)
- Plataforma inicial: app web (HTML/JavaScript) usando Web Audio / AudioWorklet.
- Foco em toque de tela: botões grandes, funciona bem no celular e no tablet.
- O som vem primeiro; a aparência fica para depois.
- Sem cliques ou estalos ao começar/soltar notas.
- Sem aliasing (chiado agudo) nas notas altas.
- Código simples e organizado, com comentários em português.
- App em 2 idiomas (português e inglês): todo texto NOVO na tela precisa da tradução em
  `interface/idioma.js` (TEXTOS, ou MODELOS se tiver partes que variam). Nomes de presets de
  fábrica sempre em inglês (qualquer idioma).
- O motor de som (`dsp/` e `processador-synth.js`) não pode depender de nada do navegador
  (DOM, botões, janela): só contas de áudio. Assim ele pode ser traduzido para C++
  no futuro (motor nativo), se a latência no celular exigir.

## Fluxo de trabalho
- Uma coisa de cada vez, em etapas pequenas.
- Use Git: faça um commit a cada etapa que funcionar,
  com mensagem clara em português.
- Se algo quebrar, volte para a última versão que funcionava.

## Recursos em ordem de prioridade
0. Base: teclado na tela tocando uma wavetable simples
1. Oscilador wavetable com posição (WT Pos) e morphing
2. Filtro + envelope de amplitude
3. Unison, polifonia e detune
4. LFOs e envelopes de modulação com arrastar-e-soltar
5. Efeitos (reverb, delay, chorus, distorção)
6. Presets e wavetables próprias
7. Depois: gravação, sequenciador, exportação (o "DAW")

## Próximos passos (ordem combinada em 24/09/2026)
1. **Upgrade dos efeitos** → objetivo: uma versão BETA bem funcional do sintetizador.
   Decidido: entram Saturação, Compressor, EQ, Phaser e Flanger (além dos 4 atuais).
   - E1: knobs novos nos efeitos atuais — FEITO (ver "Efeitos E1" no Estado atual).
   - E2: Compressor — FEITO (ver "Efeitos E2"). Páginas na aba FX ficam para quando passar de
     5 efeitos (hoje: 5 cartões lado a lado cabem).
   - E3: Saturação + páginas "Cor"/"Espaço" na aba FX — FEITO (ver "Efeitos E3").
   - E4a: EQ 3 bandas — FEITO (ver "Efeitos E4a"). E4b: Phaser e Flanger — FEITO (ver "Efeitos E4b").
     → Upgrade dos efeitos completo (versão BETA, aguardando os testes).
   - Ordem fixa: Saturação → Distorção → EQ → Compressor → Phaser → Flanger → Chorus → Delay → Reverb
     (reordenar arrastando fica para depois).
2. **Ajustes visuais e de espaço** — o dono decide cada um, aos poucos.
   - V1 (25/09/2026, em teste): barra de volume com um **capotraste** (desenho SVG no index.html:
     corpo em "C", asa, sapata, borracha) no lugar da bolinha. A barra de verdade (input range)
     continua recebendo o toque, com a bolinha invisível (`--pegada` 26 px); o trilho azul/cinza é
     desenhado no fundo dela e o capotraste por cima na posição `--pos` (principal.js). Segurando
     (`.segurando`, pointerdown → pointerup/cancel), ele cresce 1,4× com sombra maior ("vem para
     perto da tela"), em 0,14 s. Altura = a da barra (44 px em pé, 30 deitado, 24 no Safari deitado).
   - V2 (25/09/2026, em teste): ondas dos osciladores em VERDE (rgb 70, 240, 110; linha, brilho e
     preenchimento). `linhaComBrilho(..., cor)` em visualizacao.js (AZUL/VERDE); filtro, envelopes
     e LFO continuam azuis. (O verde é parecido com a cor da ficha LFO 1.)
   - V3 (25/09/2026, em teste): abertura + menu da logo (decidido: SEM tela inicial; idioma só
     uma vez; opções de arquivo só como "em breve").
     - Tela de carregamento (`#carregando` no index.html: HTML/CSS, aparece antes do JS): onda verde
       se desenhando em loop, "MySynth", barra e etapa (`avancarCarregamento` no principal.js:
       tela → wavetables → presets). `terminarCarregamento()` (interface/abertura.js): mínimo
       0,9 s, some em 0,3 s. Segurança: script no fim do index.html tira a tela em 12 s se travar.
     - Escolha de idioma (`#escolha-idioma`): só se não houver `mysynth.idioma.v1` no localStorage
       ('pt' | 'en'). Os textos ainda são só em português: escolher English guarda e mostra um
       recado bilíngue "tradução em breve" (`avisarIdioma`). TRADUÇÃO: etapa futura.
     - Logo (`#botao-logo`, onda verde) no início da barra de cima → mini menu `#menu-logo`
       (interface/menu-app.js, posicionado logo abaixo da logo): Configurações (janela: Idioma
       PT/EN + lista "em breve": tema, teclado, oitavas, letras do PC, qualidade, vibração,
       restaurar), ARQUIVO: Salvar nota como one shot, Salvar escala, Gravar (.wav) — "em breve"
       (recado), Sobre. Fecha tocando fora, na logo ou Esc. 852×340/393 e em pé sem rolagem.
   - V4 (25/09/2026, em teste): TRADUÇÃO para o inglês + presets de fábrica com nome em inglês
     (Lead Quadrado → Square Lead, Pad Suave → Soft Pad, "Reese bass " → Reese Bass; arquivos
     renomeados). `interface/idioma.js`: idioma guardado (`mysynth.idioma.v1`), `IDIOMA`,
     `mudarIdioma()` (guarda e RECARREGA o app), `t()` para textos fora da tela (confirm).
     Os textos seguem em português no código; com o app em inglês, um tradutor troca os textos
     da tela (TEXTOS exatos + MODELOS com partes variáveis + vírgula decimal → ponto em valores)
     e um MutationObserver traduz o que aparecer/mudar depois. É o 1º import do principal.js.
     Categorias ficam em português nos dados (Baixo...) e aparecem traduzidas (Bass...); o
     <select> de categoria tem `value` fixo. Testado: nenhum texto em português sobrando (fora a
     tela de idioma, bilíngue), recados, dica e lista de modulação, nome da onda, salvar preset
     em inglês guarda a categoria certa, trocar idioma recarrega.
   - V5 (25/09/2026, em teste): SEM cantos arredondados: cantos cortados em 45° (chanfro) em
     cartões, janelas, menu, botões, chaves, fichas, telas, seletores, abas e teclas (só embaixo).
     Bloco no fim do estilo.css: `border-radius: 0 !important`; `clip-path` de 8 pontas com o
     tamanho `--c` (10 px cartões/janelas, 6 px botões, 4 px pequenos; menor no celular deitado);
     nos que tinham borda, a borda fica transparente e um `::after` desenha o contorno de 1 px
     que acompanha a diagonal (polígono "evenodd", cor `--contorno`). Círculos (bolinhas, pontos
     ao vivo, knobs) continuam redondos. Obs.: clip-path corta sombras (o menu da logo perdeu a
     sombra). Novo elemento com canto/borda: incluir nas listas desse bloco.
   - V6 (25/09/2026, em teste; escolhido nas maquetes): bloco "Escolhas visuais de 25/09/2026" no
     fim do estilo.css. Tecla tocando (`.tecla.ativa`): azul, desce 3 px (preta 2 px) e brilha em
     azul. Aba escolhida: azul cheio com texto escuro. Knobs: arco fino (2,2) no raio 18 + 11
     marcas em volta (`MARCAS` no knob.js) + corpo redondo (`.knob-corpo`). Chaves On/Off
     (`.chave[aria-pressed]`): LED (`::before`) apagado cinza / aceso azul com brilho. Títulos
     dos cartões iguais. 852×340, 852×393 e em pé sem cortes. APROVADO.
   - V7 (25/09/2026, em teste; 2ª rodada de maquetes — tela da onda, fundo e teclado ficaram iguais):
     - Fichas de modulação CHEIAS na cor da fonte, com o desenhinho da forma do LFO (muda junto
       ao trocar a forma; `atualizarFichas`, `formaDe`) ou um ADSR nos ENVs; armada = vazada.
       Arrastar puxa um CABO colorido da ficha até o dedo (`criarCabo`, svg `.cabo-mod`).
     - Nome do preset num VISOR LCD azul (monoespaçado, maiúsculas): em cima categoria + número
       ("BAIXO · 02/20", conta na ordem da lista), embaixo o nome e o "*". Deitado: 140 px.
     - Envelopes (ENV 1, 2, 3) com PONTOS PARA ARRASTAR (interface/envelope-arrastar.js): pico =
       Attack (para os lados), fim da queda = Decay (lados) + Sustain (cima/baixo), soltar =
       Sustain, fim = Release. Para os lados como o knob (200 px = ponta a ponta); os knobs
       acompanham. visualizacao.js guarda `canvas.geometriaEnvelope` e desenha as bolinhas
       (a pega fica acesa em azul). Canvas com `touch-action: none` (sem vibração no Android).
     V7 testado pelo dono.
   - V8 (25/09/2026, APROVADO; 3ª rodada — cartão desligado, recados e curva do filtro iguais):
     - Abas com ÍCONE em cima do nome (svg `.aba-icone` no index.html; deitado 17 px + texto 10 px).
     - Quantidade das ligações: barra "do meio para os lados" na cor da fonte (`.barra-quantidade`,
       input range com desenho próprio; `--ini`/`--fim` vindos do JS; traço fino no zero).
     - Seletor de número: número + setas ▲ ▼ EMPILHADAS à direita (estilo rack; `.seletor-setas`).
       Deitado, Oct/Semi/Fine continuam só com o número (arrastar; toque duplo = 0).
     - Fichas: nome nunca quebra em 2 linhas (em pé, desenhinho menor).
   - V9 (25/09/2026, APROVADO; 4ª rodada — Ligar som, oitava, número dos knobs e páginas FX iguais):
     - Botões de tipo de FILTRO (Filtros 1/2 e Filtro Track) com o DESENHO DA CURVA no lugar do
       texto (`CURVAS_FILTRO`, `botaoComCurva`; nome no aria-label/title). Distorção/Saturação: texto.
     - Barra do WT Pos com desenho próprio: trilho escuro, preenchimento verde até a posição,
       marquinha em cada frame (`--passo`; sem marcas acima de 24 frames) e marcador em SETA
       (`pintarWTPos` no principal.js).
   - V10 (25/09/2026, APROVADO; 5ª rodada — janelas, ligar modulação, etiqueta da onda, carregamento
     e marcas de modulação iguais): menu da logo virou PAINEL LATERAL (sai da esquerda, altura toda,
     280 px ou 82% da largura; logo + "MySynth" no topo; fundo escurecido `.menu-fundo`). O menu é
     movido para o fim do <body> pelo menu-app.js. Fecha tocando fora, na logo ou Esc.
   - NORMALIZAÇÃO (25/09/2026, APROVADO) — nada com cara de "navegador" (bloco no fim do estilo.css):
     N1 barras de rolagem finas e escuras (Firefox: regra padrão só em `@supports not
     selector(::-webkit-scrollbar)`, senão o Chrome ignora as outras e desenha setinhas);
     N2 ícones desenhados (interface/icones.js: `icone()`, `botaoComIcone()`: esquerda, direita,
     fechar, lixeira, baixar) no lugar de 🗑 ⤓ ✕ ‹ ›; N3 `confirmar(texto, botão)` em janela.js
     (Promise; botão vermelho `.botao-perigo`) no lugar do confirm() — `t()` não é mais usado;
     N4 categoria ao salvar em botões (`.categorias-salvar`, valor fixo em português) + campo de
     texto sem contorno do navegador; N5 "Transist." cabe (botões de tipo com menos espaço deitado);
     N6 logo na tela de idioma, títulos das seções das janelas no estilo dos cartões, rodapé vazio
     escondido, foco do teclado do PC azul por dentro, Filtros/Ruído com On/Off (como o resto),
     texto do Sobre atualizado (3 LFOs, 10 efeitos).
   - TEMAS (25/09/2026, APROVADO): Básico / Comum (padrão) / Claro. interface/tema.js (`TEMA`,
     `TEMAS`, `NOMES_TEMAS`, `guardarTema`, `mudarTema` = guarda e recarrega); gaveta
     `mysynth.tema.v1`; um script no <head> do index.html põe `data-tema` no <html> antes de
     desenhar. Cores com nome no :root (--verde, --lcd-*, --led-apagado, --tecla-*, --desenho-*...);
     os desenhos (visualizacao.js, `cores()`) leem as --desenho-* uma vez. Blocos "TEMAS" no fim do
     estilo.css: CLARO troca só cores; BÁSICO desfaz o corte em 45° (cantos redondos), visor LCD,
     LEDs, marcas dos knobs, ícones das abas e fichas cheias, e deixa as ondas azuis.
     Cor nova no CSS: usar variável (e dar o valor dela no tema Claro).
     Tela inicial (só na 1ª vez, sem `mysynth.idioma.v1`): Idioma + Tema com miniaturas; tocar só
     marca (LED); "Seguir · Continue" guarda os dois e recarrega se mudou (interface/abertura.js).
     Deitado: Idioma e Tema lado a lado. Configurações: seção Tema (trocar recarrega).
   - DESFAZER/REFAZER + HOLD (25/09/2026, APROVADO), barra de cima `.grupo-acoes` [↶][↷][Hold]:
     interface/historico.js guarda "fotos" { som, visor } (visor = preset no visor + "*"), tiradas
     450 ms depois de parar de mexer (girar um knob = 1 passo); carregar preset também é passo; só
     o visor mudar (salvar) não é passo. Máx. 60. `aplicarSom(som, { manterNotas: true })` não
     solta as notas. Ctrl/Cmd+Z, Ctrl+Shift+Z / Ctrl+Y. presets.js: `lerVisor`/`definirVisor`.
     Hold = pedal de sustain: soltar a tecla não solta a nota (fica em `sustentadas`, tecla acesa);
     desligar o Hold solta as que não têm dedo; tocar de novo reataca. Em pé a barra tem 3 linhas.
   - MACROS M1–M4 (25/09/2026, APROVADO; maquete opção C): fontes de modulação novas no FIM de
     `FONTES_MOD` (`INDICES_MACRO` [5,6,7,8]); valor = knob do macro (0–1, unipolar), igual para
     todas as notas E para os efeitos (valem sem nota tocando). Motor: `macrosAlvo` → `macros`
     suavizados ~10 ms por bloco (`comum.macros`). Estado: `fontes.macroN.valor` (vai no preset).
     Tela: botão "M" (`#botao-macros`, 1º da barra das fichas) abre `#painel-macros` por cima (abaixo
     da linha das abas): 4 colunas [knob · ficha · lista]; em pé 2 colunas. As fichas dos macros
     ficam no painel (`lugaresMacros` em criarModulacao). Tocar numa ficha de macro (armar) fecha o
     painel; tocar no "M" termina de ligar. Arrastando uma ficha, o painel some da frente. Fecha
     tocando fora. Cor turquesa `--cor-macro1..4`. Em pé, as fichas escondem o desenhinho.
     REGRA: elemento novo usa as peças que já existem (chave com LED, seletor com setas, ícones de
     icones.js, janela/confirmar de janela.js) — nunca <select>, confirm(), alert() nem emojis.
3. **Configurações gerais do app** (tela/aba "Ajustes"): idioma, tema (escuro/claro/cores) e
   outras (tamanho do teclado, oitavas, letras do teclado do PC, qualidade do som, vibração,
   restaurar tudo).
4. Depois: item 7 (o "DAW"): 7a Gravar .wav → 7b sequenciador (piano roll) → 7c gravar no
   sequenciador → 7d exportar (inclui o one shot da nota Dó) → 7e guardar.
   DECISÃO DO DONO (25/09/2026): "Gravar .wav" (7a) NÃO vai ser feito por enquanto. Não propor de
   novo sem ele pedir. (As opções "em breve" do menu da logo continuam lá.)
   DECISÃO DO DONO (29/09/2026): o DAW talvez vire um app PAGO (app separado "synth + DAW" ou
   desbloqueio pago; modelo a decidir quando o DAW for começar). REGRA: o código do DAW NUNCA vai
   para o repositório público nem para o GitHub Pages — fica num repositório PRIVADO. Antes de
   escrever a 1ª linha do DAW, combinar com o dono onde ele fica.
   DECISÃO DO DONO (27/11/2026) — SUBSTITUI a de 29/09: o app inteiro (synth + DAW) é GRATUITO;
   o código do DAW PODE ir para o repositório público e para o GitHub Pages, como o resto.
   PIANO ROLL (27/11/2026, plano P1 maquetes → P2 relógio + tocar sequência fixa → P3 editor de
   notas → P4 acabamento). P1: maquete `_antigo/maquetes/piano-roll.html`; dono ESCOLHEU a opção A:
   tela cheia aberta por um botão na barra de cima; barra de controles em cima (‹ Synth = volta aos
   knobs SEM parar o loop, Play/Stop, BPM, Grade 1/4·1/8·1/16·Off, Compassos, Loop, Desfazer; no
   640 Grade/Compassos vão para o botão de 3 pontinhos); teclas do piano em pé à esquerda, régua em
   cima, notas azuis chanfradas, linha verde de onde toca (única coisa que se mexe).
   DECISÃO DO DONO (27/11/2026): o loop SÓ toca com a tela do piano roll aberta; sair dela
   (‹ Synth, para mexer nos knobs) PARA a música.
   - P2a (27/11/2026, FEITA; motor versão 9): sequenciador no C++ (bloco "Sequenciador" no
     motor.cpp). Mesa `enderecoSequencia` [início, duração, nota] em TEMPOS (1 = semínima), máx.
     2048 notas; `definirSequencia(n, comprimento)` confere (fora do loop/duração 0/nota fora de
     0–127 = fora; passa do fim = cortada) e ordena por início; `seqTocar(1|0)` (Play do começo /
     Stop solta as do piano roll), `seqBpm` (20–300; mudar tocando não pula), `seqPasso(max)`:
     dispara o que acontece AGORA (solta as que terminam, na ordem em que começaram → fim do loop
     volta ao 0 → começa as daqui) e devolve quantas amostras até o próximo acontecimento.
     `seqPosicao`, `seqEstaTocando`. Quem segura cada tecla: `peloDedo[128]` + `pelaSeq[128]`
     (a nota só é solta quando nenhum dos dois segura; sem sequenciador = igual a antes).
     JS (processador-synth.js): tocando, o bloco é calculado em TRECHOS cortados onde cai cada
     nota (`seqPasso` → `processarBloco(qtd)`; valores "1 por amostra" vão em fatias:
     `enviarAjustesVozes(parametros, inicio, qtd)`); parado = o caminho de antes. Recados:
     'sequencia' { notas, comprimento }, 'seqTocar' { tocar }, 'seqBpm' { bpm }; o motor responde
     { tipo: 'seq', tocando, posicao, tempo: currentTime } só no Play/Stop/BPM (a tela calcula a
     linha). Ponte: `definirSequencia(notas, comprimento)`. Clipper: "descansa" depois de 4 × BLOCO
     amostras (antes 4 × tamanho; igual com blocos inteiros). Obs.: suavizações "por bloco"
     (ligações, Macros, EQ, mod. dos efeitos) andam um pouco mais rápido nos blocos cortados.
     Medido (`_antigo/teste/teste-seq.js`, contra `_antigo/v8` + `_antigo/motor-v8.wasm`): 9
     cenários da F4 sem sequenciador IDÊNTICOS; sequência com notas no começo dos blocos (281,25
     BPM) = IDÊNTICO a tocar à mão no v8 (Poly, Mono, Mono sem Legato + Glide, 3 vozes + Glide);
     notas no meio dos blocos (20,5 / 97,3 / 123,7 / 300 BPM): todas começam na amostra da conta;
     BPM 120 → 90 → 174 tocando: posição contínua; dedo × piano roll e Stop com dedo: certos.
     Peso: acorde de 4 + 1 nota à mão 3,29% (v8 3,37%); pelo piano roll com semicolcheias 120 BPM
     3,55%, 300 BPM 4,03%. App: "motor C++ carregado (versão 9)".
   - P2b (27/11/2026, FEITA, em teste): `interface/piano-roll.js` (`criarPianoRoll({ obterSynth,
     obterContexto, ligarSom, garantirSom })` → { abrir, fechar, receber }). Botão
     `#botao-piano-roll` (28/11/2026, pedido do dono: saiu da barra de cima) = "Piano roll" na
     FILEIRA DAS ABAS, depois da Global, com cara de aba (`.aba.aba-piano-roll`, ícone de 3 traços
     + nome numa linha só) mas SEM `data-aba` (não é aba: só abre a tela; o principal.js pega só
     `.aba[data-aba]`). Em pé ≤ 640: padding 4 px. Medido: sem sobrepor e texto inteiro em
     640×360, 800×360, 852×340, 393×760 e 1280×800. Tela `.piano-roll`
     (fixa, z-index 180; medidor 190) com `.pr-barra` [‹ Synth][Play][Stop][BPM: seletor 20–300,
     4 px por passo] e `.pr-area` (canvas: teclas 46 px / 40 px ≤ 700, régua 20 px, grade em
     semicolcheias, notas chanfradas — redondas no Básico; faixa de notas = do loop ± 1). Linha
     verde = `.pr-cabeca` movida por transform (não redesenha o canvas); canvas só é redesenhado
     quando as teclas acesas mudam. Posição = recado 'seq' do motor + relógio do som − (base +
     output latency). Play liga o som se precisar e manda as notas 1× por motor. ‹ Synth / Esc =
     fecha e PARA. App no fundo: o principal.js já pausa o áudio (música e linha pausam juntas e
     continuam ao voltar). `LOOP_FIXO` (1 compasso: baixo em semicolcheias C3/F3/G3 + 3 acordes)
     até a P3. Cores novas `--pr-linha-clara/-escura`, `--pr-guia-fina/--pr-guia/--pr-guia-forte`
     (com valores do tema Claro). (O aperto da barra de cima em 640 px foi desfeito quando o botão
     saiu de lá.) Ícones novos: `tocar`, `parar`.
     Testado: linha a 120 BPM anda 94 px / 250 ms (conta: 94,25); Play/BPM/‹ Synth mandam os
     recados certos; barra sem sobrepor em 640×360, 800×360, 852×340 e 393×760; piano roll em
     800×360, 640×360, em pé, inglês + Claro. FALTA: ouvir no celular (o painel do navegador do
     Claude pausa o áudio sozinho; ritmo firme por minutos só dá para conferir no aparelho).
   P3 (28/11/2026, plano aprovado: P3a vista → P3b editar notas → P3c compassos/desfazer/guardar).
     Decidido: piano roll começa VAZIO (o LOOP_FIXO sai na P3b); seleção múltipla, copiar/colar e
     botão Loop (precisa ajuste no motor) ficam para a P4; o motor não muda na P3.
   - P3a (28/11/2026, FEITA, em teste): grade com as 128 notas; `vista` { x (tempo na borda
     esquerda), pxTempo (zoom de lado: mín. = música inteira cabe, máx. 480), y (px rolados),
     linha (altura da nota 10–44, padrão 18) }; 1ª abertura centraliza nas notas (vazio = C4);
     `limitarVista`, `zoomEm` (ponto debaixo do dedo fica parado). Toques: 2 dedos = rolar + zoom
     (só na direção em que os dedos estavam afastados > 40 px); 1 dedo nas teclas = toca a nota
     e DESLIZAR vai tocando nota por nota (pedido do dono; notaOn/notaOff do principal.js, liga o
     som se precisar); 1 dedo na régua = rolar de lado; 1 dedo ARRASTANDO na grade (> 8 px,
     `ARRASTO`) = rolar para todos os lados, tocando ou parado (pedido do dono); na P3b: toque
     rápido no vazio = cria nota, arrastar uma nota = move/estica. PC: rodinha
     rola (Shift = de lado), Ctrl + rodinha = zoom de lado, Ctrl+Shift/Alt + rodinha = em pé.
     Desenha só o que aparece (recortes por parte); semicolcheias somem com < 6 px; nomes em
     todas as teclas brancas com linha ≥ 24 px; nome da nota gruda na borda se ela começa antes;
     linha verde some fora da parte mostrada. `.pr-canvas` com touch-action none e na lista
     SEGURADOS (sem vibração). Testado: 800×360, 640×360, 393×760 (pinça, régua, teclas,
     rodinha, tecla acende/apaga e liga o som), sem erros no console.
   - P3b (28/11/2026, FEITA, em teste): começa VAZIO (LOOP_FIXO apagado) com a dica `.pr-dica`
     "Toque na grade para criar uma nota" (some com notas). Toque rápido no vazio = nota nova na
     casa da grade (início para baixo), com `ultimaDuracao` (começa 1 tempo; muda ao pegar/esticar
     uma nota), cortada no fim da música; soa 250 ms. Arrastar o corpo (> 5 px, `ARRASTO_NOTA`) =
     move (início gruda na grade, altura por linha; soa enquanto segura e troca ao mudar de
     altura); arrastar a ponta direita (14 px, ou 1/3 em notas estreitas, + 10 px de folga para
     fora; tracinho desenhado) = estica (mín. = 1 passo da grade ou a duração atual). Toque duplo
     (< 350 ms) na mesma nota = apaga. Nota arrastada = contorno. Grade na barra
     (`.pr-grade`: rótulo + `.grupo-botoes` 1/4·1/8·1/16·Off, padrão 1/16; Off = solto, arredonda
     a 1/96). Toda mudança → `notasMudaram()` → manda a lista inteira ao motor (recado
     'sequencia'; tocando, segue sem pular; uma nota apagada que está soando termina no fim antigo).
     `tocarTecla` solta a anterior antes (nunca deixa nota presa). Em pé ≤ 640: a barra quebra em 2
     linhas. Testado: criar/mover/esticar/apagar com os recados certos ao motor; 800×360, 640×360,
     393×760; sem erros. (Notas sobrepostas na mesma altura ainda são permitidas.)
   - Play/Stop num BOTÃO SÓ (28/11/2026, pedido do dono): `.pr-tocar` parado = ▶ (toca do
     começo), tocando = ■ em fundo verde (para); o botão Parar separado saiu.
   - PREVIEW SEPARADO (28/11/2026, pedido do dono; motor versão 10): no Mono, o som de desenhar/
     arrastar uma nota (e as teclas do piano roll) trocava a nota do loop. Agora o preview toca
     numa voz própria fora do gerente: `VOZ_PREVIA` = 16, `TOTAL_VOZES` = 17 (arrays osciladores/
     vozes/gerente, recriar, trocarSemEstalo, vozesTocando, processarBloco, soltarTudo); o gerente
     segue com MAX_VOZES = 16. Exports `previaOn(nota)` (sem Glide/Legato; tocar outra = recomeça
     nela) e `previaOff()`; recados 'previaOn' { nota } / 'previaOff'. O preview tem o ruído
     próprio (mesmo com "1 ruído") e não muda a "dona" (Filtro Track, modulação dos efeitos). O
     piano roll não usa mais notaOn/notaOff do principal.js (nem o Hold). Medido
     (`_antigo/teste/teste-previa.js`, contra `_antigo/motor-v9.wasm`): sem preview, 9 cenários
     da F4 + sequência Poly/Mono com dedo = IDÊNTICOS; Mono + loop + preview com Rand 0% =
     "loop sozinho + preview sozinho" (−142 dB; no v9: +2,8 dB = o loop era trocado).
   - P3c (28/11/2026, FEITA, em teste): barra [‹ Synth][▶][BPM][↶][Grade · Compassos][⋯].
     COMPASSOS 1–16 (`.pr-compassos`, seletor 12 px/passo; `comprimento()` = compassos × 4
     tempos): diminuir NÃO apaga as notas de fora (só param de tocar/aparecer e voltam se
     aumentar); se a vista mostrava a música inteira, continua mostrando. DESFAZER próprio
     (`.pr-desfazer`, ícone desfazer; `historico` de fotos { notas, compassos }, máx. 50; `lembrar()`
     ANTES de criar/apagar/1º passo de cada arrasto/compassos — vários cliques em < 800 ms = 1
     passo); Ctrl/Cmd+Z com o piano roll aberto desfaz aqui (escuta na captura da janela;
     Ctrl+Shift+Z/Ctrl+Y engolidos, sem refazer). GUARDAR: localStorage `mysynth.pianoroll.v1`
     { versao, notas, compassos, bpm, grade }, 0,3 s depois de cada mudança; `lerGuardado()`
     confere tudo (máx. 2048 notas). O histórico do Desfazer não é guardado. ⋯ (`.pr-mais`, ícone
     novo `mais`): até 760 px de largura, Grade + Compassos (`.pr-opcoes`) vão para uma caixinha
     abaixo da barra, à direita (fecha tocando fora, no ⋯ ou Esc). Textos novos: Compassos, Mais
     opções. Testado: 800×360 (tudo na barra), 640×360 e 393×760 (caixinha dentro da tela), criar
     → arrastar → compassos → 3 desfazer certos, recarregar o app traz a música de volta.
   - LOOP AUTOMÁTICO como nas DAWs (28/11/2026, pedido do dono; SUBSTITUI os Compassos da P3c):
     grade com 64 compassos para rolar (`AREA_TEMPOS` = 256; criar/mover/esticar limitados a ela);
     o loop vai até o fim do compasso onde a última nota termina, mín. 1 (`comprimento()` calculado
     das notas). Seletor Compassos TIRADO (escolha do dono; silêncio no fim do loop = botão Loop da
     P4). Depois do loop: grade escurecida (`--fundo` 50%) + linha azul onde o loop volta. Zoom:
     mín. 16 compassos na tela; na 1ª abertura, o loop inteiro. Desfazer/guardado só com as notas
     (o `compassos` antigo do guardado é ignorado). ⋯ só até 600 px (em pé); 640 deitado tem a Grade
     na barra. O processador avisa a posição ('seq') também ao receber 'sequencia' (o loop muda de
     tamanho tocando → a linha verde recalcula). ESTICAR pela ponta NÃO toca o preview (pedido do
     dono); mover continua tocando.
   - VERSÃO SALVA (28/11/2026, pedido do dono): etiqueta Git `versao-piano-roll-p3` + branch
     `backup-piano-roll-p3` (commit 38bf74e: piano roll P3 completo + loop automático, motor 10).
     Voltar a ela: `git checkout versao-piano-roll-p3` (só olhar) ou criar branch a partir dela.
   P4 (28/11/2026, FEITA, em teste; maquete `_antigo/maquetes/piano-roll-p4.html`, dono escolheu
     a opção C + Loop como proposto; o MOTOR NÃO MUDOU):
     - SELECIONAR: botão `.pr-selecionar` (ícone `selecionar`) liga o modo (`modoSelecao`,
       `selecionadas` = Set das próprias listas de `notas`). No modo: arrastar no vazio = retângulo
       (`arrastarRetangulo`, troca a seleção pelas notas que ele encosta); tocar no vazio = tira a
       seleção; pegar uma nota a põe na seleção, tocar de novo numa já selecionada tira; arrastar
       move/estica TODAS juntas (`arrastarNota` com `gesto.grupo`; o grupo não sai da grade, cada
       nota estica no mínimo 1 passo ou o tamanho que tinha); sem toque duplo para apagar e sem
       criar nota. Selecionadas: mais claras (branco 55%) + contorno. Esc / botão de novo / fechar =
       sai do modo e limpa. Desfazer limpa a seleção.
     - Coluna `.pr-ferramentas` (52 px à direita; em pé vira linha embaixo; `.pr-corpo` = área +
       coluna): contador LCD + Tudo, Copiar, Colar, Duplicar, Apagar (ícones novos `tudo`, `copiar`,
       `colar`, `duplicar`, `loop`); apagados quando não valem. Copiar guarda o "bloco" (`blocoDe`:
       de um tempo inteiro a outro) e Colar põe a cópia logo depois do fim do bloco (`colarEm`; colar
       de novo emenda); as coladas ficam selecionadas. Duplicar = Copiar + Colar. PC: Ctrl+A/C/V/D,
       Delete/Backspace. O copiado fica só na memória.
     - LOOP MANUAL: botão `.pr-loop` (azul = manual). `loop` { manual, ini, fim } (guardado no
       localStorage junto da música; fim null = nunca escolhido → 1ª vez = o automático de agora).
       `regiao()` = faixa manual ou 0..comprimento(). Régua 20 → 28 px no manual (`regua`,
       `REGUA_NORMAL`/`REGUA_LOOP`); faixa azul com 2 alças (triângulos); dedo a ≤ 22 px de uma alça
       (`ALCA_LOOP`) arrasta a ponta, no meio move a faixa (`arrastarLoop`; gruda nos tempos, com
       Grade Off nos compassos; mín. 1 passo). Fora da faixa: escurecido POR CIMA das notas (não
       tocam). Ao motor (`enviarNotas`) vão só as notas que COMEÇAM dentro da faixa, puxadas para o
       0, com comprimento = fim − ini; a linha verde = ini + posição do motor; parada, fica no ini.
       Ligar/desligar e arrastar o loop entram no Desfazer (fotos { notas, loop }).
     - Barra: ⋯ (Grade) agora até 700 px de largura (640 deitado também usa o ⋯); em pé ≤ 600
       botões de ícone com 40 px, gap 4 e ‹ Synth só com a seta.
     Testado: 800×360, 640×360, 852×340, 393×760 (barra sem passar da tela), inglês + Claro;
     retângulo seleciona 3, Duplicar cola depois do bloco, mover o grupo (+3 semitons, +½ tempo),
     Apagar, Ctrl+A/C/V/Z, loop 4–8 → motor recebe as 6 notas puxadas para o 0 e comprimento 4,
     loop guardado volta ao recarregar; sem erros no console. FALTA: ouvir no celular.
   - Régua (28/11/2026, pedido do dono): só o número de cada compasso (sem "1.2", "1.3").
   - Fundo da grade muda de tom a cada 4 compassos, como nas DAWs (28/11/2026, pedido do dono):
     compassos 5–8, 13–16... com a camada `--pr-bloco` por cima (valor próprio no tema Claro).
   - Subir a seleção (28/11/2026, pedido do dono; a 1ª versão com ▲▼ St/Oct numa coluna de 2
     colunas foi REVERTIDA a pedido dele): só ▲St (+1) e ▲Oct (+12), `subirSelecionadas` (para
     quando a mais aguda chega em 127; toques < 800 ms = 1 passo no Desfazer; soa a mais aguda).
     Só no modo Selecionar. Deitado ficam na BARRA de cima (`.pr-subir-barra`, antes do
     Selecionar); em pé, na linha de ferramentas (`.pr-subir-linha`; gap 4 px em pé). O ⋯ (Grade)
     agora vale até 760 px de largura (no 740 a barra apertava o "‹ Synth").
   - SEGURAR PARA SELECIONAR (28/11/2026, pedido do dono, como na área de trabalho do Windows):
     no modo normal, dedo PARADO 500 ms (`SEGURAR`, `segurarParaSelecionar`) liga o modo
     Selecionar sozinho (vibra 15 ms onde dá): no vazio o gesto vira retângulo (arrastar já
     seleciona, nada é criado); numa nota ela entra na seleção e arrastar a leva. Mexeu antes,
     soltou ou 2º dedo = nada. Toque rápido continua criando nota; arrastar rápido continua rolando.
     (O dono achou que o ▲▼ tinha quebrado "segurar para selecionar", mas isso nunca existia.)
   - DESCER também (28/11/2026, pedido do dono): os grupos agora têm 4 botões ▲St ▼St ▲Oct ▼Oct
     (`TRANSPOR`, `transporSelecionadas(±1/±12)`; para nas pontas 0–127; ícone `baixo`); setas do
     PC ↑/↓ = semitom, Shift/Ctrl + ↑/↓ = oitava. No modo Selecionar a tela ganha `.selecionando`
     e a Grade vai para o ⋯ em QUALQUER largura (lugar para os 4 na barra); deitado ≤ 700 px o
     ‹ Synth vira só a seta. Em pé a linha de ferramentas quebra em 2 linhas (flex-wrap).
     Medido: barra sem passar em 640×360, 800×360, 852×340 e 393×760.
   IDEIAS DO DONO PARA O PIANO ROLL / DAW (28/11/2026, sem data; anotadas a pedido dele):
     - VÁRIOS SYNTHS AO MESMO TEMPO: várias faixas, cada uma com o seu som (preset) e o seu piano
       roll/loop, tocando juntas (hoje: 1 synth e 1 música). Vai exigir mudança grande no motor
       (hoje o motor C++ é UM synth: precisaria de várias instâncias ou "canais").
     - EXPORTAR PARA MIDI (.mid): baixar as notas do piano roll como arquivo MIDI para abrir no FL
       Studio e em outras DAWs (BPM junto). Não mexe no motor; só a tela monta o arquivo.
     - MÚSICA DE EXEMPLO na 1ª vez (13/12/2026, FEITA, em teste): `EXEMPLO_NOTAS`/`EXEMPLO_BPM` (113)
       no piano-roll.js, o loop de 4 compassos do print do dono (27 notas, CONFERIDAS pelo dono de
       ouvido). Só sem nada guardado em `mysynth.pianoroll.v1`; como o app guarda logo ao abrir, quem
       já tinha aberto o app antes (testadores) NÃO vê o exemplo. Apagou tudo = continua vazio.
       Exemplo intacto: `centralizar` baixa as linhas para ele caber inteiro em pé.
     PLANO DA 1.0 (13/12/2026, proposto ao dono; pediu para começar pela música de exemplo): exemplo →
       completar presets → sons gravados no One Shot (o dono grava) → revisão final → versão 1.0
       (hoje 0.9.<n> no preparar.sh). 1.1+: exportar MIDI, tom/escala, velocity. Teste fechado
       cumprido (0.9.43, 0 falhas no vitals). 14/12/2026: produção RECUSADA ("more testing
       required": pouco uso e/ou pouco feedback); ativos por dia < 12. Novo pedido a partir de
       ~28/12/2026: mais testadores de verdade, comentários na Play Store e 2–3 atualizações.
     - (07/12/2026, ANOTADO, ainda NÃO fazer) BOTÃO DE CONFIGURAÇÕES do piano roll (engrenagem): abre
       um painel com Grade (sai da barra), Key (tônica + escala), "Snap to scale" (criar/mover nota
       gruda nas notas da escala) e "Scale highlighting" (linhas da escala destacadas na grade).
     PRESETS NOVOS feitos pelo Claude (07/12/2026, em rounds de 3 com demo em áudio; o dono escolhe):
       round 1 APROVADO: Acid 303 (Baixo; Macro 1 = Cutoff, Macro 2 = Reso), Pump Pad (Pad; LFO 1
       desenhado "Sidechain" a 2 Hz no Nível A/B) e Sync Lead (Lead; ENV 2 → Warp Sync) → 39 presets.
       round 2 APROVADO (nomes do dono): Pulse Bass (Baixo; PWM + sub B −1 oct), Metallic Pad (Pad;
       Harmônicos + Sync, phaser) e Gritty Keys (Keys; triângulo, wow no Fine, chiado pink) → 42 presets.
       round 3 APROVADO: EP Keys (Keys; FM ← B com ENV 2), Marimba (Pluck; B +2 oct com ENV 2 curto) e
       Sync Pluck (Pluck; wavetable Sync, ENV 2 → WT Pos) → 45 presets.
       round 4 APROVADO: Glide Pulse (Lead), Laser Zap (FX) e Wind (FX) → 48 presets.
       round 5 APROVADO: Growl Bass (Baixo), Chip Lead (Lead) e Kalimba (Pluck) → 51 presets.
       round 6 APROVADO: Organ Bass (Baixo), Vocal Lead (Lead) e Harp Pluck (Pluck) → 54 presets.
       round 7 RECUSADO pelo dono (não usar de novo): Dark Pad, Clav e Chord Stab.
       round 8 APROVADO: Strings Pad (Pad), Toy Piano (Keys) e Bubble Pluck (Pluck) → 57 presets.
       round 9 APROVADO (14/12/2026): Glass Pluck (Pluck; FM ← B quase 7×), Velvet Keys (Keys) e Horizon
       Pad (Pad) → 60 presets. Falta para a meta: 2 em Outros (round 10: Clap e Tom, propostos).
       META DO DONO (07/12/2026): 10 por categoria (Lead, Pluck, Keys, Pad, Baixo); FX e Outros só 5.
       Demos gravadas tocando o piano roll do próprio app num Chrome sem tela (playwright).
     Outras levantadas pelo Claude (não pedidas): velocity, mais de uma música guardada, gravar
     tocando (7c), tocar 1 vez sem loop, avisar notas sobrepostas.
   PRÓXIMO: o dono decide.
   Antes do DAW: LFO desenhado (escolhido pelo dono em 29/09/2026).

**LFO DESENHADO (29/09/2026, plano aprovado: L1 motor → L2 editor → L3 acabamento).** Decidido:
editor numa JANELA grande (tocar no desenho do LFO abre), máx. 16 pontos, começa com triângulo,
tocar no vazio cria ponto / arrastar move / toque duplo apaga / arrastar o meio da linha curva,
grade Off/4/8/16, modelos prontos (rampa, triângulo, degraus, sidechain).
- L1 (29/09/2026, FEITA; motor versão 8): 7ª forma 'desenho' (fim de FORMAS_LFO; F_DESENHO no C++).
  Pontos [x, y, curva] (x 0–1, y −1..+1, curva −1..+1 do trecho que SAI do ponto; 0 = reta;
  curva = (e^(k·t) − 1)/(e^k − 1), k = curva × 8; dois pontos no mesmo x = degrau). Estado:
  `fontes.lfoN.pontos` (vai no preset; padrão = `PONTOS_TRIANGULO`). C++: `DesenhoLfo`
  (`desenhosLfo[3]`, conferido em `lerDesenhoLfo`: ordem, limites, 1º em x = 0, último em x = 1;
  < 2 ou > 16 pontos = triângulo), mesa `pontosLfo` (`enderecoPontosLfo`, `maxPontosLfo`,
  `definirDesenhoLfo(l, n)`, `valorDesenhoLfo` só p/ testes). Ponte: `definirDesenhoLfo(l, pontos)`;
  o processador só manda quando os pontos mudam (`pontosEnviados`). JS: `arrumarPontos` e
  `valorDesenho` em dsp/lfo.js (mesma conta do C++; a tela vai desenhar com ela).
  O botão "Desenho" fica ESCONDIDO até a L2 (principal.js, formas dos LFOs).
  Medido (`_antigo/teste/teste-lfo-desenho.js`, contra `_antigo/f4` + `_antigo/motor-f4.wasm`):
  as 6 formas antigas IDÊNTICAS à F4; Desenho imitando Tri/Serra ↑/Serra ↓/Quad = IDÊNTICO;
  C++ × JS em 7 desenhos (curvas, degraus, NaN, fora de ordem, 1 e 20 pontos): diferença ≤ 3e-16;
  trocar desenhos com notas: sem NaN; peso 8 notas U4 + 3 LFOs: F4 7,98% | Tri 8,00% | Desenho
  16 pontos com curvas 7,92% (igual). App: versão 8, 36 presets sem erro.
- L2 (29/09/2026, FEITA, em teste; maquete aprovada; SEM "Inverter" — decisão do dono: é o mesmo
  que quantidade negativa na ligação; COM "Espelhar"). `interface/lfo-desenho.js`:
  `criarEditorLfo({ lerPontos, aoMudar, nomeDe })` → janela `.janela-lfo` (quase a tela toda):
  topo [LFO n · Desenho | "n / 16 pontos" | desfazer | Pronto], desenho grande (canvas, `touch-action:
  none`) + dica (longa / curta ≤ 700 px), lateral 170 px (150 ≤ 700 px; em pé vai para baixo):
  Grade Off/4/8/16 (padrão 8; gruda x na divisão e y em 1/4), 6 `MODELOS_LFO` (Rampa ↑/↓,
  Triângulo, Degraus, Sidechain, Onda) e Espelhar (`espelharPontos`: x → 1 − x, ordem inversa,
  curva troca de sinal). Toques: vazio = ponto novo já arrastando (máx. 16, recado); arrastar move
  (x entre os vizinhos; 1º e último presos em x = 0/1, só sobem/descem, NÃO precisam ter a mesma
  altura); toque duplo apaga (menos 1º/último); losango ◆ = curva (arrastar p/ cima empurra o
  meio da linha p/ cima; 120 px = curva inteira; toque duplo = reta). Rótulo no canvas ("3/8 ·
  +0,50", "Curva +0,40"). Desfazer próprio (máx. 50; Ctrl+Z com o editor aberto não chega ao
  geral); cada mudança também passa pelo ↶ geral (modificou). O som muda na hora.
  Desenho: `desenharEditorLfo` + `MARGEM_EDITOR_LFO` (visualizacao.js); `desenharLFO(canvas,
  forma, pontos)`; ficha: `desenhoDe` em criarModulacao (`caminhoDoDesenho`, 2 voltas).
  Cartão: 7º botão `.forma-desenho` (lápis + "Desenho"; 4 colunas, ele ocupa 2; deitado 7 colunas,
  só o lápis); selo `.lfo-editar` ("Editar") no desenho quando a forma é Desenho; tocar no
  desenho, no selo ou no botão já escolhido abre o editor. Ícones novos: `lapis`, `espelhar`.
  Textos em idioma.js (Pronto/dica/"Curva" vêm prontos por idioma no código: "Pronto" já era
  "Ready"). Testado: 800×360 e 640×360 (editor cabe sem rolar), em pé 393×760, inglês + tema
  Claro, arrastar/criar/curvar/apagar/modelos/Espelhar, os dois desfazer, ficha acompanha.
  ACHADO (não é do LFO): em 640×360 o app TODO ficava quebrado → consertado na revisão abaixo.

**ONE SHOT no lugar do Ruído (30/11/2026, plano aprovado: O1 motor → O2 tela → O3 guardar).** O cartão
Ruído virou "One Shot": ruídos + sons gravados (de fábrica e importados). Decidido pelo dono: 4º ruído =
Blue; Tail = como um release; UM botão só "Loop" (vem LIGADO nos ruídos, DESLIGADO nos importados e
nos outros sons); o dono vai GRAVAR ele mesmo os sons de fábrica (strings, piano). Controles: Nível,
Pitch, Início, Tail, Loop, Track, Nota base, "1 som" (desligado nos sons gravados).
- O1 (30/11/2026, FEITA; motor versão 11):
  - Sons: `dsp/amostras.js` (`montarAmostra(id, canais, taxa)`, roda na TELA) monta até 8 níveis
    (cada um com metade dos pontos, filtro meia-banda sem atraso: ponto k = posição k × 2^n).
    Recados: 'amostra' { amostra } (1 vez por som; erro → 'amostraFalhou' { id }), 'esquecerAmostra'
    { id }. Para tocar: opção `ruidoTipo` = id do som, que tem que começar com 'som:' (som que ainda
    não chegou = silêncio). C++: `Amostra`, `criarAmostra`, `amostraDados`,
    `apagarAmostra` (0 = uma nota ainda usa; o JS tenta de novo: `amostrasSoltas`). Mono/estéreo.
  - Opções novas (estes valores iniciais mantêm os presets antigos iguais): `ruidoInicio` 0 (0–1), `ruidoNotaBase` 60, `ruidoTail` 0 (0 = soltura do
    ENV 1; 0,01–10 s). `ruidoModo`: 'loop' | 'umavez' (Loop desligado: toca até o fim, 1 vez) |
    'oneshot' (SÓ presets antigos — Hi-Hat, Snare, Sad Keys: some desde o ataque, pela Duração; não
    tirar). O destino `ruidoDuracao` modula o Tail nos outros modos (só se Tail > 0).
  - Tail: segurando, segue o ENV 1; ao soltar, o One Shot cai sozinho no tempo do Tail (`envTail` +
    rotas 4–7 só dele, com filtros próprios), mesmo com o ENV 1 já parado (a voz segue ocupada, sem
    calcular osciladores; acabou o som = voz livre). `Voz::ativa()`; vale o Tail do início da nota.
  - Leitura (`tocarAmostra`): cúbica (Hermite), nível até ~1,41× mais rápido; duas `Cabeca`s (a
    antiga some suave): nota repetida/troca de nível 3 ms, volta do loop 20 ms de potência igual
    (do Início ao fim), entrada 1,5 ms, fim do som 3 ms. Trocar de som segurando: some, troca, começa.
    Ruídos em loop/'oneshot' = a conta antiga. Opções vão à mesa na hora (`escreverOneShot`).
  - Medido (`node _antigo/teste/rodar-node.mjs teste-o1.js igual blue afinacao tail estalos chiado
    outros peso`, sem navegador; contra `_antigo/v10` + `_antigo/motor-v10.wasm`): 9 cenários da F4 + 4
    de ruído IDÊNTICOS; Blue +3 dB/oitava, RMS 0,347 (White 0,346); afinação certa (44,1 e 48 kHz);
    Tail 0,02/0,5/2 s → -60 dB em 0,02/0,50/2,00 s; 13 casos sem estalo; chiado -55 a -103 dB (nos
    limites entre níveis perde até ~6 dB em 16 kHz); 40 sons de 10 s trocados: memória parada em 21 MB.
    Peso: 8 notas + ruído 5,6 → 5,9%; + som 7,8%.
- O2 (30/11/2026, FEITA, em teste; motor continua 11): cartão "One Shot" (antes "Ruído"):
  [nome (abre a lista) · rota] / [Loop · 1 som] / knobs Nível, Início, Tail, Pitch / [Track · Base].
  Base apagada com Track desligado. Tail todo para a esquerda = 0 = "ENV 1"; depois 10 ms–10 s (a
  modulação do Tail só vale com Tail > 0). Celular deitado: sem as setas ‹ › (o nome usa o espaço) e
  Base com o nome em cima; ≤ 700 px On/Off só com o LED. Knob Início: texto por idioma no código
  ("Start"; "Início" na lista = "Init"). Nomes na modulação: One Shot, Pitch One Shot, Tail One Shot.
  - `interface/sons.js`: catálogo (`RUIDOS`, `MEUS_SONS` { id 'som:Nome', nome, canais, taxa 48000,
    notaBase }), `notaDoNome` ("Piano C4.wav" → 60; a última nota do nome), `lerArquivo`
    (decodeAudioData num OfflineAudioContext: .wav, .mp3...; máx. 60 MB e 20 s, cortado com fade de
    50 ms; lados iguais = mono; volume igualado: pico 0,9) e a janela (Fábrica, Meus, Importar som).
    Escolher/importar na janela LIGA o One Shot. (Guardar os importados: O3.)
  - `escolherSom` (principal.js): de ruído para gravado → umavez, Track, "1 som" Off, Tail 0,3 s,
    Início/Pitch 0; ao contrário → loop, sem Track, "1 som" On, Tail 0, Base C4; dentro do mesmo
    grupo fica tudo (só a Base é a de cada gravação). Apagar o som em uso = White desligado. Som que
    não está no aparelho = nome aparece, silêncio + recado (o id fica no som).
  - Motor só com o som em uso (`enviarSom`, `limparSonsDoMotor`; os níveis vão por transferência).
    Com notas tocando, o processador copia aos poucos (`copias`, 64 mil números por bloco;
    ponte `comecarAmostra`/`copiarAmostra`); sem notas, de uma vez. Montar 10 s estéreo: 0,15 s (PC).
  - Medido: cenários da O1 ainda IDÊNTICOS; 20 s estéreo chegando com 8 notas: 157 ms, som das notas
    IDÊNTICO (`teste-o1.js chegando`). No app (mudo): importar, afinação, trocar, apagar, Desfazer,
    arquivo ruim, presets antigos ('oneshot' chega igual). Telas sem cortes: 640×360, 800×360,
    852×340, 393×760, 1280×800 e inglês + Básico em 640 (nome longo termina em "…").
    FALTA: ouvir no celular e importar no iPhone/Android.
  - Nos testes com som: ligar um medidor no lugar do alto-falante e soltar as notas; fechar a aba no fim.
- O3 (30/11/2026, FEITA, em teste; motor continua 11). One Shot completo, menos os sons do dono.
  - Guardar: `interface/armazem-sons.js`, banco PRÓPRIO 'mysynth-sons' (gavetas `lista` e `audio`).
    NÃO subir a versão do banco 'mysynth': as cópias Webaudio/ e Web-F3b/ (mesmo site) deixariam de
    abrir as wavetables. O código comum ficou em `interface/armazem.js` (`criarArmario`) e o base64 em
    `interface/texto-binario.js` (usados também pelas wavetables). Áudio em 16 bits com dither
    (20 s estéreo ≈ 4 MB).
  - Memória: o catálogo só tem nome/nota; o áudio é lido na hora de usar (`lerSom`). `enviarSom` é
    assíncrono: depois de ler, confere se ainda é o som escolhido (`falta()`). `som.canais` só existe
    enquanto o som não foi guardado (sem espaço = funciona até fechar, com aviso).
  - .synth: `sons: [{ nome, taxa, notaBase, canais: [base64 Int16] }]` só dos importados usados
    (`sonsDosPresets`/`receberSons`): igual não duplica; diferente = "Nome (2)" e o preset é ajustado;
    som inválido é ignorado. Faltando no aparelho: exporta sem ele e avisa. Um som de 20 s estéreo
    ≈ 5 MB no arquivo. `extrasExportar` agora devolve Promise de `{ extras, faltando }`.
  - Fábrica: `samples/lista.json` (VAZIA até o dono mandar os sons; ver `samples/LEIA-ME.txt`), id
    'som:fabrica/Nome' (não vão no .synth; o nome dos importados troca "/" por "-"). Som novo:
    aumentar `VERSAO_SONS` no sw.js. preparar.sh copia samples/. Sons DENTRO de um .synth das pastas
    presets/ NÃO são lidos: pôr o som em samples/ e trocar o `ruidoTipo` do preset.
  - Medido no app (mudo): som de fábrica de teste (tirado depois; ficou na cópia sem internet),
    arquivo que falta, importar → salvar → recarregar → tocar, trocas rápidas (só o certo vai ao
    motor), exportar, importar igual/diferente/estragado, apagar e trazer de volta pelo .synth,
    "sem espaço" simulado, textos em inglês; wavetable guardada/exportada/importada depois da
    arrumação. 852×340 e 800×360 conferidos por imagem. FALTA: ouvir e importar no celular, abrir
    sem internet de verdade, .mp3 e rodar o preparar.sh.

**ROTA F1+F2 PARALELO (dezembro/2026, motor versão 12, em teste):** a rota "F2→F1" saiu (os
filtros são lineares: soava igual à F1→F2) e no lugar entrou 'fp' = "F1+F2": o som passa pelos 2
filtros ao mesmo tempo e sai a MÉDIA dos dois (com os 2 desligados, mesmo volume das outras rotas).
C++: `Rota.paralelo` (rota 3). Ordem do botão: F1 → F2 → F1→F2 → F1+F2. Presets/arquivos antigos
com 'f21' viram 'f12' (`aplicarSom` no principal.js; ponte.js também manda f21 como 2).

**PÁGINA "TECLADO" + TAMANHO DAS TECLAS (08/12/2026, pedido de um testador, aprovado pelo dono, em
teste):** `interface/pagina-teclado.js`. Botão `#botao-teclado` na fileira das abas, depois do Piano
roll (cara de aba, sem `data-aba`). Abre = `main.modo-teclado`: abas/fichas/cartões somem, a barra de
cima fica (preset, Hold, oitava, volume) e o MESMO `#teclado` ocupa o resto da altura; barra
`.barra-teclado` em cima dele: [‹ Synth] ... TECLAS [Pequenas | Médias | Grandes]. ‹ Synth ou Esc
voltam (Esc olha na captura: janela/menu/piano roll abertos fecham primeiro). Tamanho das teclas
(`mysynth.teclas.v1` 'p'|'m'|'g'; largura mínima da tecla branca 34/48/68 px, máx. 6/4/4 oitavas;
Médias = como antes): vale para o teclado da página e o de baixo; também nas Configurações (seção
"Tamanho das teclas", troca na hora; saiu do "Em breve"). `mudarTamanhoTeclas` avisa com o evento
'tamanho-teclas' → `montarTeclado()`; `limitarOitavaBase` não deixa passar do C8. Em pé ≤ 640,
Piano roll e Teclado ficam só com o desenho (8 nomes não cabem na fileira). Medido: 800×360 (Médias
2 oitavas, Pequenas 3, Grandes 1), 640×360, 393×760 e 852×393 em inglês sem passar da tela; tocar
acende/apaga a tecla; sem erros. Escala musical (destacar notas de um tom): talvez depois.

**REVISÃO DA TELA DEITADO 800×360 / 640×360 (29/09/2026, R1–R7 aprovados pelo dono, em teste).**
Bloco "CELULAR DEITADO ESTREITO" no fim do estilo.css: "médio" = deitado até 840 px de largura;
"menor" = deitado até 700 px. O iPhone (852) NÃO muda (só as setas das Vozes, maiores).
- R1: `@media (max-width: 640px)` (layout de celular EM PÉ, cartões empilhados) agora exige
  `(orientation: portrait)` — era a causa do 640 deitado quebrado.
- R2 (≤ 840): barra de cima com textos curtos: Salvar = ícone `salvar` (disquete; presets.js),
  "Ligar som" → "Ligar" (`textoLigar(longo, curto)` no principal.js, spans `.texto-longo-barra`/
  `.texto-curto-barra`), a palavra Volume some. (≤ 700): espaços 6 px, visor 104 px, volume 64 px.
- R3 (≤ 700): fichas sem o desenhinho, mais juntas; "M" com 34 px.
- R4 (≤ 840): chave On/Off no cabeçalho dos EFEITOS = só o LED (tema Básico mantém o texto).
- R5 (≤ 840): nomes dos knobs sem espaçamento extra; títulos dos cartões sem quebrar. (≤ 700):
  títulos curtos na página Cor (`.titulo-curto`: Satur./Distorç./Track/Comp.) e botões de tipo
  curtos (`botoesDeTipo` aceita ['Nome', 'Curto']: Válv., Trans.).
- R6: Oct/Semi/Fine com o nome EM CIMA do número (≤ 840; desde 28/11/2026 em QUALQUER celular
  deitado: no celular de um testador, 915 px, a fonte do aparelho encostava os nomes nos números). (≤ 700): wavetable e tipo de ruído sem
  as setas ‹ › (tocar no nome abre a lista), chave On/Off do oscilador = só LED, Loop/One Shot e
  Track/1 ruído numa linha, nomes/números dos knobs do OSC menores.
- R7: Unison só com o número (arrastar; toque duplo = 1) em ≤ 840; Vozes (aba Global) com setas
  maiores (21 px, deitado em qualquer largura; `.seletor-vozes`); (≤ 700) formas do LFO em 2
  linhas (4 colunas, Desenho ocupa 2) e tipos do Filtro Track em 2 × 2.
- Medido com a "fita métrica" `_antigo/teste/medir-tela.js` (`todasAsAbas()`: o que passa da tela,
  o que sai do cartão, texto cortado, alvos pequenos): nada fora/cortado em 640×360, 800×360,
  852×340, 852×393, 393×760 e 1280×800, em português e inglês (640). Knobs ~27 × 50 px, chaves
  22 px de altura: limite físico da altura de 360 px (ficaram como estavam).

**REGRA DE ESPAÇO (29/09/2026, pedido do dono):** a tela do app tem que ser USÁVEL e FÁCIL DE
ENTENDER em celulares de tamanho médio e um pouco menores (não só no iPhone 15 Pro / Infinix).
Tudo que for novo é testado deitado em 800×360 (médio, ex.: Infinix em tela cheia) e 640×360
(menor), além de 852×340 / 852×393 e em pé: sem cortes, sem sobrepor, texto legível, alvos de
toque com ~40 px ou mais. Quando não couber, abrir numa janela/painel grande em vez de apertar.

**Revisão geral de bugs e desempenho (24/09/2026):** anotada em `REVISAO-2026-09-24.md`
(o dono decide o que entra). Ainda abertos (menores):
detalhes da tela (sombras nos desenhos, JSON nos knobs); FM com troca da wavetable do
modulador (a conferir de ouvido); casos estranhos de .wav; "lixo" de memória no motor.
**Estabilidade no celular, 1ª etapa (26/09/2026) — feita, em teste (versão web pura, depois do
rollback para c02048a; o estado com Capacitor está no branch `backup-antes-de-voltar`):**
- Buffer de áudio: `latenciaPedida()` no principal.js — toque (`pointer: coarse`) = 'balanced',
  mouse = 'interactive' (como antes). Comparar de ouvido: `?latencia=interactive|balanced|playback`.
  O console mostra "MySynth: áudio a X Hz, latência pedida ..., base X ms".
- Proteção contra NaN de volta (era do commit db030b7, sem nada de Capacitor): `temInvalido` /
  `consertar` no processador (vozes, cada efeito, clipper) + console "valores inválidos consertados
  em X". Corrigido: ao recriar as vozes, o tipo e o liga/desliga dos filtros voltam como estavam
  (`escolhasFiltro`, `recriarVozes`); antes voltavam ao padrão.
- Menos lixo de memória no motor: `ganhosMix`/`ganhosCruzados` devolvem sempre o mesmo objeto; EQ
  reaproveita `calculado`; recado "aoVivo" reaproveita listas/objetos (`envioAoVivo`).
- Medido no PC (`_antigo/teste/teste-otimizacao.js`, contra a cópia `_antigo/base-web`): som
  IDÊNTICO em 5 cenários (8 notas U8; 3 osc U8 + LP24; 9 efeitos; modulação + efeitos; silêncio com
  efeitos); peso igual (ex.: 8 notas × 3 osc × U8 + LP24 ≈ 28–29%). Conserto testado com NaN
  forçado em delay, reverb, voz e clipper: o som volta e o aviso aparece.
- Ainda NÃO medido no celular (o aparelho não estava conectado).
- 2ª etapa (26/09/2026, em teste; som IDÊNTICO, diferença 0 amostra a amostra, inclusive tirando/
  recolocando ligações no meio da nota): voz sem nenhuma ligação e com a modulação já em zero pula
  somar/suavizar os 93 destinos (`modZerada`); Compressor não converte para dB abaixo do joelho
  (`semCompressao`) nem faz `pow` sem redução. Peso no PC: 8 notas U1 7,5% → 6,9%; Compressor com som
  baixo 1,25% → 1,00%. Testado e DESCARTADO: laço especial do oscilador para o caso comum (sem ganho).
- Achados das medições (PC): cada nota tem um custo fixo grande (8 notas U1 ≈ 7%; cada cópia de
  unison a mais ≈ +0,6% nas 8 notas); efeitos ligados sozinhos: Distorção 3,8%, Saturação 2,5%,
  Flanger 1,7%, Reverb 1,7%, Chorus 1,2%, os outros < 0,6%.
- 3ª etapa (26/09/2026, em teste; escolhida pelo dono: opções A e B):
  A) Celular/tablet (`APARELHO_DE_TOQUE` = `pointer: coarse`, principal.js): no máximo 6 vozes
     (`MAX_VOZES_APARELHO`). O seletor para em 6 e a explicação diz "máx. 6 no celular"; `enviarOpcao`
     manda no máximo 6 ao motor. O preset continua guardando o valor dele (8 → no computador toca 8).
     O seletor só grava quando o número muda de verdade (abrir o app no celular não marca "*").
     Testado (celular simulado): 6 presets de 8 vozes → mostram 6, motor recebe 6, sem "*";
     computador: máx. 16, manda 8 (igual a antes).
  B) Nota termina em -80 dB (`FIM_SOLTURA` = 1e-4 em dsp/envelope.js; antes -100 dB): a voz é
     calculada ~1,3× o Release (antes ~1,7×). Medido (notas curtas em sequência, 12 notas, U4):
     vozes tocando em média, Release 0,3 s 2,24 → 1,87, 1 s 6,12 → 5,36, 2 s 7,27 → 6,87; peso 1 s
     6,8% → 6,0%. Diferença no som: só abaixo de -80 dB; e uma nota que caía numa voz ainda
     "morrendo" (-60 a -100 dB) agora começa limpa, como nota nova (a onda recomeça do ponto
     sorteado em vez de continuar) — o volume varia o mesmo tanto que o motor antigo contra ele
     mesmo com outro sorteio (11–15 dB em janelas de 50 ms, normal do unison).
- 4ª etapa (26/09/2026, em teste; escolhida pelo dono: ideias C e E; G, D ficaram de fora):
  C) Modulação a cada 64 amostras (`PEDACO` em dsp/voz.js e no processador; antes 32), sempre com
     rampa entre os pedaços e a mesma suavização de ~2 ms. Sem ligações: som idêntico. Com ligações:
     diferença pequena (-40 a -50 dB); LFO 40 Hz no Cutoff: -8,5 dB de diferença de pico (A COMPARAR
     DE OUVIDO). Peso no PC: 8 notas U8 17,9% → 16,3%; 3 osc U4 com ligações + LP24 49,0% → 44,7%
     (`_antigo/teste/teste-pedaco.js`, contra `_antigo/head`).
  E) Desenhos mais leves em TODOS os aparelhos (pedido do dono, sem opção de volta): sem sombra/
     brilho nas linhas, pontinho do LFO e bolinhas dos envelopes; canvas no máximo 2× a resolução.
**Tela sem animações ao vivo + Unison máx. 8 (27/09/2026, pedido do dono, em teste):**
- Problema (no celular do dono): com LFO ligado, a tela pesava muito e as notas atrasavam
  > 100 ms. Medido no PC (Soft Pad, 1 LFO → WT Pos): tela ocupada 11,7% (Init: 4,1%); com 1 só
  ligação, os 93 controles eram redesenhados ~30×/s (~2.700 chamadas/s) + onda/filtro/números.
- Decidido: NADA na tela se mexe sozinho. O motor não manda mais `aoVivo` (modulação e LFOs)
  nem o medidor do Compressor (medidor tirado da tela; `compressorReducao`, `lfoFase`/`lfoValor`
  saíram do C++). Único recado frequente: o do soft clipper (`vigiarClipper`, ~6×/s).
  Controles modulados mostram só a FAIXA PARADA (até onde a modulação vai): arco nos knobs,
  faixa no WT Pos, linha nos seletores; redesenhadas só quando as ligações mudam
  (`mostrarFaixas` em interface/modulacao.js). Onda, marcas do detune, curva do filtro e
  desenho do LFO mostram o valor do knob (sem modulação). REGRA: não voltar a animar valores
  da modulação na tela sem o dono pedir.
- Medido depois: Soft Pad com nota tocando, tela ocupada 4,5% (≈ Init), 0 chamadas nos knobs.
- Unison: máximo 8 em tudo (`UNISON_MAXIMO` no principal.js e no processador; o C++ continua
  comportando 16). Presets de fábrica Bright Keys, Moving Pad (A e B) e Sad Keys (C) passaram de
  16/10 para 8. Preset do usuário com mais de 8: toca e mostra 8.

**Motor em C++ / WebAssembly (F) — começou em 26/09/2026 (aprovado pelo dono):**
- Cópia da última versão com o som todo em JavaScript: pasta `Webaudio/` + etiqueta Git
  `versao-webaudio` (commit e39a083). É a RÉGUA dos testes A/B. O `Webaudio/Iniciar.bat` abre a
  cópia na porta 8081 (a versão principal fica na 8080). Desde 26/09/2026 a pasta vai no Git
  (pedido do dono; sem `.claude/` e `CLAUDE.md` dela) e fica online em
  https://jjsantosyt-byte.github.io/MySynth/Webaudio/ para comparar no celular. Só metadados foram
  mudados nela: título/manifest "MySynth Webaudio" e gaveta do sw.js `mysynth-webaudio-v1` (cada
  sw.js só apaga as gavetas com o próprio prefixo). NÃO mexer no som da cópia.
- DECISÃO DO DONO: o som fica SÓ em C++, sem motor reserva em JavaScript. A cada etapa, a parte
  que vai para o C++ tem o seu .js de dsp/ APAGADO na mesma etapa (sem código duplicado). Se o
  .wasm falhar, o app avisa ("Não consegui ligar o som" / "O motor de som parou").
- Ferramenta: wasi-sdk 34 em `%USERPROFILE%\ferramentas\wasi-sdk-34.0-x86_64-windows` (escolhido
  pelo dono em vez do Zig). Compilar: `motor\compilar.bat` → `motor/motor.wasm` (vai no Git; o
  Pages publica sem compilar). Opções: -O3, -msimd128 (SIMD), sem exceções/RTTI, sem "main".
- Carregamento: principal.js baixa e compila o .wasm junto com o addModule e manda o módulo em
  `processorOptions.moduloWasm`; o processador faz `new WebAssembly.Instance` (sem importações:
  o C++ não depende de nada do navegador) e avisa `{ tipo: 'wasm', versao }` (console).
- Etapas: F0 esqueleto (FEITO: versão 0, console "motor C++ carregado") → F1 oscilador (wavetable
  + unison) → F2 voz inteira (filtros, envelopes, modulação) → F3 efeitos → F4 gerente de vozes +
  clipper (o JS só repassa mensagens). Cada etapa: som comparado com a régua + peso antes/depois.
- F1 (26/09/2026, FEITA, em teste; versão 1): osciladores das notas em C++ (`OscVoz` em motor.cpp:
  unison, WT Pos, níveis anti-chiado, Warp, FM, Decimador). APAGADOS: dsp/oscilador.js,
  dsp/oscilador-voz.js, `Decimador` (meia-banda.js) e `DESTINOS_OSC` (a tabela DESTINOS está no C++).
  dsp/warp.js FICA (a tela desenha com ele; o C++ tem a cópia das contas).
  `motor/ponte.js` (classe Ponte): funções do C++ + vistas da memória (f64/f32/i32; `renovar()` no
  começo de cada bloco e depois de guardar tabela, porque a memória do C++ pode crescer e mudar de
  lugar). Mesa de troca: `CAMPOS_OSC` (mesma ordem do enum Campo no C++) escritos por bloco em
  processarVozes; WT Pos em `posicoes`; a voz copia mod[0..34] (`modOsc`) a cada pedaço e chama
  `oscPedaco(v, inicio, fim, freq)` (devolve bits de quem tocou); som lido de `saidas` (esq.; dir. =
  +128). Wavetables: `guardarTabela` copia as ondas para o C++ (o motor guarda só o endereço, id →
  endereço); substituídas/esquecidas vão para `tabelasSoltas` e são apagadas (`apagarTabela`) quando
  nenhum oscilador usa. Voz = `new Voz(taxa, indice, ponte)`; recriar vozes zera o C++ (`oscZerarVoz`).
- Medido F1 (`_antigo/teste/teste-f1.js` contra `Webaudio/`, mesmos sorteios): 14 cenários (Init,
  U8, morphing, WT Pos por amostra, LFO em WT Pos/Detune/Pan/Blend, Oct/Semi/Fine, Warp sync/bend±/
  pwm, FM ← B, 3 osc, Unison/Nível/troca de wavetable no meio, glide + C8) → 10 IDÊNTICOS, 4 com
  diferença entre -144 e -251 dB (arredondamento). Peso (5 rodadas lado a lado): 8 notas U8 18,4% →
  17,0%; 3 osc U4 27,9% → 24,8% (só ~10% mais leve: a tradução direta não usa SIMD; o compilador não
  vetoriza sozinho, -msimd128 ligado ou não deu igual). No app: acorde toca, 5 wavetables trocam
  com nota segurada, sem erros no console. `teste-peso-f1.js` mede só o peso.
  F1 APROVADA pelo dono (26/09/2026).
- F1b (26/09/2026, em teste; versão 2): oscilador SEM Warp calcula as cópias de unison de 4 em 4
  com SIMD (`quatroCopias<MISTURA, MORPH>` em motor.cpp; intrínsecos `wasm_simd128.h`). Dentro do
  pedaço a fase é um inteiro de 32 bits (estoura = volta do ciclo; bits de cima = ponto, de baixo =
  fração); no fim a fase exata (double) anda o pedaço de uma vez. Contas da onda em float (antes
  double). Tabelas precisam ter tamanho potência de 2 (`Tabela.bits`; todas têm 2048).
  Warp/FM continuam do jeito da F1 (candidatos a SIMD depois).
  Medido (`_antigo/teste/teste-f1b.js`; peso contra `_antigo/motor-f1.wasm`): som × régua entre
  -114 e -141 dB (arredondamento; Warp idêntico); peso 8 notas U8 13,8% → 8,4%; 3 osc U4 20,4% →
  11,7%; 1 nota sem unison igual. App: "motor C++ carregado (versão 2)", acorde toca, sem erros.
  `_antigo/teste/motor.js`: `carregar(raiz, wasm)` escolhe qual .wasm usar. Servidor de teste do
  Claude também na porta 8093 (`mysynth-3` no launch.json).
- F2 (aprovada pelo dono em 26/09/2026, em 2 partes): F2a modulação + envelopes; F2b ruído,
  filtros, rotas e glide (voz.js apagado). Plano: o gerente de vozes continua no JS até a F4.
- F2a (26/09/2026, FEITA, em teste; versão 3): no C++ (motor.cpp, bloco "F2a"): `Envelope` (ENV 1,
  2, 3; cópia exata do antigo envelope.js), `EstadoLfo` + `rateModulado`, LFOs Livres
  (`comecarBloco(ultima, tamanho)`: livres andam, quantidades das ligações andam, Macros suavizam),
  ligações (`definirLigacoes(n)` com trios fonte/destino/quantidade na mesa; mesma ordem e regras
  da antiga MatrizModulacao) e `VozMod` por voz (fontes, modAlvo/mod/modAnterior, modNova/
  modZerada). Voz: `vozIniciar(v, doSilencio, recomecar, bitsRetrig, s0, s1, s2)`, `vozSoltar`,
  `vozSilenciar`, `vozAtiva`, `vozNivel`, `vozComecarBloco`, `vozPedaco(v, inicio, fim, pedaco,
  freq)` (fontes + soma + osciladores), `vozFimPedaco`, `vozEnvelope` (ENV 1 do bloco em
  `envSaida`), `vozZerar`. Tela: `lfoFase`/`lfoValor(v, l)` (v = -1: Livre); efeitos:
  `somarEfeitos(ultima)` → `modEfeitos`. `iniciar(taxa, destinos)` recebe DESTINOS_MOD.length
  (máx. 160). Índices INDICES_LFO/ENV/MACRO e D_RATE_LFO copiados no C++.
  APAGADO: dsp/envelope.js. Encolhidos: dsp/lfo.js (só FORMAS_LFO, RATE_MIN/MAX) e dsp/modulacao.js
  (listas + `ligacoesEmNumeros`). A modulação da voz fica no C++; voz.js lê `f64[iMod + destino]`
  (ruído, filtros) e `ponte.usa(d)`. Sorteios do início da nota (fases, S&H inicial dos LFOs Retrig,
  ruído) seguem no JS (mesma ordem); o S&H a cada volta usa o sorteio próprio do C++ (xorshift).
  CONSERTADO junto: desde a modulação a cada 64 amostras, o LFO Livre ligado a knobs de EFEITO não
  fazia nada e o valor ao vivo dele era sempre 0 (lia a posição 3 de uma lista em que só 0 e 1 eram
  escritas). Agora usa o último pedaço (`ultimoPedacoLivre`). Medido: Delay Mix com LFO Livre
  0,00–0,80 (antes parado em 0,30).
  Medido (`_antigo/teste/teste-f2a.js`, 10 cenários novos: ENV 2 → Cutoff LP24, LFO Retrig → WT Pos
  e Reso 2 (HP), LFO Livre → Pan, LFO 3 → Nível B, Rate modulado, Macros, ligações entrando/saindo,
  ruído One Shot modulado, roubo de voz, Mono Legato + Glide, Sustain mudando) + os 14 da F1: todos
  entre -114 e -141 dB (arredondamento) ou idênticos. Peso igual ao da F1b (a modulação é leve;
  ganho esperado na F2b). Cópia da F1b para comparar peso: `_antigo/f1b` + `_antigo/motor-f1b.wasm`.
- Plano F2b → F4 (aprovado 26/09/2026): F2b voz inteira + Filtro Track (junto, para o filtro não
  ficar escrito em dobro); F3a Saturação/Distorção/EQ/Compressor; F3b Phaser/Flanger/Chorus/Delay/
  Reverb + modulação dos knobs dos efeitos + "parado no silêncio" (tabela MOD_EFEITOS vai do JS para
  o C++ ao ligar); F4 gerente de vozes, trocas sem estalo (wavetable/Warp), volume, soft clipper,
  proteção NaN e TODOS os sorteios no C++ (testes com Rand 0 / One Shot + semente fixa só p/ testes).
  Depois (opcional): F5 SIMD nas partes mais pesadas + medir no celular.
  DECISÃO DO DONO (29/09/2026): F5 NÃO vai ser feita (ganho estimado pequeno: pior caso sem Warp
  26% → ~21–23%; só sons com Warp/FM ganhariam 30–40%; o celular já toca sem atrasos). Não propor
  de novo sem ele pedir.
- F2b (26/09/2026, FEITA, em teste; versão 4): a VOZ INTEIRA no C++ (`struct Voz` em motor.cpp:
  envelopes/LFOs/modulação da F2a + `Filtro` (cópia exata do SVF), `CoefsBloco` (coeficientes por
  bloco, `interpolar` para o Cutoff/Reso modulado), 4 `Rota`s com caixas, ruído (trechos de 4 s
  montados no C++ ao ligar: `GeradorRuido`, `montarTrecho`, mesma receita e semente 12345) e glide).
  JS → C++: `vozIniciar(v, nota, glideDe, glideTempo, doSilencio, recomecar, retrig, s0, s1, s2)`
  (os 16 pontos de início vêm de `fasesSorteadas` na mesa), `vozesComecarBloco` (coeficientes dos
  Filtros 1/2 a partir de `cortesResos` = Cutoff 1, Reso 1, Cutoff 2, Reso 2), `vozProcessar(v,
  tamanho, sorteioRuido, dona)` → som em `enderecoVozSaida(v)` (o JS soma na saída), `vozAltura`,
  `definirFiltro(0|1, campo 0 tipo/1 ligado, valor)` (guarda a escolha: `vozZerar` volta com ela).
  Mesa `ajustesVoz` (`CAMPOS_VOZ` na ponte = enum CampoVoz: rotas, ruído, qtd de valores do Cutoff/
  Reso). Filtro Track no C++ (`struct FiltroTrack`, `ftProcessar` sobre `somEfeito` [2][BLOCO]; os
  valores passam por float como no JS antigo); no JS, classe `FiltroTrack` no processador só leva
  ajustes/som (mesmo jeito dos outros efeitos; `zerar()` no conserto de NaN). A classe `Voz` do JS
  (no processador) ficou só com nota/segurada/idade/pendente e os sorteios (fases, S&H, ruído),
  na mesma ordem de antes. Constantes com log() viraram números fixos (o .wasm não roda contas
  "ao nascer": sem construtores globais).
  APAGADOS: dsp/voz.js, dsp/efeitos/filtro-track.js. Encolhidos: dsp/filtro.js (TIPOS_FILTRO +
  fórmulas do desenho da curva) e dsp/ruido.js (TIPOS_RUIDO). NOTA_MINIMA/MAXIMA_TRACK agora em
  dsp/efeitos/modulaveis.js.
  Medido (`_antigo/teste/teste-f2b.js`; 10 cenários novos: troca LP24→LP12→HP→BP→LP24 e liga/
  desliga com nota, rotas F1→F2/F2/F2→F1, Cutoff/Reso por amostra, ruído Loop 3 tipos + Track +
  Pitch + "1 ruído", One Shot só ruído, glide Poly, Filtro Track seguindo notas/trocando tipo...) +
  os 24 antigos: todos entre -114 e -141 dB ou idênticos; Filtro Track com LFO Livre = F2a idêntico
  (-2 dB contra a régua é o conserto da F2a). PESO: 8 notas U4 + LP24→HP 18,9% → 9,0%; 8 notas U1 +
  ENV 2 → LP24 16,0% → 8,7%; rotas + ruído 10,2% → 5,5%; 8 notas U8 sem filtro 8,5% → 7,4%.
  Cópia da F2a para comparar: `_antigo/f2a` + `_antigo/motor-f2a.wasm`.
- F3a (27/09/2026, FEITA, em teste; versão 5): Saturação, Distorção, EQ e Compressor no C++
  (motor.cpp, bloco "Efeitos de cor"; cópia exata das contas: `CanalSaturador<Curva>` com
  `Interpolador` + `Decimador` + ADAA, `AtrasoSeco` de 15 amostras sempre ligado, `Biquad`, `Eq`,
  `Compressor`). Efeitos no C++ numerados (enum EF_ = `EFEITOS_NO_MOTOR` na ponte: saturacao 0,
  distorcao 1, filtroTrack 2, eq 3, compressor 4); ajustes em `ajustesEfeitos[ef][...]` (ordem dos
  campos = listas `campos` da ponte; `camposEfeito(ef)` confere). Funções: `efeitoProcessar(ef, n)`,
  `efeitoZerar`, `efeitoDormindo`, `efeitoAcordar`, `compressorReducao` (medidor), `ftTipo`.
  JS: classe `EfeitoNoMotor` no processador (ajustes → mesa a cada bloco; tipo → número; valor
  inválido ignorado = fica o último bom) + `FiltroTrack` e `Compressor` (lerReducao) herdando dela.
  Caminho do som: copiado para `ponte.somE/somD` (vistas de `somEfeito`) antes do 1º efeito do C++
  e só volta para a saída antes de um efeito em JS (sem idas e voltas entre os 5 do C++); em double
  entre eles (antes arredondava para float a cada efeito). Silêncio/parado e conserto de NaN seguem
  no JS, sobre onde o som estiver.
  APAGADOS: dsp/efeitos/saturacao.js, distorcao.js, eq.js, compressor.js. TIPOS_SATURACAO/
  TIPOS_DISTORCAO agora em dsp/efeitos/modulaveis.js. dsp/meia-banda.js fica (soft clipper).
  Medido (`_antigo/teste/teste-f3a.js`, 10 cenários: cada efeito com troca de tipo/ajustes/liga-
  desliga, os 5 juntos + LFO Livre em 4 knobs, knobs girando a cada bloco, Cor + Delay/Reverb em JS
  depois, silêncio longo (parados) + nota nova): -108 a -126 dB contra a régua (arredondamento;
  LFO Livre: -137,5 dB contra a F2b); medidor do Compressor igual (9e-8 dB); os 34 cenários antigos
  iguais. PESO: 8 notas U1 + os 4 efeitos 25,6% → 13,6% (efeitos ~16% → ~4,4%); sem efeitos igual.
  Conserto testado (Grave 1e308 → NaN no EQ): 2 blocos de silêncio, aviso "eq", som volta.
  App: "motor C++ carregado (versão 5)", toca, medidor do Compressor -9,3 dB tocando → 0 dB.
  Cópia da F2b para comparar: `_antigo/f2b` + `_antigo/motor-f2b.wasm`.
- F3b (27/09/2026, FEITA, em teste; versão 6, em 2 partes). Parte 1: Phaser, Flanger, Chorus,
  Delay e Reverb no C++ (bloco "Efeitos de espaço"; memórias em float como as Float32Array de
  antes: `Memoria` com `alocar` em iniciar, `lerLinear`, Hermite no Flanger, FDN no Reverb).
  Parte 2: modulação dos knobs dos efeitos e o caminho do som inteiro pelos 10 efeitos no C++:
  `efeitosProcessar(ultima, tamanho)` = em uso (`ajustesEfeitos`) ← valor dos knobs
  (`basesEfeitos`, o JS escreve só quando mudam) + `modularEfeitos` (tabela `modsEfeitos` recebida
  ao ligar por `definirModsEfeitos(n, D_PRIMEIRO_EFEITO)`; `ModEfeito.posicao/valor` = escala do
  knob; suavização ~5 ms) → cadeia com silêncio/parado (2,5 s, `efeitoPular` anda o LFO do
  Phaser/Flanger/Chorus) e conserto de NaN por efeito (zera, `efeitoZerar`, acorda se ligado;
  devolve bits → o JS só avisa, e o Filtro Track manda o tipo de novo: `depoisDoConserto`).
  `efeitosPico()` = pico na saída (clipper). JS: `EfeitoNoMotor` só com ajustes/definir/
  escreverAjustes; o processo copia o som para `somEfeito`, chama `efeitosProcessar` e copia de
  volta. Saíram do C++ para o JS: `efeitoDormindo`, `enderecoUsos`, `enderecoModEfeitos` (e
  `somarEfeitos`/`efeitoProcessar`/`efeitoZerar`/`efeitoPular` viraram internos).
  APAGADOS: dsp/efeitos/phaser.js, flanger.js, chorus.js, delay.js, reverb.js, comum.js.
  `tempoDoTamanho` (tela do Reverb) agora em dsp/efeitos/modulaveis.js. Em dsp/efeitos/ só sobrou
  modulaveis.js.
  Medido (`_antigo/teste/teste-f3b.js`, 10 cenários: cada efeito mudando ajustes/liga-desliga/
  cauda, os 10 juntos + LFO Livre em 5 knobs, knobs girando a cada bloco, silêncio longo
  (parados, LFOs andando) + nota nova): -111 a -131 dB contra a régua (LFO Livre: -134 dB contra
  a F3a); partes 1 e 2 idênticas entre si; ligação ENV 2/LFO saindo no meio: -136 dB contra a F3a;
  os 35 cenários antigos iguais. PESO (8 notas U1): + 5 efeitos de espaço 13,2% → 8,4%; + os 10
  efeitos 17,6% → 13,0% (régua em JS: 22,1%). Conserto (Grave 1e308 no EQ): 1 bloco de silêncio,
  aviso "eq", som volta. App: versão 6, 10 efeitos ligados tocando, sem erros.
  Cópia da F3a para comparar: `_antigo/f3a` + `_antigo/motor-f3a.wasm`.
- Teste de desempenho Webaudio × atual (27/09/2026, depois da F3b; PC; `_antigo/teste/
  teste-webaudio-vs-atual.js`, Unison ≤ 8): motor 1 nota 3,2 → 2,6%; 8 notas U1 6,7 → 5,4%;
  U8 13,8 → 7,5%; 3 osc U4 18,2 → 10,8%; U4 + F1→F2 21,3 → 9,1%; U4 + 4 ligações 18,1 → 7,8%;
  U4 + Warp Bend 30,2 → 18,3%; U1 + 10 efeitos 22,9 → 12,9%; silêncio com 10 efeitos 0,1 → 0,2%;
  6 notas × 3 osc U8 + filtros + modulação + 10 efeitos 60,0 → 23,1%; o mesmo com 8 notas
  73,3 → 27,8% (2,6× mais leve). Tela (Soft Pad, nota tocando, painel escondido = sem contar os
  desenhos): 7,0 → 3,8%. Achado: custo fixo por bloco alto (1 nota já 2,6%; 8 notas U1 5,4%) →
  candidato na F4 (o JS ainda faz o gerente de vozes, parâmetros, clipper).
- F4 (29/09/2026, FEITA e APROVADA pelo dono no celular; versão 7): o C++ faz o bloco INTEIRO numa chamada só
  (`processarBloco(tamanho, qtdVolume)` → som pronto em float em `enderecoSaida`; devolve bits dos
  consertos: 0–9 efeitos, 10 vozes, 11 clipper). No C++ (bloco "F4", fim do motor.cpp): gerente de
  vozes (`EstadoVoz gerente[]`, `notaOnPoly/Mono`, `notaOffPoly/Mono`, roubo, nota esperando,
  Legato, Glide, `dona` = voz da última nota; exports `notaOn`, `notaOff`, `tudoOff`,
  `definirGerente(campo, valor)` com G_MODO/VOZES/LEGATO/GLIDE/GLIDE_SEMPRE), trocas sem estalo
  (`trocarSemEstalo`: o JS escreve só o PEDIDO em `enderecoPedidos` [osc][wavetable, Warp]; o C++
  cuida de C_TABELA/C_GANHO/C_WARP_MODO), volume (`enderecoVolume`), soft clipper (`CanalClipper`,
  cópia exata do dsp/clipper.js; `clipperPico()` para o recado), proteção NaN das vozes e do
  clipper, referência do Filtro Track, `vozesTocando()` (medidor). SORTEIOS: todos no C++
  (`sortearNota`, receita Lehmer igual ao `semente()` dos testes; o JS só sorteia a semente ao
  ligar: `definirSemente`); o S&H a cada volta segue com o xorshift. Somas das vozes, volume e
  clipper passam por float como no JS antigo (som idêntico). JS: processador-synth.js virou
  "carteiro" (mensagens + valores dos knobs na mesa; nota de LFO Retrig/Livre escrita já na
  mensagem, `escreverLfos`); `Voz` do JS saiu. Diferença proposital: pedir wavetable/Warp e
  voltar ao atual antes de trocar não abaixa mais o oscilador (antes podia ficar mudo).
  APAGADOS: dsp/clipper.js, dsp/meia-banda.js.
  Medido (`_antigo/teste/teste-f4.js`, contra `_antigo/f3b` + `_antigo/motor-f3b.wasm`, mesma
  semente dos dois lados): 9 cenários (Poly com Rand 100%, roubo com 4 vozes + notas esperando +
  vozes 4→2, Mono Legato/Glide/Sempre, troca Poly↔Mono, ruído Loop + S&H Retrig + Retrig→Livre,
  wavetable/Warp trocando com notas em A e B, volume em rampa a-rate + clipper segurando, silêncio
  longo + efeitos, Filtro Track com Glide) → TODOS IDÊNTICOS, mesmos recados. Conserto: Nível NaN
  (vozes) e volume NaN (clipper) = mesmo aviso e mesmo som da F3b. PESO (PC): 1 nota 5,4 → 1,9%;
  8 notas U1 8,3 → 4,5%; 8 notas U1 + 10 efeitos 15,7 → 11,6%; silêncio 0,66 → 0,36%.
  App: "motor C++ carregado (versão 7)", acorde com 3 vozes no medidor (motor 5%), sem erros.
- Teste de desempenho Webaudio × F3b × atual (29/09/2026, depois da F4; PC; `_antigo/teste/
  teste-webaudio-vs-atual.js`, agora com a coluna F3b): 1 nota 3,5 / 2,7 / 1,8%; 8 notas U1
  6,6 / 5,6 / 4,5%; U8 13,5 / 7,7 / 6,6%; 3 osc U4 17,9 / 11,0 / 8,9%; U4 + F1→F2 21,3 / 9,2 /
  7,7%; U4 + 4 ligações 17,7 / 7,9 / 6,3%; U4 + Warp Bend 29,9 / 18,8 / 16,9%; U1 + 10 efeitos
  22,9 / 13,2 / 11,6%; silêncio com 10 efeitos 0,2 / 0,3 / 0,2%; 6 notas × 3 osc U8 + filtros +
  modulação + 10 efeitos 59,0 / 23,4 / 21,6% (2,7×); o mesmo com 8 notas 72,4 / 28,2 / 26,0%
  (2,8×). A F4 tirou ~1–2 pontos de custo fixo em todos os cenários.
- Cópia "Web-F3b" (27/09/2026, pedido do dono, antes do medidor de desempenho e do novo teste com
  o Capacitor): pasta `Web-F3b/` (commit db1bd1b, motor C++ até a F3b) + branch `backup-f3b`.
  `Web-F3b/Iniciar.bat` abre na porta 8082; online em
  https://jjsantosyt-byte.github.io/MySynth/Web-F3b/. Só metadados mudados: título/manifest
  "MySynth F3b" e gaveta do sw.js `mysynth-f3b-v1`. NÃO mexer nessa cópia.
- MEDIDOR DE DESEMPENHO (27/09/2026, em teste; etapa 1 do plano "Capacitor de novo, medindo"):
  Configurações → "Medidor de desempenho" (chave On/Off, gaveta `mysynth.medidor.v1`; ligar zera).
  Caixinha no canto de cima à direita (`interface/medidor.js`, `.medidor` no fim do estilo.css;
  não pega o toque; muda 1×/s só ligada): Motor média/pico (% do tempo calculando, pico = pior
  trecho de 250 ms), Atrasos/maior (vezes que o relógio do som ficou > 8 ms atrás do normal),
  Tela/maior (tarefas > 50 ms na tela, PerformanceObserver 'longtask'), Vozes, Hz, buffer
  (baseLatency + outputLatency). Faixa à esquerda: azul / laranja (pico > 70%) / vermelho
  (> 95% ou algum atraso). Motor: classe `Medidor` no processador (só Date.now(), que anda de
  1 em 1 ms: a média fica certa somando muitos blocos; recado `{ tipo: 'medidor' }` 1×/s).
  Conferido numa simulação (`sim.js` no rascunho): 30%/90%/120% certos; sobrecarga e travada de
  40 ms contadas; travada de 5 ms não (o buffer esconde). No Chromium do PC: 3 notas ~5%, 0 atrasos.
  Próximo: app do Capacitor "limpo" (sem Internet, arquivos dentro, APK feito pelo GitHub
  Actions) e comparar no Infinix Hot 50i do dono (Helio G81) × app instalado pelo Chrome.
- APP ANDROID "LIMPO" (27/09/2026, etapa 2, em teste; pedido do dono: app da loja TOTALMENTE
  offline, sem atualizar pelo site — por isso Capacitor e não TWA/PWABuilder). Pasta
  `app-android/` (ver LEIA-ME.txt): Capacitor 8.5.2 sem plugins, id `io.github.jjsantosytbyte.mysynth`
  (pode mudar até o 1º envio à Play Store), endereço interno https://app.mysynth.
  `preparar.sh`: copia só o que o app usa para www/ (sem sw.js, cópias, C++, loja), `cap add/sync`,
  TIRA a permissão INTERNET, tela cheia (windowFullscreen), ícone icone-192. www/, android/ e
  node_modules/ não vão no Git. `interface/plataforma.js`: `APP_DA_LOJA` (não registra o sw.js;
  o medidor mostra "App" ou "Navegador"). `.github/workflows/apk-teste.yml`: a cada push gera o
  APK release (sem depuração), assina com chave de TESTE nova a cada vez (desinstalar antes de
  atualizar), confere que não há permissão de Internet e publica em Releases "apk-teste"
  (https://github.com/jjsantosyt-byte/MySynth/releases/tag/apk-teste) + Artifacts.
  1º teste no Infinix (27/09): DESEMPENHO ÓTIMO (Moving Pad, 12 notas, motor ~50%, 0 atrasos).
  Problema: espaço da tela. Causas: (1) o WebView segue o "tamanho da fonte" do Android (Chrome
  não) → texto maior e sobreposto; (2) barra de navegação visível (~80 px) → largura < 720 px CSS
  → teclado com 1 oitava. Consertado em `app-android/MainActivity.java` (copiado pelo preparar.sh):
  `setTextZoom(100)` + tela cheia imersiva (esconde status e navegação; arrastar da borda mostra;
  refeito ao voltar o foco) + `plugins.SystemBars.hidden = true` no capacitor.config.json (o
  SystemBars do Capacitor 8 mostrava as barras ao abrir). Tema Claro/inglês no app: escolhas da
  tela de boas-vindas (o app guarda separado do Chrome), não defeito.
  Tela do app confirmada pelo dono no Infinix (27/09). App SEMPRE DEITADO (pedido do dono):
  `android:screenOrientation="sensorLandscape"` posto pelo preparar.sh (só no app Android; o
  site/app do Chrome continua girando).
  Identificador do app CONFIRMADO pelo dono: `io.github.jjsantosytbyte.mysynth` (não muda mais).
  CHAVE DE ENVIO (27/09/2026): criada pelo Claude (PKCS12, RSA 4096, alias `mysynth`, válida até
  2054; SHA-256 do certificado 48:D6:62:B3:...:18:E1:2B:1D) e entregue ao dono (jks + senha +
  base64 + LEIA-ME). NUNCA no Git. Vai nos segredos do repositório KEYSTORE_BASE64 e KEYSTORE_SENHA.
  O workflow (`apk-teste.yml`): com os segredos → APK e `MySynth-loja.aab` assinados com ela
  (apksigner / jarsigner); sem eles → APK com chave de teste e sem .aab. versionCode =
  `github.run_number`, versionName 0.9.<n> (`VERSAO_NUMERO` no preparar.sh). Na Play Console:
  aceitar o Play App Signing.
  27/09/2026: dono cadastrou os segredos; 1º .aab OFICIAL = versão 0.9.13 (execução 13, main
  e15f90a), certificado conferido (SHA-256 48:D6:62:B3...). Dono criando o app no Play Console
  (nome da loja: até 30 caracteres; ex. "MySynth Wave - Sintetizador"). Textos da loja
  (`loja/textos-loja.md`) corrigidos: unison até 8, sem nº de vozes, 36 presets, 100% offline.
  Ordem das categorias (27/09/2026, pedido do dono: mais audíveis no celular primeiro; o baixo
  quase não se ouve no alto-falante do celular): Início → Lead → Pluck → Keys → Pad → FX →
  Outros → Baixo (`presets/lista.json` e a reserva em `interface/presets-projeto.js`). Vale para a
  lista, as setas, o número "02/20" e os botões de categoria ao salvar. Dono vai fazer mais
  presets (6 por categoria). 27/09/2026: +16 de fábrica feitos pelo dono (4 Pad, 3 Keys, 3 Outros,
  2 Pluck, 2 Baixo, 2 FX; sem Lead novo) → 36 no total. Dentro da categoria: ordem alfabética.
  Conferido: os 36 carregam sem erro e tocam (pico máx. −3,3 dB no Kick).
  VERSÃO DA LOJA SEM COMENTÁRIOS (29/09/2026, pedido do dono): `app-android/limpar.mjs`, chamado
  pelo preparar.sh (passo 1b) logo depois de copiar o app para www/: tira os comentários só da
  CÓPIA (JS: terser sem compress/mangle; HTML: html-minifier-terser, inclusive os <script> de
  dentro; CSS: leitor simples que pula aspas). Nomes e contas iguais. devDependencies novas:
  terser, html-minifier-terser (package.json/lock do app-android). Testado no PC (cópia em
  `_antigo/limpo`): 33 arquivos, 431 → 288 KB, nenhum comentário sobrando; app abre, motor
  versão 8, 36 presets, LFO desenhado, inglês ok.
  1ª vez (26/09) o Capacitor foi removido: o dono sentiu o app muito pesado (sem medir; o motor
  ainda era todo JS e a tela tinha animações ao vivo). Agora: comparar com o medidor.
- Sempre explicar ao dono, em português simples, o que está sendo feito no código.
- ATENÇÃO nos testes: o navegador guarda os módulos de `dsp/` já carregados; recarregar a página
  antes de rodar os testes em `_antigo/teste/` (senão compara o código antigo).

**Revisão, 3ª rodada (25/09/2026) — feita, em teste:**
- Distorção/Saturação: `Interpolador` em dsp/meia-banda.js sobe a taxa sem multiplicar zeros (16
  coeficientes pares + o do meio); compensação só recalculada quando o ganho/tipo mudam. Som igual
  (-490 dB); peso: Distorção 10,1% → 8,1%, Saturação 8,1% → 6,1% (teste isolado no PC).
- Wavetables: o motor guarda as recebidas (`this.tabelas`, id → tabela); a tela manda a tabela
  inteira só na 1ª vez (`tabelasNoMotor`), depois só `{ id }`; `esquecerWavetable` + `esquecerMontada`
  para importadas fora de uso; setas rápidas (< 300 ms entre trocas) mandam só a última (~120 ms).
- sw.js: sem internet (`navigator.onLine`) ou depois de um pedido lento (> 3 s), usa a cópia por 15 s
  e atualiza por trás (`redeRuimAte`). Sem servidor: app abriu em 0,13 s, 20 presets, som liga.
**Consertos pequenos e seguros (25/09/2026) — feitos, em teste:**
- Reverb: a memória do Pre-delay é gravada sempre (antes, com Pre-delay 0 ela parava e, ao subir
  de novo, o reverb recebia som antigo). Medido: fantasma 198 dB → nada; Pre-delay segue igual.
- Motor tolerante: `ruidoTipo` desconhecido vira White; Unison/Vozes arredondados. Tela:
  `synth.onprocessorerror` → aviso "O motor de som parou por um erro. Recarregue o app..." e o
  botão vira "Som parado". Medido: tipo inválido toca White; erro forçado dispara o aviso.
- Unison: `OsciladorVoz.ajustarCopias` só refaz as contas quando frequência, Unison, Detune, Width,
  Pan, tabela ou aceleração mudam (`ultimosAjustes`). Som idêntico (diferença 0 em 6 cenários:
  acorde, glide, LFO no Detune/Pan/Fine, FM, Unison mudando, Bend em C7). Peso: 8 notas × U8
  18,9% → 14,6%; 3 osc × U8 38,2% → 26,2%; 16 × U16 50,4% → 35,5%.
**Revisão, 2ª rodada (25/09/2026) — feita, em teste:**
- iPhone: `garantirSomRodando()` (principal.js) chama `resume()` sempre que o áudio não está
  "running" (inclui "interrupted" do Safari): ao voltar para o app, ao tocar teclado/tecla do PC.
  Falha ao ligar → `contexto.close()`.
- Reverb: Pre-delay troca numa rampa de 20 ms (`preAtual`/`preNovo`, `lerPre`); começa sem rampa
  depois de dormir (`acordou`). Pre-delay fixo = som idêntico; girando o knob: tique 16× menor.
- Voz: `Envelope.definir` não refaz contas se nada mudou; ENV 2/3 sem ligação andam o pedaço de uma
  vez (`Envelope.avancar`, `matriz.usaFonte`); sem filtro ativo nas rotas, a voz pula o caminho do
  filtro; o 2º estágio (LP 24) só roda no LP 24 (`Filtro.estagio2`; volta "carregado" com o LP atual).
  Som idêntico em 6 cenários (troca LP24→LP12→LP24 com nota: -63 dB, mesma suavidade). Peso 8 notas:
  U1 sem filtro 10,4% → 7,7%; LP 12 14,3% → 12,6%; U8 14,3% → 11,8%.
- Efeitos parados no silêncio (processador): `cadeiaEfeitos` + `picoDoBloco`; entrada e saída abaixo
  de -120 dB por mais de 2,5 s (maior que o Delay de 2 s) → o efeito nem é chamado até chegar som;
  Phaser/Flanger/Chorus têm `pular()` (o LFO continua andando). Som igual (-138 dB) inclusive ecos
  depois do silêncio; parado com os 9 ligados: 16,4% → ~2–4%.
- App no fundo: `visibilitychange` → `contexto.suspend()`; voltar → resume. O medidor de estouro não
  lê com o app escondido.
- Tela: sem nenhuma ligação e com a aba LFO fechada, as mensagens ao vivo não redesenham nada
  (desenha 1 vez sem modulação ao tirar a última ligação: `telaSemAoVivo`).

**LFO 3 + mais knobs moduláveis (25/09/2026) — feito e APROVADO:**
- LFO 3 (ficha amarela `--cor-lfo3`, 3º cartão na aba LFO). No motor, `FONTES_MOD` =
  ['lfo1','lfo2','env2','env3','lfo3'] (o LFO 3 no fim: índices antigos iguais); `INDICES_LFO`
  [0,1,4] e `INDICES_ENV` [2,3] dizem onde cada um fica em `valoresFontes`.
- Destinos novos (fim de `DESTINOS_MOD`): Rate dos LFOs 1/2/3 (`rateLfo1..3`, escala do knob
  0,02–40 Hz, `rateModulado()` em dsp/lfo.js; LFO Livre segue a modulação da última nota),
  Pitch do Ruído (`ruidoPitch`, 100% = 48 st, sem degraus) e Duração do One Shot (`ruidoDuracao`).
- Knobs dos EFEITOS (53, todos os contínuos): tabela `MOD_EFEITOS` em dsp/efeitos/modulaveis.js
  (efeito, nome, min, max, exp; destino "delay.mix"...). A tela monta esses knobs com a escala
  da tabela (`modulavelDoEfeito` no principal.js) e mostra "Delay · Mix" na lista. Motor:
  `modularEfeitos()` a cada bloco (só se houver ligação): fontes da ÚLTIMA nota tocada (enquanto
  soa) + LFOs Livres (valem sem nota); suaviza ~5 ms; efeito recebe base + modulação na escala do
  knob (`basesEfeitos` guarda o valor do knob); tirou a ligação → volta ao valor exato.
- Junto, para não dar "zíper"/tique ao mexer rápido (com LFO ou com o dedo): Width de Chorus/Delay/
  Reverb anda suave amostra por amostra (`andarWidth`); compensação do Compressor suave; memória do
  Tom (Distorção/Saturação) acompanha o som quando aberto e a do Low Cut zera quando em 20 Hz.
- Medido: sem ligações = som idêntico ao publicado (-600 dB); Delay Mix com LFO Livre vai de 0 a
  0,8 (base 0,3) e volta a 0,3; os 53 com LFO quadrado 8 Hz: sem NaN, pico 0 dB (clipper);
  "aspereza" com seno: Width e Threshold iguais a sem modulação; peso: +~10% no tempo dos efeitos
  com as 53 ligações. Testes em `_antigo/teste/` (fora do Git; rodam no navegador).

**Efeito Filtro Track (25/09/2026) — feito, em teste:** a ideia do "Cutoff em notas + keytracking"
virou um EFEITO (os Filtros 1 e 2 das vozes não mudaram). `dsp/efeitos/filtro-track.js`, página Cor,
depois da Distorção: Saturação → Distorção → Filtro Track → EQ → Compressor → Phaser → Flanger →
Chorus → Delay → Reverb. Mesmo filtro das vozes (LP12/LP24/HP/BP, Reso, troca suave de tipo).
Cutoff em notas MIDI (24 = C1 a 132 = C10, anda de semitom em semitom); Track 0–100%:
cutoff = Cutoff + Track × (nota de referência − C4). Nota de referência = a ÚLTIMA nota tocada
(decidido pelo dono), com Glide (`ruidoDona.altura` no processador). O cutoff anda ~5 ms ao trocar
de nota; Reso suavizado por bloco; Mix em cruz. Tela: Track 100% mostra "+12 st" (distância da
nota), senão o nome da nota ("C5"). Padrão: LP 24, +12 st, Track 100%, Reso 20%, Mix 100%.
Medido (serra, LP24 +12 st): 4º harmônico vs 1º = -36,3 dB em C3 e em C5 (Track 100%); com Track 0%
-20 dB (C3) × -52,7 dB (C5). Página Cor com 5 cartões (148 px a 852), sem cortes a 852×340.

## Ideias para o futuro (sem data)
- (Feito como efeito "Filtro Track".) Filtros das vozes: talvez também keytracking por nota.
- Qualidade (aba Global): escolher a taxa de amostragem (44,1/48 kHz — exige religar o
  motor de som por um instante) e/ou um modo "qualidade alta" (mais limpo, mais pesado).
- Aviso de proteção no celular ao escolher mais de 8 vozes de unison (pode pesar/estalar).
- Oscilador: talvez modos de Warp Espelho e Quantizar; FM a partir do Ruído.
- Warp: compensar o pequeno atraso (7,5 amostras) do oscilador com Warp, para ele somar
  exatamente em fase com um oscilador sem Warp na mesma altura.
- Ruído: importar samples de ruído (.wav: vinil, fita, ataques/transientes) com One Shot/Loop.
- Efeitos: mais knobs (Distorção: Tom, Filtro antes; Chorus: Delay, Feedback, Width;
  Delay: Low/High Cut, Width, Sync BPM; Reverb: Pre-delay, Low Cut, Width) — planejado.
- LFO: desenhar a forma com pontos e curvas (estilo Serum/Vital); sincronismo com BPM
  (1/4, 1/8...) quando existir o sequenciador; talvez LFO 3 e 4.
- (Se um dia quiser proteção de volume de novo — o do navegador foi removido:) Limitador próprio
  no motor (`dsp/`), opcional, com chave On/Off: olha ~1,5 ms
  à frente, solta em ~0,1 s de verdade, não começa "apertado" ao ligar o som. (O do navegador
  solta em > 1 s: o volume parece mudar sozinho depois de um pico.)
- Exportar som como .wav:
  - Salvar uma nota do som como "one shot" .wav para usar no FL Studio e em outras DAWs.
    Nota padrão: Dó (C) — o FL usa C5 como nota base do sampler, então a amostra já
    entra afinada. Escolher a duração; a cauda dos efeitos entra no arquivo.
  - Salvar uma escala específica como .wav (ex.: todas as notas de Dó maior numa
    faixa de oitavas), em um arquivo por nota ou num arquivo só. Serve para montar
    instrumentos de sample em outros apps.

## Aparelhos de teste
- ACHADO (27/09/2026, Infinix Hot 50i): no ALTO-FALANTE, o Init (seno puro) "abaixa de volume
  sozinho" e sons ricos (Rage Synth) parecem bem mais altos. Medido: o motor entrega volume
  constante (Init −18,2 dB RMS o tempo todo; Rage −18 a −24 dB). Com fone NÃO acontece; no app do
  Chrome acontece igual → é a proteção do alto-falante do celular (graves puros), não o app.
  Por isso (pedido do dono, 27/09/2026): o preset Init começa na onda SERRA nos 3 osciladores (WT Pos 2/3 da Básica; B e C desde 27/09;
  `presets/fabrica/Init.synth` e a reserva em presets-projeto.js). O app APLICA o Init ao abrir
  (principal.js, depois de criarPresets; não marca "*"). SOM_PADRAO (base de todos os presets)
  continua no Seno — os presets guardam o som inteiro, então nenhum outro mudou.
- Android: do dono do projeto. FUNCIONA: Chrome → ⋮ → "Instalar app" (o Chrome cria o app,
  com ícone, tela cheia e sem internet) — aprovado pelo dono ("bem legal", 24/09/2026).
  APK do PWABuilder (TWA, opção A com barrinha): instala mas fica parado no ícone (splash) e
  nunca carrega. Próxima tentativa: gerar de novo com "Fallback behavior: WebView" e conferir
  Chrome como navegador padrão/atualizado.
- iPhone 15 Pro: de um amigo que testa junto (o layout "celular deitado" foi feito para ele;
  no iPhone o app é usado pelo Safari / "Adicionar à Tela de Início", não por APK).

## Distribuição (caminho combinado)
1. Colocar online (https, ex.: GitHub Pages) e testar no celular. ✔ online (falta o teste no celular)
2. PWA: ícone na tela inicial, tela cheia, funciona sem internet. ✔ (`sw.js`, 24/09/2026)
3. APK/AAB para a Play Store via TWA (PWABuilder/Bubblewrap). Conta Google: US$ 25 uma vez.
   (25/09/2026) Dono criando a conta do Play Console. Pronto do lado do app: política de privacidade
   em https://jjsantosyt-byte.github.io/MySynth/privacidade.html (link no menu da logo); menu sem
   "em breve". Falta: gerar o .aab de novo (PWABuilder: Fallback = WebView; se travar no ícone,
   testar Display = Standalone) e a prova de domínio: `/.well-known/assetlinks.json` na RAIZ do
   domínio → precisa do repositório `jjsantosyt-byte.github.io` (com arquivo `.nojekyll`, senão o
   GitHub esconde a pasta .well-known), com o SHA-256 da "chave de assinatura do app" do Play
   Console. Contas novas: teste fechado com 12 testadores por 14 dias antes da produção.
   (29/09/2026) Teste fechado na Play Store JÁ COMEÇOU (app Capacitor, .aab do GitHub Actions).
   Presets novos: o dono faz aos poucos e manda depois.
   (28/11/2026) O teste fechado passou de 12 testadores. Próximo: manter ≥ 12 inscritos por 14 dias
   seguidos e então pedir acesso à produção na Play Console (questionário sobre o teste).
   (27/11/2026) App 100% GRATUITO. Sobre (menu-app.js) ganhou a seção "Siga" com TikTok
   (@j.obas_) e YouTube (@JayJayBeats01), botões-link `.sobre-rede` (ícones genéricos `nota`/
   `video`). REGRA (política de pagamentos do Google Play): no app e na ficha da loja NADA de
   "compre/doe/apoie" nem link do Gumroad — só perfis neutros. Status de comerciante: "Sim".
4. Só se a latência no celular incomodar: motor de som em C++ (Oboe no Android),
   tela continua em HTML/JS dentro do Capacitor. Alternativa radical: JUCE (tela + motor
   em C++, gera também VST/AU). iPhone exige Mac + conta Apple.
   Medir a latência no celular antes de decidir.

## Estado atual
**Item 0 (base) — feito e aprovado (testado no computador):**
- Teclado na tela (1 a 4 oitavas conforme a largura da tela), deslizar entre teclas,
  botões de oitava e volume.
- Onda dente de serra criada do zero, com níveis por meia oitava e mistura suave
  entre níveis (sem aliasing — medido: ruído fora dos harmônicos < -77 dB).
- Monofônico (última nota tem prioridade), com rampa anti-estalo de volume.
- O primeiro toque no teclado já liga o som (o botão "Ligar som" é opcional).

**Item 1 (WT Pos e morphing) — feito e aprovado pelo ouvido:**
- Wavetable "Básica" com 4 frames: Seno → Triângulo → Serra → Quadrada
  (criados do zero, alinhados no início do ciclo).
- WT Pos como parâmetro de áudio suavizado (pronto para ser modulado no item 4).
- Morphing contínuo: mistura os 2 frames vizinhos.
- Visualização 2D da onda atual; arrastar no desenho muda o WT Pos;
  botões de atalho para cada forma.

**Visual (organização da tela) — feito e aprovado:**
- Barra fixa em cima (oitava, volume, ligar som) e teclado fixo embaixo.
- Abas, uma função por aba: OSC, Filtro, ENV, LFO, FX (só OSC tem conteúdo).
- Aba OSC com 3 espaços: OSC A funcionando; OSC B e C reservados ("em breve").
  No celular em pé, B e C viram faixas finas.
- Mais contraste: tela quase preta, cartões com borda, onda azul viva com brilho.
- Cores ficam em variáveis no topo do `estilo.css`.

**Item 2 (filtro + envelope de amplitude) — feito e aprovado pelo ouvido (já deu para fazer um reese bass):**
- Caminho do som: oscilador → filtro → ENV 1 (volume) → volume geral → limitador.
- Filtro SVF (TPT) por voz: LP 12, LP 24, HP, BP; Cutoff e Reso; liga/desliga.
  Troca de tipo e liga/desliga com transição suave (~5 ms).
  Volume do LP/HP baixa com a ressonância (compensação) para não estourar.
- ENV 1 (ADSR): ataque linear, D/R em curva (tempo = queda até -60 dB).
  Mínimos anti-estalo: ataque 1,5 ms, queda 6 ms.
- Legato opcional (padrão ligado); sem legato, cada nota recomeça o envelope
  a partir do nível atual.
- Knobs de toque (arrastar para cima/baixo, toque duplo = valor inicial) com número.
- Desenhos: curva do filtro (resposta exata do filtro) e forma do ADSR.
- Volume geral com folga (× 0,5) + limitador neutro (compensa o "makeup gain").
- Envelope do filtro: decidido esperar o item 4 (ENV 2/3 arrastáveis).

**Item 3 (polifonia, unison, detune) — feito e aprovado pelo ouvido:**
- Motor = gerente de vozes (até 16). Cada voz: cópias de unison → filtro estéreo → ENV 1.
- Poly (padrão, 8 vozes) / Mono (voz 1, Legato só no Mono). Trocar de modo solta as notas.
- Roubo de voz: prefere voz já solta e mais baixa; senão a mais antiga. A voz roubada
  some em ~4 ms e depois toca a nota nova (sem estalo).
- Unison 1–16 (desde 27/09/2026: 1–8) (seletor ‹ N ›), Detune (100% = pontas a ±1 semitom, espalhadas por igual),
  Width (estéreo de potência igual). Volume por cópia 1/√N. Fase sorteada a cada nota.
- Saída estéreo. Marcas do detune desenhadas no painel da onda (estilo Serum).
- Fileira de voz abaixo das abas: [Mono|Poly] Vozes ‹ 8 › (Legato).
- Otimização: cópia inteira por bloco; caminho rápido com WT Pos parado; mistura entre
  níveis anti-aliasing só no último 1/4 da faixa. Peso medido no PC (render offline):
  8 vozes × 8 cópias ≈ 18% do tempo real; 16 × 16 ≈ 47%.

**Item 4a (modulação: som e ligações) — feito e aprovado pelo ouvido:**
- Fontes: LFO 1 e 2 (Seno, Tri, Serra ↑, Serra ↓, Quad, S&H; Rate 0,02–40 Hz;
  modo Retrig = por nota, Livre = um só para todas, rodando sempre) e ENV 2 e 3 (ADSR).
- Destinos: WT Pos, Detune, Width, Cutoff, Reso. A modulação soma na posição do knob
  (0 a 1); Cutoff na escala exponencial do knob. Quantidade de -100% a +100%.
- Cada voz calcula a modulação em pedaços de 32 amostras, com rampa entre pedaços
  e suavização de ~2 ms (LFO quadrado/S&H sem tique). Filtro modulado: coeficientes
  próprios da voz, interpolados. Quantidades mudam suavemente (~10 ms).
- Tela: fichas coloridas sempre visíveis (abaixo da fileira de voz). Ligar arrastando
  a ficha até o controle, ou tocando na ficha (arma) e depois nos controles.
  Lista de ligações em cada cartão de fonte (barra de quantidade + ✕).
  Bolinhas coloridas no canto dos controles ligados.
- Peso: 8 vozes × 8 cópias com 4 ligações ≈ 33% do tempo real (sem ligações ≈ 23%).

**Item 4b (visual da modulação ao vivo) — REMOVIDO em 27/09/2026 (pesava o celular; ver "Tela sem animações ao vivo"):**
- O motor manda ~30x/s os valores da nota mais recente (quanto cada destino está
  sendo modulado + fase/valor dos LFOs). Sem nota e sem LFO livre, avisa uma vez e para.
- Knobs: arco externo na cor da fonte (LFO: para os dois lados; ENV: para um lado)
  e ponto branco no valor modulado ao vivo. WT Pos: faixa colorida + ponto embaixo da barra.
- Desenhos ao vivo: onda na posição modulada do WT Pos, marcas do detune modulado,
  curva do filtro com Cutoff/Reso modulados, pontinho andando nos desenhos dos LFOs.
- Teclado e knobs toleram falha no "prender o ponteiro" (setPointerCapture).
- Testes do Claude usam a porta 8091 (`.claude/launch.json`); o `Iniciar.bat` segue na 8080.

**Arquivos:**
- `index.html`, `estilo.css` — a página e a aparência
- `principal.js` — liga o som, teclado, toques, abas e controles
- `processador-synth.js` — AudioWorklet: repassa mensagens e knobs ao motor em C++ (o "carteiro")
- `motor/motor.cpp` + `motor/compilar.bat` → `motor/motor.wasm` — motor em C++ (WebAssembly): TODO o som (gerente de vozes, vozes, 10 efeitos, volume, soft clipper, sorteios)
- `dsp/warp.js` — contas do Warp (Sync, Bend, PWM)
- `dsp/amostras.js` — prepara os sons gravados do One Shot (níveis sem chiado), antes de irem ao motor
- `dsp/filtro.js`, `dsp/ruido.js` — tipos de filtro/ruído e a fórmula da curva desenhada (as contas estão no motor.cpp)
- `dsp/lfo.js`, `dsp/modulacao.js` — listas de formas/fontes/destinos (as contas estão no motor.cpp)
- `interface/knob.js` — knob reutilizável (escalas e formatos de número)
- `interface/seletor.js` — seletor de número inteiro ‹ N ›
- `interface/modulacao.js` — fichas, arrastar/tocar para ligar, listas de ligações
- `interface/presets.js` — barra de presets, lista, salvar, apagar, exportar/importar
- `interface/janela.js` — janela por cima da tela (usada por presets e wavetables)
- `interface/piano-roll.js` — piano roll (tela cheia; a música toca no sequenciador do motor.cpp)
- `interface/medidor.js` — medidor de desempenho (caixinha no canto; liga nas Configurações)
- `interface/sons.js` — sons do One Shot: ruídos, importados, leitura dos arquivos e a lista
- `interface/wavetables.js` — lista de wavetables e botão Importar .wav
- `interface/armazem.js` — "armário" do aparelho (IndexedDB); `armazem-wavetables.js` e `armazem-sons.js` guardam nele
- `samples/` — sons gravados que vêm com o app (One Shot) + `lista.json`
- `importar-wav.js` — lê arquivos .wav e divide em ciclos (frames)
- `presets/` — presets que vêm com o app, como arquivos .synth (formato do Exportar):
  `presets/fabrica/` (de fábrica), `presets/usuario/` (seus, trazidos para o projeto) e
  `presets/lista.json` (categorias + ordem dos arquivos; todo .synth novo precisa entrar aqui)
- `interface/presets-projeto.js` — lê os .synth das pastas ao abrir o app
- `dsp/efeitos/modulaveis.js` — tabela dos knobs moduláveis dos efeitos, tipos da Saturação/Distorção
  e `tempoDoTamanho` do Reverb (os 10 efeitos estão no motor.cpp: F3a e F3b)
- `wavetable.js` — monta as wavetables (frames × níveis anti-aliasing)
- `visualizacao.js` — desenha a onda, o envelope e a curva do filtro
- `sw.js` + `manifest.json` — app instalável que funciona sem internet (PWA)
- `servidor.ps1` + `Iniciar.bat` — servidor local para testar no computador (http://localhost:8080)

**Visual para celular deitado (iPhone 15 Pro) — feito e aprovado no aparelho:**
- Prioridade: celular DEITADO, sem rolagem em nenhuma aba. Celular em pé continua
  funcionando (com rolagem permitida).
- Regras do layout deitado (`@media (orientation: landscape) and (max-height: 500px)`):
  barra de cima numa linha; abas + fichas de modulação (sempre visíveis) numa linha;
  teclado ~22% da altura; os desenhos (onda, filtro, envelopes, LFO) encolhem para o
  resto caber; só as listas de ligações rolam; explicações de opções escondidas.
- Aba Global (ajustes do synth todo): cartão Voz (Mono/Poly, Vozes, Legato) +
  espaços reservados para Glide e Qualidade (taxa de amostragem / qualidade do som).
  O botão "Mod" foi removido (as fichas cabem sempre).

**Glide (portamento) — feito e aprovado no iPhone (Mono e Poly):**
- Aba Global, cartão Glide: knob Tempo (0 = desligado, até 2 s) + chave "Sempre".
- Tempo igual para qualquer intervalo; escorrega em semitons (linear na escala musical).
- Por padrão só com notas emendadas (alguma tecla ainda segurada); "Sempre" = toda vez.
- Mono: escorrega de onde o som está (inclusive no meio de outro glide) e volta ao
  soltar a nota de cima. Poly: a nota nova escorrega a partir da última nota tocada.
- Cada voz guarda a altura em semitons (`altura`, `alturaAlvo`, `passoGlide`) e anda
  por pedaço de 32 amostras. Medido: glide de 200 ms passa por ~311 Hz na metade (A3→A4).
- Medido: 852×340 (Safari) e 852×393 (instalado) sem rolagem e sem cortes.
- Margens da ilha/câmera: `viewport-fit=cover` + `env(safe-area-inset-*)`.
- PWA básico: `manifest.json`, ícones em `icones/`, metas da Apple → "Adicionar à
  Tela de Início" abre em tela cheia (ganha ~50 px de altura).

**Item 5a (Delay + Reverb) — feito e aprovado no iPhone:**
- Efeitos no motor (`dsp/efeitos/`), depois das notas somadas, em estéreo:
  [Distorção → Chorus: 5b] → Delay → Reverb → volume geral → limitador.
- Os efeitos rodam mesmo sem notas (caudas terminam) e "dormem" quando silenciam.
  Desligar: para de entrar som novo, a cauda termina naturalmente.
- Mix: até 50% o original fica cheio; de 50% a 100% ele some (`ganhosMix`).
- Delay: até 2 s, Feedback até 95% (ecos sempre somem), repetições perdem agudo (~6 kHz),
  Ping-pong. Mudar o Tempo: transição de 50 ms entre o eco antigo e o novo (sem "zzzp").
- Reverb: FDN de 8 linhas + 4 difusores; Tamanho = tempo da cauda (0,3 a 8 s),
  Brilho = abafamento (1,5 a 16 kHz); tira graves < ~120 Hz da entrada.
- Medido: ecos caem 8 dB por repetição com Feedback 40%; ligar/desligar sem estalo;
  8 vozes × 8 cópias: 24% → 26% com delay + reverb.

**Item 5b (Distorção + Chorus) — feito e aprovado no iPhone. Item 5 (Efeitos) completo.**
- Cadeia completa: Distorção → Chorus → Delay → Reverb.
- Distorção (`dsp/efeitos/distorcao.js`): Suave (tanh), Dura (corte), Válvula
  (assimétrica + filtro que tira o desvio DC). Anti-aliasing: 2x oversampling (filtro
  meia-banda de 31 coeficientes, só os não-zero são calculados) + ADAA de 1ª ordem.
  Volume compensado (máx. ~+3 dB com Drive 100%). O original é atrasado 15 amostras
  (sempre, mesmo dormindo) para alinhar com o distorcido sem estalo.
  Medido: aliasing em A7 com Drive 100% ≈ -44 a -48 dB (sem proteção: -24 dB); custo ~5%.
- Chorus (`dsp/efeitos/chorus.js`): 2 cópias por lado, atraso base 12 ms ± até 6 ms,
  defasadas 1/4 de ciclo (esq. = seno, dir. = cosseno). Rate 0,05–5 Hz. Custo ~1%.
- 8 vozes × 8 cópias com os 4 efeitos: ~33% do tempo real (sem efeitos: ~24%).

**Item 6a (Presets) — feito e aprovado:**
- Barra de cima: [‹] Nome * [›] [Salvar] no lugar do título. "*" = som mexido e não salvo.
  Tocar no nome abre a lista por categoria (Início, Baixo, Lead, Pad, Pluck, Keys, FX, Outros).
- Preset = o "som": parametros, opcoes, fontes, ligacoes, efeitos (sem volume geral e oitava).
  Carregar mescla o preset em cima do som inicial (SOM_PADRAO): presets antigos continuam
  funcionando quando surgirem controles novos.
- 10 de fábrica em `presets-fabrica.js` (só descrevem o que muda em relação ao Init);
  não podem ser apagados nem substituídos.
- Os do usuário ficam no aparelho (localStorage `mysynth.presets.v1`); iPhone: app instalado
  e Safari guardam separado; limpar dados do Safari apaga. Exportar/Importar (.json).
  Importar renomeia nomes repetidos ("Nome (2)").
- Tela acompanha ao carregar: knobs/seletores têm `ler` + `sincronizar()`; botões ficam na
  lista `sincronizadores`. Novo controle = dar `ler` ao knob ou registrar o sincronizador.

**2 filtros com rotas — feito e aprovado:**
- O filtro antigo virou o Filtro 1 (mesmos nomes: cutoff, resonancia, filtroLigado,
  filtroTipo); Filtro 2 = cutoff2, resonancia2, filtro2Ligado, filtro2Tipo. Os dois são
  destinos de modulação ("Cutoff 1/2", "Reso 1/2").
- Rotas por fonte (`rotaOsc`, `rotaRuido`): 'f1', 'f2', 'f12' (1 → 2), 'f21' (2 → 1).
  Botão de rota no OSC A (ao lado do WT Pos) e no Ruído; tocar troca.
- Na voz: cadeias de filtro por rota, cada etapa com memória própria; oscilador e ruído em
  buffers separados; grupos por bloco (mesma rota = um grupo). Filtro desligado não calcula.
- Padrão: tudo em F1 e F2 desligado → presets antigos soam iguais.
- Peso 8×8: sem filtro 22%, F1 26%, F1→F2 31%, osc F1 + ruído F2 33%.

**Ruído + arquivo .synth — feito e aprovado:**
- Ruído (`dsp/ruido.js`), um gerador por voz (semente diferente por voz): White, Pink
  (Paul Kellet, -3 dB/oitava), Brown (-6 dB/oitava); volumes medidos e igualados (~0,35 RMS).
  Somado ao oscilador ANTES do filtro e do ENV 1. Nível = parâmetro `ruido` (0–1), também
  destino de modulação ('ruido'); opções `ruidoLigado` e `ruidoTipo`. Rampa suave ao ligar.
- Aba OSC com 4 colunas: OSC A (1,35) · OSC B · OSC C · Ruído (0,8).
- OSC A: botão On/Off (opção `oscLigado`) no cabeçalho e knob Nível (parâmetro `nivelOsc`,
  destino de modulação 'nivelOsc' = tremolo). Rampa suave; desligado não é calculado
  (8×8: 21% → 15%). Desligado + Ruído ligado = sons só de ruído.
- Presets exportados como `mysynth-presets.synth` (JSON por dentro, tipo octet-stream para o
  navegador não trocar a extensão). Importar aceita qualquer arquivo e confere o conteúdo
  (.synth e .json antigos).

**Item 6b (mais wavetables + seletor) — feito e aprovado:**
- `wavetable.js` reescrito: frames descritos por harmônicos (a = cosseno, b = seno) e
  montados com FFT (rápido: < 50 ms por tabela). `harmonicosDeAmostras()` faz o caminho
  inverso (onda → harmônicos): base para importar .wav na 6c.
- Catálogo `WAVETABLES` (montadas na 1ª vez que são pedidas): Básica (4), PWM (8, pulso
  50%→5%), Harmônicos (8, 1→256 harmônicos), Formante (5, vogais A E I O U, formantes
  calculados para ~110 Hz), Sync (8, razão 1×→6×). Todas do zero, por fórmula.
- Cada tabela tem `atalhos` próprios e, se tiver, `nomesFrames`.
- A wavetable é `opcoes.wavetable` (entra nos presets). Seletor ‹ Nome › no cabeçalho do OSC A.
- Troca com nota tocando: o motor abaixa as notas (~3 ms), troca e sobe (sem estalo).
- Celular deitado: OSC A = [A ‹ wavetable ›] / desenho / WT Pos / unison (atalhos escondidos).
- Medido: chiado em C7 entre -85 e -101 dB nas 5 tabelas.

**Efeitos E4b (Phaser + Flanger) — feito, em teste. Upgrade dos efeitos completo (9 efeitos).**
- `dsp/efeitos/phaser.js`: 6 filtros passa-tudo de 1ª ordem em série por lado, LFO seno.
  Rate 0,02–10 Hz, Depth (100% = ±2 oitavas), Freq (centro, 100 Hz–4 kHz), Feedback 0–90%,
  Stereo (0 = lados iguais, 100% = LFO da direita meio ciclo adiantado), Mix. Coeficientes
  recalculados a cada 16 amostras e em linha reta entre eles.
- `dsp/efeitos/flanger.js`: atraso curto balançando (seno) em escala de oitavas: centro Delay
  0,5–10 ms, Depth 100% = de 1/4 a 4× o Delay (mínimo 3 amostras); leitura cúbica (Hermite);
  Feedback -95% a +95%; Stereo e Mix como no Phaser. O som entra na memória com rampa ao ligar
  (sem isso havia um tique 2 ms depois de ligar).
- Os dois: Mix "em cruz" (`ganhosCruzados`: 50% = metade/metade, buracos mais fundos; 100% = só
  efeito) e o efeito é multiplicado por √(1 − feedback²) (volume médio igual com Feedback).
  Dormem desligados.
- Cadeia: Saturação → Distorção → EQ → Compressor → Phaser → Flanger → Chorus → Delay → Reverb.
- Página "Espaço" com 5 cartões (Phaser, Flanger, Chorus, Delay, Reverb), ~148 px cada a 852 px.
- Medido: desligados = som igual; Phaser parado em 800 Hz com Mix 50% → buraco de -155 dB em
  800 Hz (e em ~200 Hz e ~3,2 kHz); ruído com Mix 100%: mesmo volume com Feedback 0/50/90%;
  Feedback -95% estável; ligar/desligar sem estalo; peso: Flanger ~2%, Phaser ~0,6%;
  852×340, 852×393 e em pé sem rolagem.

**Efeitos E4a (EQ 3 bandas) — feito, em teste:**
- `dsp/efeitos/eq.js`: 3 biquads (receitas de R. Bristow-Johnson) em série, estéreo: prateleira
  de graves em 150 Hz, sino no Médio (Freq 200 Hz–8 kHz, Q 0,3–5), prateleira de agudos em 5 kHz;
  ganhos ±15 dB e Saída ±12 dB. Ajustes suavizados por bloco (~20 ms; Freq/Q na escala
  multiplicativa) e coeficientes recalculados só quando mudam. Dorme desligado; tudo em 0 = igual.
- Cadeia: Saturação → Distorção → EQ → Compressor → Chorus → Delay → Reverb.
- Página "Cor" com 4 cartões (Saturação, Distorção, EQ, Compressor), 188 px cada a 852 px.
- Medido (impulso): tudo 0 = 0 dB; Grave +12 → +11,5 dB em 40 Hz, +6 em 150 Hz, 0 em 1 kHz;
  Médio +10 em 1 kHz = +10 dB (Q 5: +1,8 dB a 1/3 de oitava); Agudo -12 → -11,6 dB em 15 kHz.

**Efeitos E3 (Saturação + páginas na aba FX) — feito, em teste:**
- `dsp/efeitos/saturacao.js`: tipos Fita (x − x³/3, depois plano em ±2/3), Válvula (tanh
  assimétrica, bias 0,25 + tira DC), Transistor (x/√(1+x²)); Drive 1×–6×, Tom (1 = aberto; até
  ~1,5 kHz), Mix. Taxa dobrada (meia-banda) + ADAA; compensação: sinal de 0,5 sai com 0,5.
  Primeiro da cadeia: Saturação → Distorção → Compressor → Chorus → Delay → Reverb.
  Como a Distorção, atrasa o som original 15 amostras SEMPRE (0,3 ms; ligar/desligar sem pulo).
- Aba FX em 2 páginas: "Cor" (Saturação, Distorção, Compressor) e "Espaço" (Chorus, Delay,
  Reverb). Cartões com `data-pagina`; `.modulos-fx[data-pagina-atual]` esconde a outra página;
  colunas automáticas (os cartões visíveis dividem a largura). Deitado: botões das páginas numa
  faixa de 52 px à esquerda; em pé/computador: em cima. `botoesDeTipo()` no principal.js.
- Medido: com a Saturação desligada, o som = motor antigo atrasado 15 amostras (diferença só
  nas rampas do início, que ficam "gravadas" nas caudas do Delay/Reverb e no Chorus: normal);
  chiado em C7 com Drive 100%: Fita -56, Válvula -62, Transistor -60 dB; 852×340/393 e em pé ok.

**Efeitos E2 (Compressor) — feito, em teste:**
- `dsp/efeitos/compressor.js`: estéreo ligado (mesma redução nos 2 lados), detector de pico,
  joelho suave de 6 dB. Threshold (-40–0 dB, padrão -18), Ratio (1–20, padrão 4), Attack
  (0,1–100 ms), Release (10 ms–1 s), Ganho (-12 a +24 dB) por cima da compensação automática
  (metade da redução que um som em 0 dB teria), Mix (paralelo, `ganhosMix`). Dorme desligado.
- Cadeia: Distorção → Compressor → Chorus → Delay → Reverb.
- (Medidor REMOVIDO em 27/09/2026.) Medidor: o motor mandava `{ tipo: 'compressor', reducao }` ~30×/s acordado
  (maior redução do período) e 0 quando dorme; a tela mostra barra laranja (0–20 dB) + número.
- Aba FX: 5 cartões lado a lado (`.modulos-fx`, 160 px cada a 852 px); chaves On/Off (antes
  "Ligado/Desligado"), botões e espaços mais justos no celular deitado. Em pé: 1 coluna.
- Medido: 0 dB de entrada, -18 dB/4:1 → -13,2 dB sem compensação (conta: -13,5) e -6,5 dB com
  a compensação automática; medidor mostra ~-12 a -15 dB tocando e volta a 0 ao desligar;
  852×340/393 e em pé sem cortes.

**Efeitos E1 (knobs novos nos 4 efeitos) — feito, em teste:**
- Distorção: Tom (`tom`, 1 = aberto; menos = passa-baixas até ~800 Hz no distorcido) e Low Cut
  (`lowcut`, antes de distorcer, 20 Hz = desligado).
- Chorus: Delay (`atraso`, 5–30 ms, padrão 12 ms, anda suave), Feedback (`feedback`, 0–90%:
  com Delay curto vira flanger), Width (`width`).
- Delay: Low Cut (`lowcut`, 20 = desligado) e High Cut (`highcut`, padrão 6 kHz = o fixo de
  antes) nas repetições; Width dos ecos.
- Reverb: Pre-delay (`predelay`, 0–200 ms), Low Cut (`lowcut`, padrão 120 Hz = o fixo de antes),
  Width da cauda.
- `dsp/efeitos/comum.js`: `coefPolo()` (filtro de 1 polo) e `aplicarWidth()` (meio/lados).
  Valores iniciais = som de antes; Width 100%, Low Cut 20 Hz e Tom aberto nem são calculados.
- Tela: knobs em até 2 linhas de 3 por cartão (`[data-knobs-efeito]`). 852×340/393 e em pé ok.
- Medido: os 4 efeitos ligados com os valores iniciais = motor antigo (diferença 0); Reverb
  Width 0 = cauda mono; Pre-delay 150 ms = silêncio até ~150 ms; Delay Low Cut 800 Hz: 2º eco
  -8 dB, 3º -10 dB; Chorus Feedback 90% estável; Tom 0 escurece a Distorção.

**PWA completo (funciona sem internet) — feito e aprovado (Android, app instalado pelo Chrome):**
- `sw.js` (service worker, registrado no principal.js): na instalação guarda os arquivos do app
  (lista ARQUIVOS) + todos os presets de `presets/lista.json`. A cada pedido: REDE PRIMEIRO
  (até 3 s) e atualiza a cópia; sem rede, usa a cópia. Assim, com internet sempre vem a versão
  nova (bom para a fase de testes); sem internet abre a última versão aberta.
  Arquivo novo no app: colocar na lista ARQUIVOS do sw.js (senão só é guardado quando usado).
  Mudança grande de guardar: trocar o nome da GAVETA ('mysynth-arquivos-v1' → v2).
- `manifest.json` ganhou "id". Ícones 192 e 512 (512 também "maskable").
- Medido (servidor desligado): app abre, 11 presets na lista, motor de som liga.

**Warp W2 (FM entre osciladores) — feito e aprovado:**
- Modos novos no Warp: 'fmA', 'fmB', 'fmC' (cada oscilador mostra só os outros dois: "FM ← B").
  Modulação de FASE (como DX7/Serum): leitura = fase + índice × som do modulador; índice =
  Warp × 2 ciclos (`INDICE_FM_MAXIMO`). O knob Warp (e o destino "Warp A/B/C") é a força.
- Modulador = o outro oscilador (wavetable, WT Pos e afinação DELE, uma cópia sem unison),
  calculado 1× por nota em taxa dobrada (`prepararModulador`, fase recomeça em 0 a cada nota)
  e usado por todas as cópias de unison. Funciona mesmo com o modulador em Off.
- Versão da onda da portadora escolhida pela aceleração 1 + 2π·índice·razão (FM forte deixa a
  portadora com menos harmônicos, como um seno — é o normal do FM).
- Desenho: um ciclo da portadora empurrado pelo modulador na razão das alturas.
- Medido: B em Oct +1 (2:1) → componentes em 220, 660, 1100, 1540 Hz e nada em 440 (-135 dB);
  chiado até 15 kHz entre -78 e -101 dB (só 2:1 no máximo em C7: -48 dB); peso 8×8 com FM ~57%
  (Bend ~47%, sem Warp ~19%); presets antigos idênticos.

**Ruído: One Shot, Track, Pitch e "1 ruído" — feito e aprovado:**
- `dsp/ruido.js`: o ruído virou "sample" (estilo Serum): o motor monta UMA vez um trecho de 4 s
  por tipo (White/Pink/Brown, mesmo gerador de antes) com emenda suave (fim → começo, mistura
  de 4096 amostras; medido: salto na volta menor que um salto normal do Brown). A voz toca o
  trecho com interpolação na velocidade 2^(semitons/12).
- Opções: `ruidoModo` ('loop' | 'oneshot'), `ruidoDuracao` (One Shot, 5 ms–2 s até -60 dB),
  `ruidoTrack` (a cor acompanha a nota; base C4 = velocidade normal), `ruidoPitch` (±24 st),
  `ruidoUnico` (padrão true: acordes com um ruído só — a voz da nota mais recente é a "dona",
  `ruidoDona` no motor; as outras somem em ~5 ms).
- One Shot: nota nova (com ataque) recomeça o trecho do início (todo ataque igual); Loop recomeça
  de um ponto sorteado. Legato não recomeça.
- Tela (cartão Ruído): [‹ tipo ›][rota] / [Loop | One Shot] / knobs Nível, Duração (apagado em
  Loop), Pitch / chaves [Track] [1 ruído]. Cabe a 852×340, 852×393 e em pé.
- Medido: acorde de 4 notas com "1 ruído" = volume de 1 nota (-15,3 × -15,2 dB; sem ele,
  -9,2 dB); One Shot 100 ms: -24 dB no ataque, -80 dB em 100 ms; Track com Pink: brilho médio
  741 Hz (C2) → 4582 Hz (C6). Presets antigos com ruído: acordes agora com um ruído só (pedido)
  e o ruído vem do trecho (mesma cor, não idêntico amostra a amostra).
- Nos synths reais: Serum (oscilador de ruído com One Shot e keytrack) e Vital (sample com
  keytrack/loop) fazem parecido; "1 ruído no acorde" é menos comum (lá cada nota tem o seu).

**Warp W1 (Sync, Bend +, Bend −, PWM) — feito e aprovado:**
- `dsp/warp.js` (só contas, usado pelo motor e pelo desenho): lê a onda na posição
  faseWarp(fase). Sync = corre 1×–8× dentro do ciclo; Bend ± = curva k·f/(1+(k−1)·f) (k 1–8,
  só uma divisão por leitura); PWM = onda apertada em até 10% do ciclo, resto parado.
- Opções `warpModoOsc` (+B/C: 'nenhum', 'sync', 'bendMais', 'bendMenos', 'pwm') e parâmetro
  `warpOsc` (+B/C, 0–1), destino de modulação "Warp A/B/C" (índices 32–34).
- Motor: com Warp, o oscilador lê em taxa DOBRADA e volta com o filtro meia-banda
  (`dsp/meia-banda.js`, agora compartilhado com a Distorção); versão da onda escolhida como se
  a nota fosse "aceleração" × mais aguda. Troca de modo = "abaixa, troca e sobe" (como a
  wavetable; reenviar o mesmo modo não faz nada). Warp "nenhum" = conta de antes (idêntico).
- Tela: página Mais = linha "Warp ‹ Modo ›" + knobs Pan, Blend, Phase, Rand, Warp; o desenho
  mostra a onda deformada (ao vivo com modulação).
- Medido: presets antigos e Distorção idênticos; chiado até 15 kHz (Serra): Sync/Bend -46 a
  -99 dB; PWM limpo até C6 (-55 dB), no máximo em C7 -30 dB (resto do chiado fica entre 18 e
  22 kHz). Testado e descartado: 4× (não melhorava o audível e pesava o dobro) e escolher a
  onda pelo limite da taxa alta (chiava). Peso 8 notas × 8 cópias: sem Warp 19%, com Warp
  ~46–50%. Troca de modo com nota segurada sem estalo. Telas 852×340/393 e em pé sem cortes.

**Exportar um preset só — feito e aprovado:**
- Lista de presets: botão ⤓ em cada preset (inclusive os de fábrica) → baixa "<Nome>.synth"
  só com ele (+ wavetables importadas que ele usa). O botão do rodapé virou "Exportar todos
  os meus" (arquivo único `mysynth-presets.synth`). `baixarSynth()` em interface/presets.js.

**Osciladores: Pan, Blend, Phase, Rand + página "Mais" — feito e aprovado:**
- Pan (`panOsc`, -1 a 1, parâmetro suave) e Blend (`blendOsc`, 0 a 1, padrão 1 = todas as
  cópias iguais) + B/C; ambos destinos de modulação ("Pan A", "Blend B"...; índices 26–31).
  Phase (`faseOsc`, 0 a 1 = 0°–360°) e Rand (`randOsc`, padrão 1) + B/C são opções (valem no
  início da nota).
- Motor: início de cada cópia = Phase + Rand × sorteio da voz (o sorteio é o mesmo para os 3
  osciladores); aplicado no 1º bloco da nota (`fasesPendentes` na voz). Pan soma à posição
  de cada cópia no estéreo (potência igual). Blend: cópias do meio (1 se Unison ímpar, 2 se
  par) × cópias de fora com volume Blend × o do meio, potência total constante.
- Tela: o título do cartão ("A ⋯") é um botão que alterna a página Onda / Mais (Pan, Blend,
  Phase, Rand). Só tela, não vai no preset. Na página Mais a onda cresce (86 px a 852×340).
- Medido: presets antigos idênticos; Pan -1 = só esquerda (L 1,0 / R 0), 0,5 = 0,38/0,92;
  Blend 50% = cópias de fora -6 dB, 25% = -12 dB, 0% = somem, volume total igual;
  Rand 0% = notas idênticas com sorteios diferentes; Phase 90° = onda adiantada 1/4 de ciclo.

**Presets em pastas (.synth) — feito e aprovado:**
- `presets-fabrica.js` saiu; os 10 presets de fábrica viraram arquivos em `presets/fabrica/`
  (um .synth por preset, mesmo formato do Exportar; conferidos idênticos aos antigos).
- `presets/usuario/`: .synth seus levados para o projeto (vão junto no app publicado).
  Aparecem com a marca "meu", sem lixeira. LEIA-ME.txt explica como colocar.
- `presets/lista.json`: categorias + nomes dos arquivos de cada pasta (o site não lista pastas).
- Ao abrir, o app busca tudo em paralelo (espera antes as wavetables guardadas no aparelho,
  porque um .synth pode trazer wavetables importadas). Arquivo que falhar = recado na tela;
  sem a lista, o app funciona só com o Init.

**Consertos pequenos (24/09/2026) — feito e aprovado:**
- Celular em pé: a barra de cima volta a ter 2 linhas ([presets · Ligar som] / [oitava ·
  volume]). Causa: presets e volume com largura base 0 → tudo tentava caber numa linha e o
  volume saía da tela. Agora presets = `calc(100% - 110px)`, volume = 120 px de base;
  Ligar som e Salvar mais estreitos. Medido: 393 e 360 px sem rolagem lateral.
- Safari deitado (altura ≤ 360 px): barra de cima, abas e linhas do cartão do oscilador
  alguns px mais baixas → desenho da onda 22 → 42 px. App instalado (852×393) igual.

**Modulação da afinação (Oct, Semi, Fine) — feito e aprovado:**
- 9 destinos novos no fim de `DESTINOS_MOD`: oitavaOsc, semiOsc, fineOsc (+ B, C); nomes na
  lista "Oct A", "Semi B", "Fine C"... `DESTINOS_OSC` ganhou oitava/semi/fine.
- Faixa como nos knobs (100% = faixa toda: Oct 6 oitavas, Semi 24 semitons, Fine 200 cents).
  Oct e Semi em DEGRAUS (arredondados; decidido: opção A, estilo Serum); Fine contínuo.
  Motor: `OsciladorVoz.afinacao()` por pedaço; sem modulação = conta de antes (idêntico).
- Seletor ‹ N › aceita `destino`: linha colorida embaixo + número ao vivo na cor da fonte.
- Lista de ligações: Oct/Semi/Fine mostram a quantidade na própria medida ("+1 oct", "+7 st",
  "+25 ct") e a barra anda de 1 em 1 unidade (`MEDIDAS` em interface/modulacao.js). Ao ligar:
  Oct +1 oct, Semi +12 st, Fine +50 ct. Os outros destinos seguem em %.
- Medido: Semi com LFO quadrado ±7 pula direto 659 ↔ 294 Hz (nada parado em 440); Fine com
  LFO ±50 = 427,5 a 452,9 Hz; Oct com ENV 2 começa uma oitava acima e volta; presets idênticos.

**Android sem vibração ao segurar (25/09/2026) — em teste:** o Chrome vibrava no "toque longo"
(nota segurada). principal.js cancela o `touchstart` (e o `contextmenu`) em `#teclado, .knob,
.tela-onda, .seletor-numero, .ficha` (controles por pointer events, que continuam chegando).
Botões comuns e a barra de volume (nativa) ficam de fora.

**Soft clipper na saída, SEMPRE ligado (25/09/2026, pedido do dono) — em teste:**
- `dsp/clipper.js`, último passo do motor: volume geral (agora parâmetro `volume` do motor, a-rate,
  = barra² × 0,5; o GainNode e o AnalyserNode da tela saíram) → clipper → alto-falante.
- Curva: igual até -1 dB (0,891); acima, 0,891 + 0,109·tanh(excesso/0,109) (encosta em 0 dB).
  Taxa dobrada (`Interpolador`) + ADAA, mas só a CORREÇÃO (curva − reta) passa pelo caminho de volta;
  o som segue direto atrasado 15 amostras (0,3 ms). Abaixo de -1 dB: saída = entrada atrasada
  (medido: diferença zero). Trava final em ±1 (o filtro de volta "ondula" nas quinas: com serra
  +6 dB a correção passaria até +3,6 dB; a trava corta essa sobra). Chave interna `ligado` com rampa
  (só para testes; na tela não há chave — decisão do dono).
- Testado e descartado: ADAA na taxa normal (menos chiado e sem passar do teto, mas abafa o som
  todo: -2 dB em 10 kHz, média de 2 amostras); ADAA normal "só correção" (passava até +5,7 dB).
- Medido (chiado até 15 kHz, clipper × corte seco antigo): seno 440 +3 dB -107 × -91; seno 2637
  +10 dB -43 × -37; serra 880 +6 dB -43 × -39; serra 1760 +3 dB -39 × -35. Acorde 8 notas × U8
  no volume máximo: antes pico +9,3 dB (estourava), agora 0 dB. Peso: +2–3% (8×U8: 15,2% → 17,2%).
- Tela: o motor manda `{ tipo: 'clipper', pico }` ~30×/s enquanto passa de -1 dB; recado
  "Soft clipper segurando picos ~X dB acima do máximo..." quando passa 2 dB (no máximo a cada 6 s).
  Silêncio na saída por 4 blocos: o clipper nem roda.

**Limitador automático REMOVIDO (24/09/2026, pedido do dono) — substituído pelo soft clipper acima:**
- Caminho agora: motor → volume geral → saída (sem DynamicsCompressor e sem o ganho que
  desfazia o "makeup"). O volume nunca muda sozinho; passar de 0 dB distorce.
- O aviso ficou, mas mudou: "Som estourando: passou do máximo em ~X dB e pode distorcer..."
  quando o pico na saída passa de 0 dB (`vigiarSaida`, mesmo medidor, mesmos intervalos).
- Volume padrão 70% → 59% (25/09/2026, pedido do dono: -3 dB; ganho = barra² × 0,5).
  Com isso (pelos picos medidos): acorde de 4 notas com Unison 8 → pico ~0,87 (antes 1,22,
  estourava); 8 notas × Unison 8 ainda passa (~1,4).
- (Histórico abaixo: como era com o limitador.)

**Aviso do limitador — feito e aprovado (substituído pelo aviso de estouro acima):**
- Recado na tela ("Limitador agindo: ... abaixado ~X dB. Abaixe o Nível dos osciladores ou o
  Volume.") quando o som passa do limiar (-3 dB); no máximo um aviso a cada 6 s; some em 4 s.
- Como mede: um AnalyserNode logo ANTES do limitador (depois do volume geral), lido a cada
  50 ms (4096 amostras ≈ 85 ms, nenhum pico escapa). Só escuta, não muda o som.
- Por que não usar `limitador.reduction`: medido no Chrome, o DynamicsCompressor mostra
  ~-20 dB de redução em silêncio logo ao ligar e solta bem mais devagar que o "release" de
  0,1 s (> 1 s). Proposto trocar por um limitador próprio no motor; decidido manter o do
  navegador por enquanto (ideia guardada).

**Item 6d-3 (afinação por oscilador) — feito e aprovado. Item 6d (3 osciladores) completo.**
- Oct (-3 a +3) e Semi (-12 a +12) são opções (`oitavaOsc`, `semiOsc`, + B/C); Fine é parâmetro
  suave em centésimos (`fineOsc`, + B/C, -100 a +100). Motor: `ajustes.transposicao` =
  Oct×12 + Semi + Fine/100 (semitons), aplicada na frequência de cada oscilador.
- Proteção: cópia acima de 0,45 × taxa (~21,6 kHz) some suavemente (em vez de chiar) e o passo
  de leitura é limitado (nunca pula um ciclo). Ex.: C8 com Oct +3 = silêncio, sem chiado.
- Tela: linha "Oct ‹ 0 › Semi ‹ 0 › Fine ‹ 0 ›" em cada oscilador (números com sinal, ex.: +7).
  Seletor ganhou `pixelsPorPasso` (Fine: 2 px) e `formatar`, e toque duplo = valor inicial.
  Celular deitado: sem os botões ‹ › (arrastar no número); cartão com 5 linhas bem justo
  (onda 22 px a 852×340, 64 px a 852×393).
- Medido: A4 com Oct -1 = 220 Hz; Semi +7 = 659,2 Hz; Fine +50 = 452,9 Hz; presets antigos
  idênticos; 852×340, 852×393 e em pé sem cortes.

**Item 6d-2 (OSC B e C funcionando) — feito e aprovado (com a correção do volume por nota):**
- Os 3 osciladores são iguais: wavetable (fábrica ou importada), On/Off, Nível, WT Pos, rota
  de filtro, Unison/Detune/Width. B e C começam desligados (presets antigos soam iguais).
- Nomes: A sem letra (wtPos, detune, width, nivelOsc, wavetable, oscLigado, unison, rotaOsc);
  B/C com a letra (wtPosB, detuneC, nivelOscB, wavetableC, oscBLigado, unisonB, rotaOscC...).
  Destinos de modulação novos no FIM de `DESTINOS_MOD` (índices antigos não mudam);
  `DESTINOS_OSC` diz os índices de cada oscilador. Nomes na lista: "WT Pos A/B/C", "Nível A"...
- Motor: cada oscilador tem `ajustes` (tabela, unison, ligado, nivel, ganho, rota) enviados às
  vozes. Mensagem `wavetable` tem `osc: 'A'|'B'|'C'`. Troca de wavetable: ganho 0 só naquele
  oscilador (desce em ~5 ms), troca quando todas as notas estão em silêncio, volta.
- Voz: "caixas" por rota (f1, f2, f12, f21): cada fonte soma o som na caixa da sua rota e só as
  caixas usadas passam pelos filtros. Oscilador desligado não calcula nada.
- Tela: cartões com `data-osc="A|B|C"` e peças `data-wt-nome`, `data-tela-onda`, `data-wt-pos`,
  `data-knobs-osc`...; `montarOscilador()` no principal.js liga tudo. Uma janela de wavetables
  para os 3 (`abrir(osc)`, título "Wavetables · OSC B"). Aba OSC: 4 colunas 1 : 1 : 1 : 0,8.
  Oscilador desligado = desenho apagado.
- Medido: presets antigos idênticos ao motor antigo (diferença 0 com sorteio fixo); B e C
  idênticos ao A com os mesmos ajustes; troca de wavetable no B sem estalo e o A não baixa.
  Peso 8 notas × 8 cópias: 1 oscilador ≈ 22%, 3 osciladores ≈ 40%.
  852×340 e 852×393 sem rolagem; cada cartão ~213 px de largura.
- Achado (já existia antes): celular em pé, a barra de volume passava ~30 px da tela
  (rolagem lateral) — corrigido em "Consertos pequenos" (abaixo).
- Correção (volume diferente a cada nota com A + B): o ponto de início das cópias era sorteado
  separado por oscilador; na mesma altura, as ondas somavam ou se cancelavam conforme a sorte
  (variação medida: 6 dB). Agora a voz faz UM sorteio por nota (`fasesSorteadas`) e os 3
  osciladores usam os mesmos pontos → variação 0 dB. Presets antigos seguem idênticos.

**Item 6d-1 (arrumação: oscilador separado da voz) — feito e aprovado (presets iguais):**
- `dsp/oscilador-voz.js` (classe `OsciladorVoz`): cópias de unison, WT Pos, nível e as suas
  somas (somaE/somaD); recebe os índices de modulação dele (wtPos, detune, width, nivel).
  A voz tem `oscA` e chama `processarPedaco()` a cada pedaço de 32 amostras.
- Medido: som idêntico ao anterior (diferença 0 amostra a amostra em 5 cenários, com o
  sorteio de fases fixado); peso igual (8×8 com filtro ≈ 20%).
- Teste A/B: cópia do motor antigo em `_antigo/` (fora do Git, via .git/info/exclude).

**Item 6c-3 (wavetables junto no .synth) — feito e aprovado. Item 6c completo.**
- Exportar presets leva as importadas que eles usam: arquivo versão 2 =
  { app, versao, presets, wavetables: [{ nome, tamanho, amostras (Float32 em base64) }] }.
  Uma tabela de 8 frames ≈ 90 KB no arquivo (64 frames ≈ 700 KB). Sem indentação no JSON.
- Importar: tabela nova entra e é guardada; igual (mesmo nome e mesma onda) não duplica;
  mesmo nome com onda diferente entra como "Nome (2)" e os presets do arquivo são ajustados.
  Arquivos .synth/.json antigos (versão 1) continuam valendo.
- `presets.js` continua genérico: recebe `extrasExportar` e `receberExtras` (ligados no principal.js).

**Item 6c-2 (wavetables importadas guardadas no aparelho) — feito e aprovado:**
- `interface/armazem-wavetables.js`: IndexedDB (banco 'mysynth', gaveta 'wavetables', chave =
  nome). Guarda só os ciclos usados (≤ 64, ~0,5 MB por tabela); montagem anti-chiado na hora
  de usar. Pede `navigator.storage.persist()` ao guardar.
- Ao abrir o app, `carregarWavetablesGuardadas()` põe as guardadas no catálogo (montagem
  preguiçosa). "Minhas" em ordem alfabética. 🗑 apaga (com confirmação); se era a que estava
  tocando, volta para a Básica.
- Preset com importada que não existe no aparelho → abre com a Básica + recado
  (`mostrarRecado()` em `interface/janela.js`: bolha que some sozinha, não empurra o layout).
- Falha ao guardar (ex.: janela anônima): a tabela funciona até fechar, com aviso.
- iPhone: o Safari pode apagar dados de sites não usados por ~7 dias; o app instalado
  na Tela de Início não tem esse limite. Backup completo virá na 6c-3 (junto no .synth).

**Item 6c-1 (importar wavetable .wav) — feito e aprovado:**
- Tocar no nome da wavetable (OSC A) abre a lista: Fábrica, Minhas (importadas) e
  "Importar .wav". As setas ‹ › passam por todas.
- `importar-wav.js` (só contas): lê PCM 8/16/24/32 bits e float 32/64; estéreo vira mono.
  Tamanho do ciclo: marca "clm " do Serum ("<!>2048") → múltiplo de 2048 → arquivo curto
  (até 8192 pontos) = ciclo único (ex.: 600 pontos) → senão, aviso (sample comum fica p/ depois).
- `wavetable.js`: `harmonicosDeCiclo()` (qualquer tamanho, sem esticar a onda),
  `criarWavetableDeCiclos()` (volume ajustado pela tabela inteira), `registrarImportada()`,
  `listaWavetables()`. Máximo 64 frames (tabelas maiores: frames espalhados por igual).
  Id das importadas = 'wav:' + nome; mesmo nome substitui. Id desconhecido → Básica.
- Por enquanto as importadas somem ao fechar o app (guardar = 6c-2; ir junto no .synth = 6c-3).
- A janela virou módulo próprio (`interface/janela.js`), usada por presets e wavetables.
- Medido: 256 frames de 2048 → ~40 ms para montar; chiado em C7/C8 entre -89 e -100 dB.

**Teclado do computador — feito:**
- Padrão FL Studio, pela posição da tecla (`evento.code`, funciona em ABNT e americano).
  Desde 25/09/2026 (pedido do dono, testado e aprovado): Z X C V B N M (+ S D G H J) = a 1ª oitava da tela (Z = 1º C);
  Q W E R T Y U I O P [ ] (+ 2 3 5 6 7 9 0 =) = a oitava seguinte; ", L ." repetem C/C#/D da
  linha do Q. Nenhuma tecla toca abaixo do 1º C da tela. Botões de oitava mudam tudo junto.
- Segurar não repete; Ctrl/Cmd/Alt e campos de texto são ignorados; perder o foco da
  janela solta tudo; trocar de oitava com tecla apertada não deixa nota presa.
- Letras aparecem nas teclas da tela só em telas com mouse (`@media (hover: none)` esconde).

**Online (GitHub Pages) — no ar desde 23/09/2026:**
- Endereço: https://jjsantosyt-byte.github.io/MySynth/
- Repositório público: https://github.com/jjsantosyt-byte/MySynth (branch `main`, pasta raiz).
- Publicar = commit + `git push`; o Pages atualiza sozinho em ~1 minuto.
- Commits usam o e-mail "fantasma" do GitHub (333051203+jjsantosyt-byte@users.noreply.github.com);
  o histórico foi reescrito para tirar o e-mail pessoal. Nunca usar o e-mail pessoal no Git.

**Pendências:**
- Testar no celular: som, peso (acordes + unison) e latência.
- Visualização em perspectiva (frames empilhados) fica para a fase de aparência.
- Próximo: item 6 (presets e wavetables próprias).
