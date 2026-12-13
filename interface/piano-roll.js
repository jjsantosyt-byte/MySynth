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
//  mais escura.
//  P4 (opção C das maquetes): botão Selecionar = modo de seleção (arrastar no vazio desenha um
//  retângulo; tocar numa nota põe/tira da seleção; arrastar uma selecionada move/estica todas)
//  com a coluna de ferramentas à direita (Tudo, Copiar, Colar, Duplicar, Apagar). Botão Loop =
//  loop manual: uma faixa na régua com 2 alças diz onde o loop começa e termina. O motor não
//  mudou: a tela manda só as notas que começam dentro da faixa, já puxadas para começar do 0.)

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

// Música de exemplo (do dono): 4 compassos de acordes. Só aparece na PRIMEIRA vez, quando não há
// nada guardado no aparelho. Depois disso vale o que a pessoa deixou (inclusive vazio).
const EXEMPLO_BPM = 113;
const EXEMPLO_NOTAS = [
  // Compasso 1
  [0, 3.5, 64], [0.5, 3.5, 68], [0.75, 3.5, 71], [0.75, 3.5, 75], [1.5, 2.5, 78],
  // Compasso 2
  [4, 1.5, 77], [4, 3.5, 63], [4.5, 2, 73], [4.75, 1.75, 70], [5, 2.75, 67], [6, 2, 77],
  [7, 1, 73], [7, 0.75, 70],
  // Compasso 3
  [8, 4, 61], [8.25, 3.25, 68], [8.5, 3.25, 71], [8.75, 3.25, 75], [9.5, 2, 64],
  // Compasso 4
  [12, 2, 76], [12, 2, 73], [12, 2, 69], [12, 2, 66], [13, 1, 71],
  [14, 2, 75], [14, 2, 69], [14, 2, 66], [14, 2, 59],
];

const DURACAO_MIN_LIVRE = 1 / 16; // menor nota com a grade em Off (em tempos)
const TOQUE_DUPLO = 350; // ms entre 2 toques na mesma nota = apagar
const OUVIR_AO_CRIAR = 250; // ms que a nota soa quando é criada

// A grade: as 128 notas MIDI (as mesmas que o motor aceita)
const NOTA_MIN = 0;
const NOTA_MAX = 127;
const TOTAL_NOTAS = NOTA_MAX - NOTA_MIN + 1;
const REGUA_NORMAL = 20; // altura da régua (px)
const REGUA_LOOP = 28; // com o Loop manual a régua cresce (as alças do loop ficam fáceis de pegar)
const ALCA_LOOP = 22; // px: distância (para cada lado) em que o dedo pega uma alça do loop
const LINHA_MIN = 10; // altura de cada linha de nota (px): zoom em pé
const LINHA_MAX = 44;
const LINHA_PADRAO = 18;
const TEMPO_MAX = 480; // zoom para os lados: no máximo 480 px por tempo (a mínima: a música inteira cabe)
const ARRASTO = 8; // px: o dedo mexeu mais que isso na grade = está rolando (menos = é um toque)
const ARRASTO_NOTA = 5; // px: mexeu mais que isso numa nota = está arrastando (menos = é um toque)
const SEGURAR = 500; // ms com o dedo parado na grade = liga o modo Selecionar sozinho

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
    // Loop manual: { manual, ini, fim } em tempos (fim null = ainda não foi escolhido)
    let loop = { manual: false, ini: 0, fim: null };
    const l = d.loop;
    if (l && Number.isFinite(l.ini) && Number.isFinite(l.fim) && l.ini >= 0 && l.fim <= AREA_TEMPOS && l.fim - l.ini >= 1) {
      loop = { manual: l.manual === true, ini: l.ini, fim: l.fim };
    }
    return { notas, bpm: inteiro(d.bpm, 20, 300, 120), grade, loop };
  } catch {
    return null; // (sem permissão / JSON quebrado)
  }
}

