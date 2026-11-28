// interface/piano-roll.js
// Piano roll (o começo do "DAW"): uma tela cheia, aberta pelo botão da barra de cima.
//   - Barra de cima: ‹ Synth (volta aos knobs e PARA a música), Play, Stop e BPM.
//   - Embaixo: as teclas do piano em pé (esquerda), a régua com os tempos (em cima) e a grade
//     com as notas. A linha verde mostra onde a música está (é a única coisa que se mexe).
// A música toca DENTRO do motor de som (motor.cpp, "Sequenciador"): ele dispara cada nota na
// amostra exata, sem depender da tela. A tela só manda as notas, o BPM e Play/Stop, e calcula
// sozinha onde desenhar a linha (o motor avisa onde a música estava num instante do relógio).
// Decisão do dono: o loop só toca com esta tela aberta (sair dela para a música).
// (P3a: a grade tem as 128 notas e a tela mostra um pedaço dela — a "vista". Para andar:
//  1 dedo arrastando na grade rola para todos os lados (tocando ou parado); 2 dedos rolam e
//  dão zoom; 1 dedo na régua rola para os lados; no PC, rodinha = rolar e Ctrl + rodinha =
//  zoom. Tocar/deslizar nas teclas do piano toca as notas (igual ao teclado do synth).
//  P3b: tocar rápido no vazio cria nota; arrastar uma nota move/estica; toque duplo apaga.
//  P3c: Desfazer próprio (botão e Ctrl+Z) e a música guardada no aparelho.
//  Como nas DAWs (pedido do dono): a grade tem 64 compassos para rolar e o LOOP É AUTOMÁTICO:
//  vai até o fim do compasso da última nota (mín. 1 compasso). A parte depois do loop fica
//  mais escura.)

import { criarSeletor } from './seletor.js';
import { icone, botaoComIcone } from './icones.js';

const TEMPOS_POR_COMPASSO = 4; // 4/4
const AREA_COMPASSOS = 64; // tamanho da grade para rolar
const AREA_TEMPOS = AREA_COMPASSOS * TEMPOS_POR_COMPASSO;
const ZOOM_MAX_COMPASSOS = 16; // menos zoom possível: 16 compassos na tela
const CHAVE_GUARDADO = 'mysynth.pianoroll.v1'; // a música fica guardada no aparelho (localStorage)
const MAX_DESFAZER = 50;
const MAX_NOTAS = 2048; // (o mesmo limite do motor)
const DIVISOES = 4; // linhas da grade por tempo (semicolcheias)

// Cada nota: [início, duração, nota MIDI], em tempos (1 = uma semínima).
// Grade (onde as notas "grudam"): tamanho do passo em tempos (0 = Off, solto)
const GRADES = [
  [1, '1/4'],
  [0.5, '1/8'],
  [0.25, '1/16'],
  [0, 'Off'],
];
const DURACAO_MIN_LIVRE = 1 / 16; // menor nota com a grade em Off (em tempos)
const TOQUE_DUPLO = 350; // ms entre 2 toques na mesma nota = apagar
const OUVIR_AO_CRIAR = 250; // ms que a nota soa quando é criada

// A grade: as 128 notas MIDI (as mesmas que o motor aceita)
const NOTA_MIN = 0;
const NOTA_MAX = 127;
const TOTAL_NOTAS = NOTA_MAX - NOTA_MIN + 1;
const REGUA = 20; // altura da régua (px)
const LINHA_MIN = 10; // altura de cada linha de nota (px): zoom em pé
const LINHA_MAX = 44;
const LINHA_PADRAO = 18;
const TEMPO_MAX = 480; // zoom para os lados: no máximo 480 px por tempo (a mínima: a música inteira cabe)
const ARRASTO = 8; // px: o dedo mexeu mais que isso na grade = está rolando (menos = é um toque)
const ARRASTO_NOTA = 5; // px: mexeu mais que isso numa nota = está arrastando (menos = é um toque)

const NOMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const ehPreta = (nota) => [1, 3, 6, 8, 10].includes(nota % 12);
const nomeNota = (nota) => NOMES[nota % 12] + (Math.floor(nota / 12) - 1);

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

// opções:
//   obterSynth(): o AudioWorkletNode do motor (ou null se o som ainda não ligou)
//   obterContexto(): o AudioContext (relógio do som)
//   ligarSom(): liga o som (Promise) — o Play liga o som se precisar
//   garantirSom(): religa o áudio se o sistema pausou
// Lê a música guardada no aparelho, conferindo tudo (dado estranho = ignorado). Sem nada: null.
function lerGuardado() {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE_GUARDADO));
    if (!d || typeof d !== 'object') return null;
    const inteiro = (v, min, max, padrao) =>
      Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : padrao;
    const notas = (Array.isArray(d.notas) ? d.notas : [])
      .filter(
        (n) =>
          Array.isArray(n) &&
          Number.isFinite(n[0]) && n[0] >= 0 && n[0] < AREA_TEMPOS &&
          Number.isFinite(n[1]) && n[1] > 0 &&
          Number.isInteger(n[2]) && n[2] >= 0 && n[2] <= 127
      )
      .slice(0, MAX_NOTAS)
      .map((n) => [n[0], Math.min(n[1], AREA_TEMPOS - n[0]), n[2]]);
    const grade = GRADES.some(([passo]) => passo === d.grade) ? d.grade : 0.25;
    return { notas, bpm: inteiro(d.bpm, 20, 300, 120), grade };
  } catch {
    return null; // (sem permissão / JSON quebrado)
  }
}

export function criarPianoRoll({ obterSynth, obterContexto, ligarSom, garantirSom }) {
  const guardado = lerGuardado();
  let notas = guardado?.notas ?? []; // sem nada guardado: começa vazio (decisão do dono)
  // Tamanho do loop (em tempos): AUTOMÁTICO, até o fim do compasso onde a última nota termina
  // (mín. 1 compasso). Ex.: a última nota acaba no meio do compasso 3 = loop de 3 compassos.
  function comprimento() {
    let fim = 0;
    for (const n of notas) fim = Math.max(fim, n[0] + n[1]);
    const compassos = Math.max(1, Math.ceil(fim / TEMPOS_POR_COMPASSO - 1e-9));
    return compassos * TEMPOS_POR_COMPASSO;
  }
  let grade = guardado?.grade ?? 0.25; // passo da grade em tempos (padrão 1/16; 0 = Off)
  let ultimaDuracao = 1; // nota nova nasce com o tamanho da última nota mexida (começa: 1 tempo)
  let notaAtiva = null; // a nota que o dedo está arrastando (desenhada com contorno)
  let ultimoToque = null; // { nota, quando }: para o toque duplo que apaga
  const historico = []; // Desfazer: "fotos" das notas de antes de cada mudança
  let esperaGuardar = 0; // (o seletor do BPM já chama guardar() ao nascer)
  let bpm = guardado?.bpm ?? 120;
  let tocando = false;
  let relogio = null; // { posicao, tempo, bpm }: onde a música estava num instante do relógio
  let synthComNotas = null; // o motor que já recebeu as notas
  let quadro = 0; // requestAnimationFrame da linha que anda
  let geometria = null;
  let acesas = ''; // teclas acesas (as notas tocando agora), para só redesenhar quando mudam
  let cores = null;
  let pedido = 0; // desenho pedido para o próximo quadro (junta vários pedidos num desenho só)
  // A vista (o pedaço da grade que aparece):
  //   x = o tempo que fica na borda esquerda da grade; pxTempo = pixels por tempo (zoom de lado)
  //   y = quantos px da grade inteira ficaram para cima (0 = nota mais aguda no topo)
  //   linha = altura de cada nota em px (zoom em pé). y null = centralizar nas notas ao desenhar.
  const vista = { x: 0, pxTempo: 0, y: null, linha: LINHA_PADRAO };

  // ---------- Montagem ----------
  const tela = criar('section', 'piano-roll');
  tela.hidden = true;
  tela.setAttribute('role', 'dialog');
  tela.setAttribute('aria-label', 'Piano roll');

  const barra = criar('div', 'pr-barra');
  const voltar = criar('button', 'botao pr-voltar');
  voltar.innerHTML = `${icone('esquerda')}<span>Synth</span>`;
  voltar.title = 'Voltar ao synth (a música para)';
  // Um botão só (pedido do dono): parado = ▶ (toca do começo); tocando = ■ verde (para)
  const botaoTocar = botaoComIcone(criar('button', 'botao botao-icone pr-tocar'), 'tocar', 'Tocar');
  const seletorBpm = criarSeletor({
    rotulo: 'BPM',
    min: 20,
    max: 300,
    padrao: bpm,
    rotuloAoLado: true,
    pixelsPorPasso: 4,
    ler: () => bpm,
    aoMudar: (valor) => {
      bpm = valor;
      obterSynth()?.port.postMessage({ tipo: 'seqBpm', bpm });
      guardar();
    },
  });
  seletorBpm.classList.add('pr-bpm');
  const botaoDesfazer = botaoComIcone(criar('button', 'botao botao-icone pr-desfazer'), 'desfazer', 'Desfazer');
  botaoDesfazer.disabled = true;
  // Grade: 1/4 · 1/8 · 1/16 · Off (botões de escolha, como os tipos de filtro)
  const caixaGrade = criar('div', 'pr-grade');
  const botoesGrade = criar('div', 'grupo-botoes');
  for (const [passo, nome] of GRADES) {
    const b = criar('button', 'botao', nome);
    b.setAttribute('aria-label', passo ? `Grade ${nome}` : 'Grade Off');
    b.addEventListener('click', () => {
      grade = passo;
      marcarGrade();
      pedirDesenho();
      guardar();
    });
    b.dataset.passo = passo;
    botoesGrade.appendChild(b);
  }
  function marcarGrade() {
    for (const b of botoesGrade.children) b.classList.toggle('escolhido', Number(b.dataset.passo) === grade);
  }
  marcarGrade();
  caixaGrade.append(criar('span', 'pr-rotulo', 'Grade'), botoesGrade);
  // A Grade fica na barra (telas largas) ou na caixinha do botão de 3 pontinhos (telas até
  // 600 px de largura, ex.: celular em pé; o CSS decide)
  const opcoes = criar('div', 'pr-opcoes');
  opcoes.append(caixaGrade);
  const botaoMais = botaoComIcone(criar('button', 'botao botao-icone pr-mais'), 'mais', 'Mais opções');
  botaoMais.setAttribute('aria-expanded', 'false');
  function abrirOpcoes(abrir) {
    opcoes.classList.toggle('aberta', abrir);
    botaoMais.setAttribute('aria-expanded', abrir);
  }
  botaoMais.addEventListener('click', () => abrirOpcoes(!opcoes.classList.contains('aberta')));
  // Tocar fora da caixinha fecha
  document.addEventListener('pointerdown', (evento) => {
    if (opcoes.classList.contains('aberta') && !opcoes.contains(evento.target) && !botaoMais.contains(evento.target)) {
      abrirOpcoes(false);
    }
  });
  barra.append(voltar, botaoTocar, seletorBpm, botaoDesfazer, opcoes, botaoMais);

  const area = criar('div', 'pr-area');
  const canvas = criar('canvas', 'pr-canvas');
  const cabeca = criar('div', 'pr-cabeca'); // a linha verde (só ela se mexe: sem redesenhar a grade)
  // Dica com a grade vazia (some quando houver notas)
  const dica = criar('div', 'pr-dica', 'Toque na grade para criar uma nota');
  dica.hidden = notas.length > 0;
  area.append(canvas, cabeca, dica);
  tela.append(barra, area);
  document.body.appendChild(tela);

  // ---------- Abrir / fechar ----------
  function abrir() {
    tela.hidden = false;
    lerCores();
    desenhar();
  }
  function fechar() {
    if (tela.hidden) return;
    parar(); // decisão do dono: sair do piano roll para a música
    soltarTecla();
    dedos.clear();
    gesto = null;
    abrirOpcoes(false);
    tela.hidden = true;
  }
  voltar.addEventListener('click', fechar);
  botaoDesfazer.addEventListener('click', desfazer);
  // Teclado do PC com o piano roll aberto: Esc fecha; Ctrl/Cmd+Z desfaz AQUI. Escuta antes de
  // todo o resto (fase de captura na janela), para o Desfazer geral do synth não receber.
  // Refazer (Ctrl+Shift+Z / Ctrl+Y) não existe aqui: é engolido, para não mexer no som escondido.
  window.addEventListener(
    'keydown',
    (evento) => {
      if (tela.hidden) return;
      if (evento.key === 'Escape') {
        if (opcoes.classList.contains('aberta')) abrirOpcoes(false);
        else fechar();
        return;
      }
      const tecla = evento.key.toLowerCase();
      if (!(evento.ctrlKey || evento.metaKey) || (tecla !== 'z' && tecla !== 'y')) return;
      evento.preventDefault();
      evento.stopImmediatePropagation();
      if (tecla === 'z' && !evento.shiftKey && !evento.repeat) desfazer();
    },
    true
  );
  // (App no fundo: o principal.js pausa o áudio inteiro, então a música pausa junto e continua
  // de onde estava ao voltar; a linha também, porque o relógio do som fica parado.)
  new ResizeObserver(() => tela.hidden || pedirDesenho()).observe(area);

  // ---------- As notas no motor ----------
  // Manda a lista inteira ao motor (ele confere e ordena). Tocando, a música segue sem pular:
  // as notas novas entram na próxima vez que a linha passar por elas.
  function enviarNotas() {
    const synth = obterSynth();
    synthComNotas = synth || null;
    synth?.port.postMessage({ tipo: 'sequencia', notas, comprimento: comprimento() });
  }
  // Toda mudança nas notas passa por aqui
  function notasMudaram() {
    enviarNotas();
    guardar();
    dica.hidden = notas.length > 0;
    pedirDesenho();
  }

  // ---------- Guardar no aparelho ----------
  // Guarda a música (notas, BPM, grade) 0,3 s depois da última mudança
  function guardar() {
    clearTimeout(esperaGuardar);
    esperaGuardar = setTimeout(() => {
      try {
        localStorage.setItem(CHAVE_GUARDADO, JSON.stringify({ versao: 1, notas, bpm, grade }));
      } catch {
        // (janela anônima / aparelho cheio: vale só até fechar o app)
      }
    }, 300);
  }

  // ---------- Desfazer ----------
  // Tira uma "foto" de como estava, ANTES de mudar (criar, apagar, arrastar)
  function lembrar() {
    historico.push({ notas: notas.map((n) => [...n]) });
    if (historico.length > MAX_DESFAZER) historico.shift();
    botaoDesfazer.disabled = false;
  }
  function desfazer() {
    const foto = historico.pop();
    botaoDesfazer.disabled = historico.length === 0;
    if (!foto) return;
    soltarTecla();
    notaAtiva = null;
    ultimoToque = null;
    if (gesto?.tipo === 'nota') gesto = null; // (desfez no meio de um arrasto: o arrasto termina)
    notas = foto.notas;
    notasMudaram();
  }

  // ---------- Play / Stop ----------
  async function tocar() {
    if (!obterSynth()) await ligarSom();
    const synth = obterSynth();
    if (!synth || tela.hidden) return;
    garantirSom();
    if (synthComNotas !== synth) enviarNotas();
    synth.port.postMessage({ tipo: 'seqBpm', bpm });
    synth.port.postMessage({ tipo: 'seqTocar', tocar: true }); // (de novo = recomeça do início)
    relogio = null; // até o motor responder, a linha fica no começo
    tocando = true;
    mostrarBotoes();
    if (!quadro) quadro = requestAnimationFrame(andar);
  }
  function parar() {
    if (tocando) obterSynth()?.port.postMessage({ tipo: 'seqTocar', tocar: false });
    tocando = false;
    relogio = null;
    cancelAnimationFrame(quadro);
    quadro = 0;
    mostrarBotoes();
    moverCabeca(0);
    acenderTeclas(-1);
  }
  botaoTocar.addEventListener('click', () => (tocando ? parar() : tocar()));
  function mostrarBotoes() {
    botaoComIcone(botaoTocar, tocando ? 'parar' : 'tocar', tocando ? 'Parar' : 'Tocar');
    botaoTocar.classList.toggle('tocando', tocando);
    botaoTocar.setAttribute('aria-pressed', tocando);
  }

  // Recado do motor (Play, Stop, BPM): { tocando, posicao, tempo }
  function receber(dados) {
    if (!tocando || !dados.tocando) return;
    relogio = { posicao: dados.posicao, tempo: dados.tempo, bpm };
  }

  // Onde a música está AGORA, no que se ouve: o relógio do som anda na frente do alto-falante
  // (o tempo do "buffer" de áudio), então a linha desconta esse atraso.
  function posicaoAgora() {
    const contexto = obterContexto();
    if (!relogio || !contexto) return 0;
    const atraso = (contexto.baseLatency || 0) + (contexto.outputLatency || 0);
    const passou = Math.max(0, contexto.currentTime - atraso - relogio.tempo);
    const posicao = relogio.posicao + (passou * relogio.bpm) / 60;
    return posicao % comprimento();
  }
  function andar() {
    quadro = 0;
    if (!tocando || tela.hidden) return;
    const posicao = posicaoAgora();
    moverCabeca(posicao);
    acenderTeclas(posicao);
    quadro = requestAnimationFrame(andar);
  }
  let ultimaPosicao = 0; // (para recolocar a linha quando a vista muda com a música parada)
  function moverCabeca(posicao) {
    ultimaPosicao = posicao;
    if (!geometria) return;
    const x = geometria.x0 + (posicao - vista.x) * vista.pxTempo;
    // Fora da parte mostrada (rolou para os lados), a linha some
    const fora = x < geometria.x0 - 1 || x > geometria.x0 + geometria.largura + 1;
    if (cabeca.hidden !== fora) cabeca.hidden = fora;
    if (!fora) cabeca.style.transform = `translateX(${x.toFixed(1)}px)`;
  }
  // As teclas das notas que estão tocando ficam acesas (redesenha só quando mudam)
  function acenderTeclas(posicao) {
    const agora = notas
      .filter(([inicio, duracao]) => posicao >= inicio && posicao < inicio + duracao)
      .map((n) => n[2])
      .sort((a, b) => a - b)
      .join(',');
    if (agora === acesas) return;
    acesas = agora;
    desenhar();
  }

  // ---------- A vista: medidas, limites e zoom ----------
  // Medidas da tela agora (px): onde fica cada parte
  function medir() {
    const largura = area.clientWidth;
    const altura = area.clientHeight;
    const teclas = largura <= 700 ? 40 : 46; // largura das teclas do piano
    return {
      largura,
      altura,
      teclas,
      x0: teclas,
      larguraGrade: largura - teclas,
      alturaGrade: altura - REGUA,
    };
  }
  // Mantém o zoom dentro dos limites e a vista dentro da grade (sem passar das pontas)
  function limitarVista(m) {
    // Menos zoom possível: 16 compassos na tela. Na 1ª vez (pxTempo 0): o loop inteiro na tela.
    const tempoMin = m.larguraGrade / (ZOOM_MAX_COMPASSOS * TEMPOS_POR_COMPASSO);
    const tempoMax = Math.max(tempoMin, TEMPO_MAX);
    const inicial = m.larguraGrade / comprimento();
    vista.pxTempo = Math.min(Math.max(vista.pxTempo || inicial, tempoMin), tempoMax);
    vista.x = Math.min(Math.max(vista.x, 0), Math.max(0, AREA_TEMPOS - m.larguraGrade / vista.pxTempo));
    vista.linha = Math.min(Math.max(vista.linha, LINHA_MIN), LINHA_MAX);
    vista.y = Math.min(Math.max(vista.y, 0), Math.max(0, TOTAL_NOTAS * vista.linha - m.alturaGrade));
  }
  // Põe as notas da música no meio da tela, em pé (sem notas: o Dó central, C4)
  function centralizar(m) {
    const alturas = notas.map((n) => n[2]);
    const meio = alturas.length ? (Math.max(...alturas) + Math.min(...alturas)) / 2 : 60;
    vista.y = (NOTA_MAX - meio + 0.5) * vista.linha - m.alturaGrade / 2;
  }
  // Zoom (fx de lado, fy em pé) mantendo parado o ponto (px, py) que está debaixo do dedo/mouse
  function zoomEm(m, fx, fy, px, py) {
    const tempo = vista.x + (px - m.x0) / vista.pxTempo;
    const linhas = (py - REGUA + vista.y) / vista.linha;
    vista.pxTempo *= fx;
    vista.linha *= fy;
    limitarVista(m);
    vista.x = tempo - (px - m.x0) / vista.pxTempo;
    vista.y = linhas * vista.linha - (py - REGUA);
    limitarVista(m);
  }
  const notaEm = (y) => Math.floor(NOTA_MAX + 1 - (y - REGUA + vista.y) / vista.linha);

  // ---------- Toques: rolar, zoom e as teclas do piano ----------
  const dedos = new Map(); // pointerId → { x, y } (px dentro da área)
  let gesto = null; // o que o toque atual está fazendo: 'regua' | 'teclas' | 'pinca' | 'grade'
  let teclaTocando = null; // nota tocada pela tecla do piano (enquanto o dedo segura)

  function pontoDe(evento) {
    const r = area.getBoundingClientRect();
    return { x: evento.clientX - r.left, y: evento.clientY - r.top };
  }
  function tocarTecla(nota) {
    if (nota < NOTA_MIN || nota > NOTA_MAX) return;
    soltarTecla(); // (só uma nota de cada vez: nunca deixa uma presa)
    teclaTocando = nota;
    // O "preview" toca numa voz própria do motor: não corta as notas do loop (nem no Mono)
    const synth = obterSynth();
    if (synth) {
      garantirSom();
      synth.port.postMessage({ tipo: 'previaOn', nota });
    } else {
      // Som ainda desligado: liga e toca, se o dedo ainda estiver na mesma nota
      ligarSom().then(() => {
        if (teclaTocando === nota) obterSynth()?.port.postMessage({ tipo: 'previaOn', nota });
      });
    }
    pedirDesenho();
  }
  function soltarTecla() {
    if (teclaTocando === null) return;
    obterSynth()?.port.postMessage({ tipo: 'previaOff' });
    teclaTocando = null;
    pedirDesenho();
  }
  // 2 dedos: guarda como estava no começo; cada movimento refaz a partir daí
  function comecarPinca() {
    const [a, b] = [...dedos.values()];
    gesto = {
      tipo: 'pinca',
      meio: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      dx: Math.abs(a.x - b.x),
      dy: Math.abs(a.y - b.y),
      antes: { ...vista },
    };
  }
  function moverPinca() {
    const [a, b] = [...dedos.values()];
    const m = medir();
    const meio = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    // Só dá zoom na direção em que os dedos estavam afastados (pinça de lado = zoom de lado...)
    const fx = gesto.dx > 40 ? Math.abs(a.x - b.x) / gesto.dx : 1;
    const fy = gesto.dy > 40 ? Math.abs(a.y - b.y) / gesto.dy : 1;
    Object.assign(vista, gesto.antes);
    zoomEm(m, fx || 1, fy || 1, gesto.meio.x, gesto.meio.y);
    // e os 2 dedos andando juntos arrastam a grade
    vista.x -= (meio.x - gesto.meio.x) / vista.pxTempo;
    vista.y -= meio.y - gesto.meio.y;
    limitarVista(m);
    pedirDesenho();
  }

  canvas.addEventListener('pointerdown', (evento) => {
    const p = pontoDe(evento);
    try {
      canvas.setPointerCapture(evento.pointerId);
    } catch {
      // (alguns aparelhos recusam; o toque funciona do mesmo jeito)
    }
    dedos.set(evento.pointerId, p);
    if (dedos.size === 2) {
      soltarTecla();
      notaAtiva = null;
      comecarPinca();
      return;
    }
    if (dedos.size > 2) return;
    const m = medir();
    if (p.y < REGUA) {
      gesto = { tipo: 'regua', x: p.x, xAntes: vista.x };
    } else if (p.x < m.teclas) {
      gesto = { tipo: 'teclas' };
      tocarTecla(notaEm(p.y));
    } else {
      const achada = notaNoPonto(p, m);
      if (achada) {
        // Pegou uma nota: arrastar move (ou estica, pela ponta direita). Movendo, ela soa
        // enquanto segura; esticando, fica muda (pedido do dono).
        const nota = achada.nota;
        gesto = { tipo: 'nota', modo: achada.modo, nota, antes: [...nota], x: p.x, y: p.y, mexeu: false };
        notaAtiva = nota;
        ultimaDuracao = nota[1];
        if (achada.modo === 'mover') tocarTecla(nota[2]);
        else pedirDesenho(); // (contorno da nota pega)
      } else {
        // Vazio: arrastar rola; tocar rápido (sem arrastar) cria uma nota (no fim do toque)
        gesto = { tipo: 'grade', x: p.x, y: p.y, xAntes: vista.x, yAntes: vista.y, rolando: false };
      }
    }
  });
  canvas.addEventListener('pointermove', (evento) => {
    if (!dedos.has(evento.pointerId)) return;
    const p = pontoDe(evento);
    dedos.set(evento.pointerId, p);
    if (!gesto) return;
    const m = medir();
    if (gesto.tipo === 'pinca') {
      if (dedos.size >= 2) moverPinca();
    } else if (gesto.tipo === 'regua') {
      vista.x = gesto.xAntes - (p.x - gesto.x) / vista.pxTempo;
      limitarVista(m);
      pedirDesenho();
    } else if (gesto.tipo === 'teclas') {
      // Deslizar nas teclas vai tocando nota por nota (igual ao teclado do synth)
      const nota = notaEm(p.y);
      if (nota !== teclaTocando && nota >= NOTA_MIN && nota <= NOTA_MAX && p.y >= REGUA) {
        soltarTecla();
        tocarTecla(nota);
      }
    } else if (gesto.tipo === 'nota') {
      if (!gesto.mexeu && Math.hypot(p.x - gesto.x, p.y - gesto.y) > ARRASTO_NOTA) gesto.mexeu = true;
      if (gesto.mexeu) arrastarNota(p);
    } else if (gesto.tipo === 'grade') {
      // 1 dedo arrastando na grade rola para todos os lados (mexeu pouco = é um toque: cria nota)
      const dx = p.x - gesto.x;
      const dy = p.y - gesto.y;
      if (!gesto.rolando && Math.hypot(dx, dy) > ARRASTO) gesto.rolando = true;
      if (gesto.rolando) {
        vista.x = gesto.xAntes - dx / vista.pxTempo;
        vista.y = gesto.yAntes - dy;
        limitarVista(m);
        pedirDesenho();
      }
    }
  });
  function fimDoToque(evento) {
    if (!dedos.delete(evento.pointerId)) return;
    const valeu = evento.type === 'pointerup'; // (cancelado pelo sistema = não cria nem apaga)
    if (gesto?.tipo === 'teclas') soltarTecla();
    if (gesto?.tipo === 'nota') {
      soltarTecla();
      notaAtiva = null;
      if (valeu && !gesto.mexeu) tocouNaNota(gesto.nota);
      else ultimoToque = null;
      pedirDesenho();
    }
    if (gesto?.tipo === 'grade' && !gesto.rolando && valeu) {
      ultimoToque = null;
      criarNota(pontoDe(evento));
    }
    // Depois da pinça, o dedo que sobrou não faz nada até sair da tela (não edita sem querer)
    if (dedos.size === 0) gesto = null;
  }
  canvas.addEventListener('pointerup', fimDoToque);
  canvas.addEventListener('pointercancel', fimDoToque);

  // ---------- Editar as notas ----------
  const tempoEm = (x, m) => vista.x + (x - m.x0) / vista.pxTempo;
  // Gruda na grade (Off = solto, só arredonda bem fininho para não guardar números feios)
  const grudar = (tempo, conta = Math.round) =>
    grade ? conta(tempo / grade) * grade : Math.round(tempo * 96) / 96;

  // Qual nota está debaixo do ponto, e se é a ponta direita (esticar) ou o corpo (mover).
  // A ponta tem uma folga para fora da nota, para o dedo achar mesmo em notas curtas.
  function notaNoPonto(p, m) {
    const alvo = notaEm(p.y);
    for (let i = notas.length - 1; i >= 0; i--) {
      const nota = notas[i];
      if (nota[2] !== alvo) continue;
      const xIni = m.x0 + (nota[0] - vista.x) * vista.pxTempo;
      const xFim = xIni + nota[1] * vista.pxTempo;
      const largura = xFim - xIni;
      const ponta = largura >= 42 ? 14 : largura / 3;
      if (p.x >= xFim - ponta && p.x <= xFim + 10) return { nota, modo: 'esticar' };
      if (p.x >= xIni && p.x < xFim) return { nota, modo: 'mover' };
    }
    return null;
  }

  // Tocar rápido no vazio: nota nova na casa da grade tocada, com o tamanho da última mexida
  function criarNota(p) {
    const m = medir();
    const altura = notaEm(p.y);
    if (p.x < m.x0 || altura < NOTA_MIN || altura > NOTA_MAX) return;
    const inicio = Math.max(0, grudar(tempoEm(p.x, m), Math.floor));
    if (inicio >= AREA_TEMPOS) return;
    if (notas.length >= MAX_NOTAS) return;
    const duracao = Math.min(ultimaDuracao, AREA_TEMPOS - inicio);
    lembrar();
    notas.push([inicio, duracao, altura]);
    notasMudaram();
    // Ouve a nota nova por um instante
    tocarTecla(altura);
    setTimeout(() => {
      if (teclaTocando === altura && !gesto) soltarTecla();
    }, OUVIR_AO_CRIAR);
  }

  // Arrastar: o corpo muda o início (gruda na grade) e a altura; a ponta muda a duração
  function arrastarNota(p) {
    const { nota, antes } = gesto;
    const anda = (p.x - gesto.x) / vista.pxTempo;
    const [ini0, dur0, alt0] = antes;
    let [inicio, duracao, altura] = antes;
    if (gesto.modo === 'mover') {
      inicio = Math.min(Math.max(0, grudar(ini0 + anda)), AREA_TEMPOS - dur0);
      altura = Math.min(NOTA_MAX, Math.max(NOTA_MIN, alt0 - Math.round((p.y - gesto.y) / vista.linha)));
    } else {
      const menor = Math.min(dur0, grade || DURACAO_MIN_LIVRE);
      duracao = Math.min(Math.max(menor, grudar(ini0 + dur0 + anda) - ini0), AREA_TEMPOS - ini0);
    }
    if (inicio === nota[0] && duracao === nota[1] && altura === nota[2]) return;
    if (!gesto.lembrou) {
      lembrar(); // (o arrasto inteiro = um passo só no Desfazer)
      gesto.lembrou = true;
    }
    if (altura !== nota[2]) {
      soltarTecla(); // mudou de altura: ouve a nota nova
      tocarTecla(altura);
    }
    nota[0] = inicio;
    nota[1] = duracao;
    nota[2] = altura;
    ultimaDuracao = duracao;
    notasMudaram();
  }

  // Toque (sem arrastar) numa nota: o 2º toque seguido na mesma nota apaga
  function tocouNaNota(nota) {
    const agora = performance.now();
    if (ultimoToque && ultimoToque.nota === nota && agora - ultimoToque.quando < TOQUE_DUPLO) {
      lembrar();
      notas = notas.filter((n) => n !== nota);
      ultimoToque = null;
      notasMudaram();
      return;
    }
    ultimoToque = { nota, quando: agora };
  }

  // PC: rodinha = rolar (Shift = para os lados); Ctrl + rodinha = zoom de lado (também a pinça
  // do touchpad); Ctrl + Shift (ou Alt) + rodinha = zoom em pé
  canvas.addEventListener(
    'wheel',
    (evento) => {
      evento.preventDefault();
      const m = medir();
      const p = pontoDe(evento);
      const escala = evento.deltaMode === 1 ? 16 : evento.deltaMode === 2 ? m.alturaGrade : 1;
      const dx = evento.deltaX * escala;
      const dy = evento.deltaY * escala;
      if (evento.ctrlKey || evento.metaKey) {
        const fator = Math.exp(-(dy || dx) * 0.002);
        if (evento.shiftKey || evento.altKey) zoomEm(m, 1, fator, p.x, p.y);
        else zoomEm(m, fator, 1, p.x, p.y);
      } else if (evento.shiftKey) {
        vista.x += (dx || dy) / vista.pxTempo;
      } else {
        vista.y += dy;
        vista.x += dx / vista.pxTempo;
      }
      limitarVista(m);
      pedirDesenho();
    },
    { passive: false }
  );

  // ---------- Desenho ----------
  function lerCores() {
    const css = getComputedStyle(document.documentElement);
    const ler = (nome) => css.getPropertyValue(nome).trim();
    cores = {
      nota: ler('--destaque'),
      fundo: ler('--fundo'),
      textoNota: ler('--texto-sobre-destaque'),
      branca: ler('--tecla-branca'),
      preta: ler('--tecla-preta'),
      barra: ler('--barra'),
      texto: ler('--texto'),
      suave: ler('--texto-suave'),
      linhaClara: ler('--pr-linha-clara'),
      linhaEscura: ler('--pr-linha-escura'),
      guia: ler('--pr-guia'),
      guiaForte: ler('--pr-guia-forte'),
      fina: ler('--pr-guia-fina'),
      cantos: document.documentElement.dataset.tema === 'basico' ? 'redondo' : 'chanfro',
    };
  }

  // Retângulo com os cantos cortados em 45° (o visual do app) ou redondos (tema Básico)
  function caixa(ctx, x, y, w, h, c) {
    c = Math.min(c, w / 2, h / 2);
    ctx.beginPath();
    if (cores.cantos === 'redondo') {
      ctx.roundRect(x, y, w, h, c);
      return;
    }
    ctx.moveTo(x + c, y);
    ctx.lineTo(x + w - c, y);
    ctx.lineTo(x + w, y + c);
    ctx.lineTo(x + w, y + h - c);
    ctx.lineTo(x + w - c, y + h);
    ctx.lineTo(x + c, y + h);
    ctx.lineTo(x, y + h - c);
    ctx.lineTo(x, y + c);
    ctx.closePath();
  }

  function pedirDesenho() {
    if (!pedido) pedido = requestAnimationFrame(desenhar);
  }

  function desenhar() {
    if (pedido) cancelAnimationFrame(pedido);
    pedido = 0;
    if (tela.hidden || !cores) return;
    const m = medir();
    if (m.larguraGrade <= 0 || m.alturaGrade <= 0) return;
    if (vista.y === null) centralizar(m);
    limitarVista(m);
    const { largura, altura, teclas, x0, larguraGrade, alturaGrade } = m;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(largura * dpr);
    canvas.height = Math.round(altura * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const linha = vista.linha;
    const pxTempo = vista.pxTempo;
    geometria = { x0, largura: larguraGrade };
    const yDa = (nota) => REGUA + (NOTA_MAX - nota) * linha - vista.y;
    const xDe = (tempo) => x0 + (tempo - vista.x) * pxTempo;
    // Só as notas e tempos que aparecem na tela são desenhados
    const topo = Math.min(NOTA_MAX, Math.floor(NOTA_MAX + 1 - vista.y / linha));
    const baixo = Math.max(NOTA_MIN, Math.floor(NOTA_MAX - (vista.y + alturaGrade) / linha));
    const tempoFim = Math.min(AREA_TEMPOS, vista.x + larguraGrade / pxTempo);

    // ----- Grade (recortada na parte dela) -----
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, REGUA, larguraGrade, alturaGrade);
    ctx.clip();
    // Fundo das linhas (linha de tecla preta mais escura) e separação entre oitavas
    for (let nota = topo; nota >= baixo; nota--) {
      const y = yDa(nota);
      ctx.fillStyle = ehPreta(nota) ? cores.linhaEscura : cores.linhaClara;
      ctx.fillRect(x0, y, larguraGrade, linha);
      ctx.fillStyle = nota % 12 === 0 ? cores.guiaForte : cores.fina;
      ctx.fillRect(x0, y + linha - 1, larguraGrade, 1);
    }
    // Linhas em pé: semicolcheia fraca (some quando fica muito junta), tempo média, compasso forte
    const celula = pxTempo / DIVISOES;
    const porCompasso = 4 * DIVISOES;
    const passoIni = Math.floor(vista.x * DIVISOES);
    const passoFim = Math.ceil(tempoFim * DIVISOES);
    for (let p = passoIni; p <= passoFim; p++) {
      const compasso = p % porCompasso === 0;
      const tempo = p % DIVISOES === 0;
      if (!compasso && !tempo && celula < 6) continue;
      const x = Math.min(xDe(p / DIVISOES), largura - 1);
      ctx.fillStyle = compasso ? cores.guiaForte : tempo ? cores.guia : cores.fina;
      ctx.fillRect(Math.round(x), REGUA, compasso ? 2 : 1, alturaGrade);
    }
    // Depois do fim do loop: mais escuro, com uma linha marcando onde o loop volta ao começo
    const xLoop = xDe(comprimento());
    if (xLoop < largura) {
      ctx.fillStyle = cores.fundo;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(Math.max(x0, xLoop), REGUA, largura - Math.max(x0, xLoop), alturaGrade);
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = cores.nota;
      ctx.fillRect(Math.round(xLoop) - 1, REGUA, 2, alturaGrade);
      ctx.globalAlpha = 1;
    }
    // Notas
    const tocandoAgora = new Set(acesas ? acesas.split(',').map(Number) : []);
    if (teclaTocando !== null) tocandoAgora.add(teclaTocando);
    ctx.font = `700 ${Math.min(11, linha - 3)}px system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    for (const essa of notas) {
      const [inicio, duracao, nota] = essa;
      if (nota > topo || nota < baixo || inicio > tempoFim || inicio + duracao < vista.x) continue;
      const x = xDe(inicio) + 1;
      const w = Math.max(2, duracao * pxTempo - 2);
      const y = yDa(nota) + 1;
      const h = linha - 2;
      caixa(ctx, x, y, w, h, 3);
      ctx.fillStyle = cores.nota;
      ctx.fill();
      // A nota sendo arrastada ganha um contorno
      if (essa === notaAtiva) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = cores.texto;
        ctx.stroke();
      }
      // Pega da ponta direita (esticar): um tracinho
      if (w > 18 && h >= 8) {
        ctx.fillStyle = cores.textoNota;
        ctx.globalAlpha = 0.45;
        ctx.fillRect(x + w - 5, y + h * 0.25, 2, h * 0.5);
        ctx.globalAlpha = 1;
      }
      // Nome da nota (se a nota começa antes da parte mostrada, o nome fica grudado na borda)
      const xTexto = Math.max(x, x0) + 4;
      if (x + w - xTexto > 26 && h >= 11) {
        ctx.fillStyle = cores.textoNota;
        ctx.fillText(nomeNota(nota), xTexto, y + h / 2 + 0.5);
      }
    }
    ctx.restore();

    // ----- Régua: número do compasso e dos tempos + faixa do loop -----
    ctx.fillStyle = cores.barra;
    ctx.fillRect(0, 0, largura, REGUA);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, 0, larguraGrade, REGUA);
    ctx.clip();
    ctx.fillStyle = cores.nota;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(xDe(0), REGUA - 4, comprimento() * pxTempo, 4);
    ctx.globalAlpha = 1;
    ctx.textBaseline = 'alphabetic';
    for (let t = Math.floor(vista.x); t < tempoFim; t++) {
      const compasso = Math.floor(t / 4) + 1;
      const doCompasso = t % 4 === 0;
      if (!doCompasso && pxTempo < 28) continue; // (tempos muito juntos: só o número do compasso)
      ctx.fillStyle = doCompasso ? cores.texto : cores.suave;
      ctx.font = doCompasso ? '700 11px system-ui, sans-serif' : '9px system-ui, sans-serif';
      ctx.fillText(doCompasso ? `${compasso}` : `${compasso}.${(t % 4) + 1}`, xDe(t) + 4, REGUA - 7);
    }
    ctx.restore();

    // ----- Teclas do piano (as que estão tocando acendem) e o nome das notas -----
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, REGUA, teclas, alturaGrade);
    ctx.clip();
    ctx.fillStyle = cores.preta;
    ctx.fillRect(0, REGUA, teclas, alturaGrade);
    ctx.font = `700 ${Math.min(10, linha - 2)}px system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    for (let nota = topo; nota >= baixo; nota--) {
      const y = yDa(nota);
      const preta = ehPreta(nota);
      ctx.fillStyle = tocandoAgora.has(nota) ? cores.nota : preta ? cores.preta : cores.branca;
      ctx.fillRect(0, y + 0.5, preta ? teclas * 0.62 : teclas - 1, linha - 1);
      // Nome: sempre nos Dós; com as linhas bem altas (zoom), em todas as teclas brancas
      if ((nota % 12 === 0 && linha >= 9) || (!preta && linha >= 24)) {
        ctx.fillStyle = nota % 12 === 0 ? cores.preta : cores.suave;
        ctx.fillText(nomeNota(nota), teclas - 4, y + linha / 2);
      }
    }
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.fillStyle = cores.barra;
    ctx.fillRect(0, 0, teclas, REGUA);

    cabeca.style.top = `${REGUA - 8}px`;
    moverCabeca(ultimaPosicao);
  }

  return { abrir, fechar, receber, aberto: () => !tela.hidden };
}