export function criarPianoRoll({ obterSynth, obterContexto, ligarSom, garantirSom }) {
  const guardado = lerGuardado();
  let notas = guardado?.notas ?? EXEMPLO_NOTAS.map((n) => [...n]); // 1ª vez: a música de exemplo
  // Tamanho do loop (em tempos): AUTOMÁTICO, até o fim do compasso onde a última nota termina
  // (mín. 1 compasso). Ex.: a última nota acaba no meio do compasso 3 = loop de 3 compassos.
  function comprimento() {
    let fim = 0;
    for (const n of notas) fim = Math.max(fim, n[0] + n[1]);
    const compassos = Math.max(1, Math.ceil(fim / TEMPOS_POR_COMPASSO - 1e-9));
    return compassos * TEMPOS_POR_COMPASSO;
  }
  // Loop manual (botão Loop): a faixa escolhida na régua. Desligado = o automático acima.
  let loop = guardado?.loop ?? { manual: false, ini: 0, fim: null };
  let regua = loop.manual ? REGUA_LOOP : REGUA_NORMAL;
  // A parte que toca: { ini, fim } em tempos
  function regiao() {
    return loop.manual ? { ini: loop.ini, fim: loop.fim } : { ini: 0, fim: comprimento() };
  }
  // Seleção (P4): as notas selecionadas (as próprias listas [início, duração, nota] de "notas")
  let modoSelecao = false;
  const selecionadas = new Set();
  let copiado = null; // { notas: [[início relativo, duração, nota]], largura } (Copiar)
  let colarEm = 0; // onde o próximo Colar começa (em tempos)
  let grade = guardado?.grade ?? 0.25; // passo da grade em tempos (padrão 1/16; 0 = Off)
  let ultimaDuracao = 1; // nota nova nasce com o tamanho da última nota mexida (começa: 1 tempo)
  let notaAtiva = null; // a nota que o dedo está arrastando (desenhada com contorno)
  let ultimoToque = null; // { nota, quando }: para o toque duplo que apaga
  const historico = []; // Desfazer: "fotos" das notas de antes de cada mudança
  let esperaGuardar = 0; // (o seletor do BPM já chama guardar() ao nascer)
  let bpm = guardado?.bpm ?? EXEMPLO_BPM;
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
  // P4: Selecionar (liga/desliga o modo de seleção) e Loop (automático / manual)
  const botaoSelecionar = botaoComIcone(criar('button', 'botao botao-icone pr-selecionar'), 'selecionar', 'Selecionar');
  botaoSelecionar.title = 'Selecionar várias notas';
  const botaoLoop = botaoComIcone(criar('button', 'botao botao-icone pr-loop'), 'loop', 'Loop');
  botaoLoop.title = 'Loop manual (arraste na régua)';
  // Subir/descer a seleção 1 semitom / 1 oitava (pedido do dono). Deitado ficam na barra de cima
  // (a coluna não tem altura para mais botões; no modo Selecionar a Grade vai para o ⋯ para dar
  // lugar); em pé, na linha de ferramentas embaixo. Por isso há 2 grupos iguais e o CSS mostra um.
  // Só aparecem no modo Selecionar.
  const botoesSubir = [];
  const TRANSPOR = [
    ['cima', 'St', 'Semitom acima', 1],
    ['baixo', 'St', 'Semitom abaixo', -1],
    ['cima', 'Oct', 'Oitava acima', 12],
    ['baixo', 'Oct', 'Oitava abaixo', -12],
  ];
  const parSubir = (classe) => {
    const grupo = criar('div', `pr-subir ${classe}`);
    grupo.hidden = true;
    for (const [seta, nome, rotulo, semitons] of TRANSPOR) {
      const b = criar('button', 'botao pr-transpor');
      b.innerHTML = `${icone(seta)}<span>${nome}</span>`;
      b.setAttribute('aria-label', rotulo);
      b.title = rotulo;
      b.addEventListener('click', () => transporSelecionadas(semitons));
      botoesSubir.push(b);
      grupo.appendChild(b);
    }
    return grupo;
  };
  const subirNaBarra = parSubir('pr-subir-barra');
  barra.append(voltar, botaoTocar, seletorBpm, botaoDesfazer, opcoes, subirNaBarra, botaoSelecionar, botaoLoop, botaoMais);

  // Coluna de ferramentas da seleção (à direita; em pé, uma linha embaixo). Só no modo Selecionar.
  const ferramentas = criar('div', 'pr-ferramentas');
  ferramentas.hidden = true;
  const contador = criar('span', 'pr-contador', '0');
  contador.title = 'Notas selecionadas';
  const ferramenta = (nome, rotulo, classe = '') => {
    const b = botaoComIcone(criar('button', `botao botao-icone ${classe}`), nome, rotulo);
    b.title = rotulo;
    return b;
  };
  const botaoTudo = ferramenta('tudo', 'Selecionar tudo');
  const botaoCopiar = ferramenta('copiar', 'Copiar');
  const botaoColar = ferramenta('colar', 'Colar');
  const botaoDuplicar = ferramenta('duplicar', 'Duplicar');
  const botaoApagar = ferramenta('lixeira', 'Apagar as selecionadas', 'pr-apagar');
  const subirNaLinha = parSubir('pr-subir-linha');
  ferramentas.append(contador, botaoTudo, botaoCopiar, botaoColar, botaoDuplicar, botaoApagar, subirNaLinha);

  const corpo = criar('div', 'pr-corpo');
  const area = criar('div', 'pr-area');
  const canvas = criar('canvas', 'pr-canvas');
  const cabeca = criar('div', 'pr-cabeca'); // a linha verde (só ela se mexe: sem redesenhar a grade)
  // Dica com a grade vazia (some quando houver notas)
  const dica = criar('div', 'pr-dica', 'Toque na grade para criar uma nota');
  dica.hidden = notas.length > 0;
  area.append(canvas, cabeca, dica);
  corpo.append(area, ferramentas);
  tela.append(barra, corpo);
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
    ligarSelecao(false);
    tela.hidden = true;
  }
  voltar.addEventListener('click', fechar);
  botaoDesfazer.addEventListener('click', desfazer);
  // Teclado do PC com o piano roll aberto: Esc sai da seleção / fecha; Ctrl/Cmd+Z desfaz AQUI;
  // Ctrl+A seleciona tudo, Ctrl+C copia, Ctrl+V cola, Ctrl+D duplica, Delete apaga as
  // selecionadas. Escuta antes de todo o resto (fase de captura na janela), para o synth não
  // receber. Refazer (Ctrl+Shift+Z / Ctrl+Y) não existe aqui: é engolido, para não mexer no som
  // escondido.
  window.addEventListener(
    'keydown',
    (evento) => {
      if (tela.hidden) return;
      if (evento.key === 'Escape') {
        if (opcoes.classList.contains('aberta')) abrirOpcoes(false);
        else if (modoSelecao) ligarSelecao(false);
        else fechar();
        return;
      }
      if ((evento.key === 'Delete' || evento.key === 'Backspace') && selecionadas.size) {
        evento.preventDefault();
        evento.stopImmediatePropagation();
        apagarSelecionadas();
        return;
      }
      // Setas ↑ ↓ = semitom; com Shift ou Ctrl = oitava (com notas selecionadas)
      if ((evento.key === 'ArrowUp' || evento.key === 'ArrowDown') && selecionadas.size) {
        evento.preventDefault();
        evento.stopImmediatePropagation();
        const passo = evento.shiftKey || evento.ctrlKey || evento.metaKey ? 12 : 1;
        transporSelecionadas(evento.key === 'ArrowUp' ? passo : -passo);
        return;
      }
      if (!(evento.ctrlKey || evento.metaKey)) return;
      const tecla = evento.key.toLowerCase();
      const acoes = { a: selecionarTudo, c: copiar, v: colar, d: duplicar };
      if (acoes[tecla] && !evento.shiftKey && !evento.altKey) {
        evento.preventDefault();
        evento.stopImmediatePropagation();
        if (!evento.repeat || tecla === 'v' || tecla === 'd') acoes[tecla]();
        return;
      }
      if (tecla !== 'z' && tecla !== 'y') return;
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
  // Loop manual: vão só as notas que COMEÇAM dentro da faixa, puxadas para a faixa começar no 0
  // (o motor continua tocando um loop "do 0 até o fim"; a que passa do fim ele corta).
  function enviarNotas() {
    const synth = obterSynth();
    synthComNotas = synth || null;
    if (!synth) return;
    const { ini, fim } = regiao();
    const lista = loop.manual
      ? notas.filter((n) => n[0] >= ini - 1e-9 && n[0] < fim).map((n) => [Math.max(0, n[0] - ini), n[1], n[2]])
      : notas;
    synth.port.postMessage({ tipo: 'sequencia', notas: lista, comprimento: fim - ini });
  }
  // Toda mudança nas notas (ou no loop) passa por aqui
  function notasMudaram() {
    enviarNotas();
    guardar();
    dica.hidden = notas.length > 0;
    atualizarFerramentas();
    pedirDesenho();
  }

  // ---------- Guardar no aparelho ----------
  // Guarda a música (notas, BPM, grade) 0,3 s depois da última mudança
  function guardar() {
    clearTimeout(esperaGuardar);
    esperaGuardar = setTimeout(() => {
      try {
        localStorage.setItem(CHAVE_GUARDADO, JSON.stringify({ versao: 1, notas, bpm, grade, loop }));
      } catch {
        // (janela anônima / aparelho cheio: vale só até fechar o app)
      }
    }, 300);
  }

  // ---------- Desfazer ----------
  // Tira uma "foto" de como estava, ANTES de mudar (criar, apagar, arrastar, colar, loop)
  function lembrar() {
    historico.push({ notas: notas.map((n) => [...n]), loop: { ...loop } });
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
    // (desfez no meio de um arrasto: o arrasto termina)
    if (gesto && gesto.tipo !== 'pinca' && gesto.tipo !== 'teclas') gesto = null;
    notas = foto.notas;
    selecionadas.clear(); // (as notas da foto são outras listas: a seleção recomeça)
    trocarLoop(foto.loop);
    notasMudaram();
  }

  // ---------- Seleção (P4) ----------
  function ligarSelecao(ligar) {
    modoSelecao = ligar;
    if (!ligar) selecionadas.clear();
    botaoSelecionar.classList.toggle('escolhido', ligar);
    botaoSelecionar.setAttribute('aria-pressed', ligar);
    ferramentas.hidden = !ligar;
    subirNaBarra.hidden = subirNaLinha.hidden = !ligar;
    tela.classList.toggle('selecionando', ligar); // (o CSS manda a Grade para o ⋯)
    if (!ligar) abrirOpcoes(false);
    if (gesto?.tipo === 'retangulo') gesto = null;
    atualizarFerramentas();
    pedirDesenho();
  }
  // Contador e botões que não valem agora ficam apagados
  function atualizarFerramentas() {
    for (const n of selecionadas) if (!notas.includes(n)) selecionadas.delete(n);
    contador.textContent = selecionadas.size;
    botaoCopiar.disabled = botaoDuplicar.disabled = botaoApagar.disabled = selecionadas.size === 0;
    for (const b of botoesSubir) b.disabled = selecionadas.size === 0;
    botaoColar.disabled = !copiado;
    botaoTudo.disabled = notas.length === 0;
  }
  botaoSelecionar.addEventListener('click', () => ligarSelecao(!modoSelecao));
  function selecionarTudo() {
    if (!modoSelecao) ligarSelecao(true);
    for (const n of notas) selecionadas.add(n);
    atualizarFerramentas();
    pedirDesenho();
  }
  function apagarSelecionadas() {
    if (!selecionadas.size) return;
    lembrar();
    notas = notas.filter((n) => !selecionadas.has(n));
    selecionadas.clear();
    notasMudaram();
  }
  // O "bloco" da seleção vai de um tempo inteiro a outro (ex.: notas de 0,5 a 3,75 = 0 a 4).
  // Colar/Duplicar põem a cópia logo depois do fim do bloco.
  function blocoDe(lista) {
    let ini = Infinity;
    let fim = 0;
    for (const n of lista) {
      ini = Math.min(ini, n[0]);
      fim = Math.max(fim, n[0] + n[1]);
    }
    ini = Math.floor(ini + 1e-9);
    return { ini, fim: Math.max(ini + 1, Math.ceil(fim - 1e-9)) };
  }
  function copiar() {
    if (!selecionadas.size) return;
    const lista = [...selecionadas];
    const { ini, fim } = blocoDe(lista);
    copiado = { notas: lista.map((n) => [n[0] - ini, n[1], n[2]]), largura: fim - ini };
    colarEm = fim;
    atualizarFerramentas();
  }
  // Cola em "colarEm" (e o próximo Colar emenda logo depois). As coladas ficam selecionadas.
  function colar() {
    if (!copiado || colarEm >= AREA_TEMPOS) return;
    const novas = copiado.notas
      .filter((n) => colarEm + n[0] < AREA_TEMPOS)
      .slice(0, MAX_NOTAS - notas.length)
      .map((n) => [colarEm + n[0], Math.min(n[1], AREA_TEMPOS - colarEm - n[0]), n[2]]);
    if (!novas.length) return;
    lembrar();
    notas.push(...novas);
    if (!modoSelecao) ligarSelecao(true);
    selecionadas.clear();
    for (const n of novas) selecionadas.add(n);
    colarEm += copiado.largura;
    notasMudaram();
  }
  function duplicar() {
    if (!selecionadas.size) return;
    copiar();
    colar();
  }
  // Sobe/desce as selecionadas (±1 = semitom, ±12 = oitava). Se alguma sairia da grade (abaixo
  // de C-1 ou acima de G9), anda só até onde todas cabem. Toques seguidos (< 800 ms) = 1 passo no
  // Desfazer. Ouve-se a mais aguda.
  let ultimaSubida = 0;
  function transporSelecionadas(semitons) {
    if (!selecionadas.size) return;
    let menor = NOTA_MAX;
    let maior = NOTA_MIN;
    for (const n of selecionadas) {
      menor = Math.min(menor, n[2]);
      maior = Math.max(maior, n[2]);
    }
    const anda = Math.min(Math.max(semitons, NOTA_MIN - menor), NOTA_MAX - maior);
    if (!anda) return;
    const agora = performance.now();
    if (agora - ultimaSubida > 800) lembrar();
    ultimaSubida = agora;
    for (const n of selecionadas) n[2] += anda;
    notasMudaram();
    const nota = maior + anda;
    tocarTecla(nota);
    setTimeout(() => {
      if (teclaTocando === nota && !gesto) soltarTecla();
    }, OUVIR_AO_CRIAR);
  }
  botaoTudo.addEventListener('click', selecionarTudo);
  botaoCopiar.addEventListener('click', copiar);
  botaoColar.addEventListener('click', colar);
  botaoDuplicar.addEventListener('click', duplicar);
  botaoApagar.addEventListener('click', apagarSelecionadas);

  // ---------- Loop manual (P4) ----------
  function trocarLoop(novo) {
    loop = { ...novo };
    regua = loop.manual ? REGUA_LOOP : REGUA_NORMAL;
    botaoLoop.classList.toggle('escolhido', loop.manual);
    botaoLoop.setAttribute('aria-pressed', loop.manual);
  }
  trocarLoop(loop);
  atualizarFerramentas();
  botaoLoop.addEventListener('click', () => {
    lembrar();
    // 1ª vez: a faixa começa igual ao loop automático de agora
    if (!loop.manual && loop.fim === null) trocarLoop({ manual: true, ini: 0, fim: comprimento() });
    else trocarLoop({ ...loop, manual: !loop.manual });
    notasMudaram();
  });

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
    moverCabeca(regiao().ini);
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
    if (!relogio || !contexto) return regiao().ini;
    const atraso = (contexto.baseLatency || 0) + (contexto.outputLatency || 0);
    const passou = Math.max(0, contexto.currentTime - atraso - relogio.tempo);
    const posicao = relogio.posicao + (passou * relogio.bpm) / 60;
    const { ini, fim } = regiao(); // (o motor conta do começo do loop)
    return ini + (posicao % (fim - ini));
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
    const { ini, fim } = regiao(); // (só as que tocam de verdade: começam dentro do loop)
    const agora = notas
      .filter(([inicio, duracao]) => inicio >= ini - 1e-9 && inicio < fim && posicao >= inicio && posicao < Math.min(inicio + duracao, fim))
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
      alturaGrade: altura - regua,
    };
  }
  // Mantém o zoom dentro dos limites e a vista dentro da grade (sem passar das pontas)
  function limitarVista(m) {
    // Menos zoom possível: 16 compassos na tela. Na 1ª vez (pxTempo 0): o loop inteiro na tela.
    const tempoMin = m.larguraGrade / (ZOOM_MAX_COMPASSOS * TEMPOS_POR_COMPASSO);
    const tempoMax = Math.max(tempoMin, TEMPO_MAX);
    const inicial = m.larguraGrade / regiao().fim;
    vista.pxTempo = Math.min(Math.max(vista.pxTempo || inicial, tempoMin), tempoMax);
    vista.x = Math.min(Math.max(vista.x, 0), Math.max(0, AREA_TEMPOS - m.larguraGrade / vista.pxTempo));
    vista.linha = Math.min(Math.max(vista.linha, LINHA_MIN), LINHA_MAX);
    vista.y = Math.min(Math.max(vista.y, 0), Math.max(0, TOTAL_NOTAS * vista.linha - m.alturaGrade));
  }
  // Põe as notas da música no meio da tela, em pé (sem notas: o Dó central, C4)
  function centralizar(m) {
    const alturas = notas.map((n) => n[2]);
    const meio = alturas.length ? (Math.max(...alturas) + Math.min(...alturas)) / 2 : 60;
    // Música de exemplo ainda intacta: linhas mais baixas, se precisar, para ela aparecer inteira
    if (JSON.stringify(notas) === JSON.stringify(EXEMPLO_NOTAS)) {
      const linhas = Math.max(...alturas) - Math.min(...alturas) + 2; // (+ meia linha de folga de cada lado)
      vista.linha = Math.max(LINHA_MIN, Math.min(vista.linha, m.alturaGrade / linhas));
    }
    vista.y = (NOTA_MAX - meio + 0.5) * vista.linha - m.alturaGrade / 2;
  }
  // Zoom (fx de lado, fy em pé) mantendo parado o ponto (px, py) que está debaixo do dedo/mouse
  function zoomEm(m, fx, fy, px, py) {
    const tempo = vista.x + (px - m.x0) / vista.pxTempo;
    const linhas = (py - regua + vista.y) / vista.linha;
    vista.pxTempo *= fx;
    vista.linha *= fy;
    limitarVista(m);
    vista.x = tempo - (px - m.x0) / vista.pxTempo;
    vista.y = linhas * vista.linha - (py - regua);
    limitarVista(m);
  }
  const notaEm = (y) => Math.floor(NOTA_MAX + 1 - (y - regua + vista.y) / vista.linha);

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
    if (p.y < regua) {
      // Loop manual: perto de uma alça = arrasta a alça; dentro da faixa = move o loop inteiro.
      // Fora disso (ou no loop automático), a régua rola para os lados.
      const alca = loop.manual && p.x >= m.x0 ? alcaNoPonto(p.x, m) : null;
      if (alca) gesto = { tipo: 'loop', alca, x: p.x, antes: { ...loop } };
      else gesto = { tipo: 'regua', x: p.x, xAntes: vista.x };
    } else if (p.x < m.teclas) {
      gesto = { tipo: 'teclas' };
      tocarTecla(notaEm(p.y));
    } else {
      const achada = notaNoPonto(p, m);
      if (achada) {
        // Pegou uma nota: arrastar move (ou estica, pela ponta direita). Movendo, ela soa
        // enquanto segura; esticando, fica muda (pedido do dono). No modo Selecionar, pegar uma
        // nota a põe na seleção, e arrastar leva todas as selecionadas juntas.
        const nota = achada.nota;
        const jaEstava = selecionadas.has(nota);
        if (modoSelecao && !jaEstava) {
          selecionadas.add(nota);
          atualizarFerramentas();
        }
        const grupo = (modoSelecao ? [...selecionadas] : [nota]).map((n) => ({ nota: n, antes: [...n] }));
        gesto = { tipo: 'nota', modo: achada.modo, nota, grupo, jaEstava, antes: [...nota], x: p.x, y: p.y, mexeu: false };
        notaAtiva = nota;
        ultimaDuracao = nota[1];
        if (achada.modo === 'mover') tocarTecla(nota[2]);
        else pedirDesenho(); // (contorno da nota pega)
        if (!modoSelecao) segurarParaSelecionar(gesto);
      } else if (modoSelecao) {
        // Modo Selecionar, no vazio: arrastar desenha o retângulo; tocar tira a seleção
        gesto = { tipo: 'retangulo', x: p.x, y: p.y, desenhando: false, caixa: null };
      } else {
        // Vazio: arrastar rola; tocar rápido (sem arrastar) cria uma nota (no fim do toque)
        gesto = { tipo: 'grade', x: p.x, y: p.y, xAntes: vista.x, yAntes: vista.y, rolando: false };
        segurarParaSelecionar(gesto);
      }
    }
  });
  // Segurar o dedo PARADO por meio segundo (como na área de trabalho do Windows) liga o modo
  // Selecionar sozinho: no vazio, arrastar em seguida já desenha o retângulo (e nada é criado);
  // numa nota, ela entra na seleção e arrastar leva as selecionadas. Mexeu antes (rolando /
  // arrastando a nota), soltou ou pôs o 2º dedo = não acontece nada.
  function segurarParaSelecionar(g) {
    setTimeout(() => {
      if (gesto !== g || modoSelecao || dedos.size !== 1) return;
      if (g.tipo === 'grade' && g.rolando) return;
      if (g.tipo === 'nota' && g.mexeu) return;
      try {
        navigator.vibrate?.(15); // (um toquinho, nos aparelhos que deixam)
      } catch {
        // (sem vibração)
      }
      ligarSelecao(true);
      if (g.tipo === 'grade') {
        gesto = { tipo: 'retangulo', x: g.x, y: g.y, desenhando: false, caixa: null };
      } else {
        selecionadas.add(g.nota);
        g.grupo = [{ nota: g.nota, antes: [...g.nota] }];
        g.jaEstava = false; // (soltar sem mexer não tira da seleção)
        atualizarFerramentas();
        pedirDesenho();
      }
    }, SEGURAR);
  }
  // Qual alça do loop manual está debaixo do dedo (x na régua): 'ini', 'fim', 'faixa' ou null
  function alcaNoPonto(x, m) {
    const xIni = m.x0 + (loop.ini - vista.x) * vista.pxTempo;
    const xFim = m.x0 + (loop.fim - vista.x) * vista.pxTempo;
    const dIni = Math.abs(x - xIni);
    const dFim = Math.abs(x - xFim);
    if (Math.min(dIni, dFim) <= ALCA_LOOP) return dFim <= dIni ? 'fim' : 'ini';
    if (x > xIni && x < xFim) return 'faixa';
    return null;
  }
  // Arrastar a alça (ou a faixa): gruda nos tempos (com a Grade em Off, nos compassos)
  function arrastarLoop(p) {
    const { alca, antes } = gesto;
    const passo = grade ? 1 : TEMPOS_POR_COMPASSO;
    const anda = Math.round((p.x - gesto.x) / vista.pxTempo / passo) * passo;
    const largura = antes.fim - antes.ini;
    let { ini, fim } = antes;
    if (alca === 'ini') ini = Math.min(Math.max(0, Math.round((antes.ini + anda) / passo) * passo), fim - passo);
    else if (alca === 'fim') fim = Math.max(Math.min(AREA_TEMPOS, Math.round((antes.fim + anda) / passo) * passo), ini + passo);
    else {
      ini = Math.min(Math.max(0, antes.ini + anda), AREA_TEMPOS - largura);
      fim = ini + largura;
    }
    if (ini === loop.ini && fim === loop.fim) return;
    if (!gesto.lembrou) {
      lembrar(); // (o arrasto inteiro = um passo só no Desfazer)
      gesto.lembrou = true;
    }
    trocarLoop({ manual: true, ini, fim });
    notasMudaram();
  }
  // Retângulo de seleção: seleciona as notas que ele encosta (troca a seleção de antes)
  function arrastarRetangulo(p, m) {
    const t0 = tempoEm(Math.min(p.x, gesto.x), m);
    const t1 = tempoEm(Math.max(p.x, gesto.x), m);
    const alta = notaEm(Math.min(p.y, gesto.y));
    const baixa = notaEm(Math.max(p.y, gesto.y));
    gesto.caixa = { t0, t1, alta, baixa };
    selecionadas.clear();
    for (const n of notas) {
      if (n[2] <= alta && n[2] >= baixa && n[0] < t1 && n[0] + n[1] > t0) selecionadas.add(n);
    }
    atualizarFerramentas();
    pedirDesenho();
  }
  canvas.addEventListener('pointermove', (evento) => {
    if (!dedos.has(evento.pointerId)) return;
    const p = pontoDe(evento);
    dedos.set(evento.pointerId, p);
    if (!gesto) return;
    const m = medir();
    if (gesto.tipo === 'pinca') {
      if (dedos.size >= 2) moverPinca();
    } else if (gesto.tipo === 'loop') {
      arrastarLoop(p);
    } else if (gesto.tipo === 'retangulo') {
      if (!gesto.desenhando && Math.hypot(p.x - gesto.x, p.y - gesto.y) > ARRASTO) gesto.desenhando = true;
      if (gesto.desenhando) arrastarRetangulo(p, m);
    } else if (gesto.tipo === 'regua') {
      vista.x = gesto.xAntes - (p.x - gesto.x) / vista.pxTempo;
      limitarVista(m);
      pedirDesenho();
    } else if (gesto.tipo === 'teclas') {
      // Deslizar nas teclas vai tocando nota por nota (igual ao teclado do synth)
      const nota = notaEm(p.y);
      if (nota !== teclaTocando && nota >= NOTA_MIN && nota <= NOTA_MAX && p.y >= regua) {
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
      if (modoSelecao) {
        // Toque (sem arrastar) numa nota que já estava selecionada: sai da seleção
        if (valeu && !gesto.mexeu && gesto.jaEstava) selecionadas.delete(gesto.nota);
        atualizarFerramentas();
      } else if (valeu && !gesto.mexeu) tocouNaNota(gesto.nota);
      else ultimoToque = null;
      pedirDesenho();
    }
    if (gesto?.tipo === 'retangulo') {
      if (!gesto.desenhando && valeu) {
        selecionadas.clear(); // tocar no vazio = tira a seleção
        atualizarFerramentas();
      }
      gesto.caixa = null;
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
  // (Modo Selecionar: o grupo inteiro anda/estica o mesmo tanto que a nota pega, sem sair da grade.)
  function arrastarNota(p) {
    const { nota, antes, grupo } = gesto;
    const anda = (p.x - gesto.x) / vista.pxTempo;
    const [ini0, dur0, alt0] = antes;
    let dIni = 0;
    let dAlt = 0;
    let dDur = 0;
    if (gesto.modo === 'mover') {
      // Quanto anda: a nota pega gruda na grade; o grupo não passa das pontas da grade
      let menorIni = Infinity, maiorFim = 0, menorAlt = NOTA_MAX, maiorAlt = NOTA_MIN;
      for (const { antes: a } of grupo) {
        menorIni = Math.min(menorIni, a[0]);
        maiorFim = Math.max(maiorFim, a[0] + a[1]);
        menorAlt = Math.min(menorAlt, a[2]);
        maiorAlt = Math.max(maiorAlt, a[2]);
      }
      dIni = Math.min(Math.max(-menorIni, grudar(ini0 + anda) - ini0), AREA_TEMPOS - maiorFim);
      dAlt = Math.min(Math.max(NOTA_MIN - menorAlt, -Math.round((p.y - gesto.y) / vista.linha)), NOTA_MAX - maiorAlt);
    } else {
      const menor = Math.min(dur0, grade || DURACAO_MIN_LIVRE);
      dDur = Math.min(Math.max(menor, grudar(ini0 + dur0 + anda) - ini0), AREA_TEMPOS - ini0) - dur0;
    }
    const novaAltura = alt0 + dAlt;
    if (ini0 + dIni === nota[0] && dur0 + dDur === nota[1] && novaAltura === nota[2]) return;
    if (!gesto.lembrou) {
      lembrar(); // (o arrasto inteiro = um passo só no Desfazer)
      gesto.lembrou = true;
    }
    if (novaAltura !== nota[2]) {
      soltarTecla(); // mudou de altura: ouve a nota nova
      tocarTecla(novaAltura);
    }
    for (const { nota: n, antes: a } of grupo) {
      n[0] = a[0] + dIni;
      n[2] = a[2] + dAlt;
      // (esticando, cada nota fica com pelo menos 1 passo da grade ou o tamanho que já tinha)
      const menorDela = Math.min(a[1], grade || DURACAO_MIN_LIVRE);
      n[1] = Math.min(Math.max(menorDela, a[1] + dDur), AREA_TEMPOS - n[0]);
    }
    ultimaDuracao = nota[1];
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
      bloco: ler('--pr-bloco'),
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
    const yDa = (nota) => regua + (NOTA_MAX - nota) * linha - vista.y;
    const xDe = (tempo) => x0 + (tempo - vista.x) * pxTempo;
    // Só as notas e tempos que aparecem na tela são desenhados
    const topo = Math.min(NOTA_MAX, Math.floor(NOTA_MAX + 1 - vista.y / linha));
    const baixo = Math.max(NOTA_MIN, Math.floor(NOTA_MAX - (vista.y + alturaGrade) / linha));
    const tempoFim = Math.min(AREA_TEMPOS, vista.x + larguraGrade / pxTempo);

    // ----- Grade (recortada na parte dela) -----
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, regua, larguraGrade, alturaGrade);
    ctx.clip();
    // Fundo das linhas (linha de tecla preta mais escura) e separação entre oitavas
    for (let nota = topo; nota >= baixo; nota--) {
      const y = yDa(nota);
      ctx.fillStyle = ehPreta(nota) ? cores.linhaEscura : cores.linhaClara;
      ctx.fillRect(x0, y, larguraGrade, linha);
      ctx.fillStyle = nota % 12 === 0 ? cores.guiaForte : cores.fina;
      ctx.fillRect(x0, y + linha - 1, larguraGrade, 1);
    }
    // A cada 4 compassos o fundo muda um pouco de tom (como nas DAWs): compassos 5–8, 13–16...
    // ficam com uma camada clara por cima (--pr-bloco), para achar o lugar na música
    const BLOCO = 4 * TEMPOS_POR_COMPASSO;
    ctx.fillStyle = cores.bloco;
    for (let t = Math.floor(vista.x / BLOCO) * BLOCO; t < tempoFim; t += BLOCO) {
      if ((t / BLOCO) % 2 === 1) ctx.fillRect(xDe(t), regua, BLOCO * pxTempo, alturaGrade);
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
      ctx.fillRect(Math.round(x), regua, compasso ? 2 : 1, alturaGrade);
    }
    const { ini: loopIni, fim: loopFim } = regiao();
    const xLoop = xDe(loopFim);
    const xLoopIni = xDe(loopIni);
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
      const selecionada = selecionadas.has(essa);
      if (selecionada) {
        // Selecionada: mais clara, com contorno
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.55;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = cores.texto;
        ctx.stroke();
      }
      // A nota sendo arrastada ganha um contorno
      if (essa === notaAtiva && !selecionada) {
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
    // Fora do loop: mais escuro (por cima das notas: as de fora não tocam), com uma linha
    // marcando onde o loop volta ao começo (e, no loop manual, onde ele começa)
    ctx.fillStyle = cores.fundo;
    ctx.globalAlpha = 0.5;
    if (xLoop < largura) ctx.fillRect(Math.max(x0, xLoop), regua, largura - Math.max(x0, xLoop), alturaGrade);
    if (xLoopIni > x0) ctx.fillRect(x0, regua, Math.min(xLoopIni, largura) - x0, alturaGrade);
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = cores.nota;
    if (xLoop < largura) ctx.fillRect(Math.round(xLoop) - 1, regua, 2, alturaGrade);
    if (loop.manual && xLoopIni > x0 && xLoopIni < largura) ctx.fillRect(Math.round(xLoopIni) - 1, regua, 2, alturaGrade);
    ctx.globalAlpha = 1;
    // Retângulo de seleção (o dedo arrastando no modo Selecionar)
    const ret = gesto?.tipo === 'retangulo' ? gesto.caixa : null;
    if (ret) {
      const rx = xDe(ret.t0);
      const ry = yDa(ret.alta);
      const rw = (ret.t1 - ret.t0) * pxTempo;
      const rh = (ret.alta - ret.baixa + 1) * linha;
      ctx.fillStyle = cores.nota;
      ctx.globalAlpha = 0.12;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.globalAlpha = 1;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = cores.nota;
      ctx.strokeRect(rx + 0.5, ry + 0.5, rw, rh);
      ctx.setLineDash([]);
    }
    ctx.restore();

    // ----- Régua: número do compasso e dos tempos + faixa do loop -----
    ctx.fillStyle = cores.barra;
    ctx.fillRect(0, 0, largura, regua);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, 0, larguraGrade, regua);
    ctx.clip();
    ctx.fillStyle = cores.nota;
    if (loop.manual) {
      // Loop manual: faixa azul com uma alça (triângulo) em cada ponta, para arrastar
      ctx.globalAlpha = 0.28;
      ctx.fillRect(xLoopIni, 2, xLoop - xLoopIni, regua - 4);
      ctx.globalAlpha = 1;
    } else {
      ctx.globalAlpha = 0.45;
      ctx.fillRect(xLoopIni, regua - 4, xLoop - xLoopIni, 4);
      ctx.globalAlpha = 1;
    }
    ctx.textBaseline = 'alphabetic';
    // Só o número de cada compasso (pedido do dono: sem os "1.2", "1.3" dos tempos)
    ctx.fillStyle = cores.texto;
    ctx.font = '700 11px system-ui, sans-serif';
    const primeiro = Math.floor(vista.x / TEMPOS_POR_COMPASSO) * TEMPOS_POR_COMPASSO;
    for (let t = primeiro; t < tempoFim; t += TEMPOS_POR_COMPASSO) {
      const afasta = loop.manual && t === loopIni ? 15 : 4; // (não fica embaixo da alça)
      ctx.fillText(`${t / TEMPOS_POR_COMPASSO + 1}`, xDe(t) + afasta, regua - (loop.manual ? 9 : 7));
    }
    if (loop.manual) {
      ctx.fillStyle = cores.nota;
      ctx.beginPath();
      ctx.moveTo(xLoopIni, 2);
      ctx.lineTo(xLoopIni + 13, 2);
      ctx.lineTo(xLoopIni, regua - 2);
      ctx.closePath();
      ctx.moveTo(xLoop, 2);
      ctx.lineTo(xLoop - 13, 2);
      ctx.lineTo(xLoop, regua - 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // ----- Teclas do piano (as que estão tocando acendem) e o nome das notas -----
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, regua, teclas, alturaGrade);
    ctx.clip();
    ctx.fillStyle = cores.preta;
    ctx.fillRect(0, regua, teclas, alturaGrade);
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
    ctx.fillRect(0, 0, teclas, regua);

    cabeca.style.top = `${regua - 8}px`;
    moverCabeca(tocando ? ultimaPosicao : loopIni); // (parada, a linha fica no começo do loop)
  }

  return { abrir, fechar, receber, aberto: () => !tela.hidden };
}
