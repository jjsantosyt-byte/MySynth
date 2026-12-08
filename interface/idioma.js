// interface/idioma.js
// Idioma do app: português (padrão) ou inglês.
//
// Como a tradução funciona: os textos continuam escritos em português no código (fácil de
// manter). Com o app em inglês, um "tradutor" olha a tela e troca cada texto pela versão em
// inglês desta lista — inclusive os que aparecem depois (listas, janelas, recados, knobs),
// porque ele fica observando as mudanças da tela. Textos com partes que variam (nomes,
// números) usam os MODELOS. Números com vírgula viram ponto (0,30 Hz → 0.30 Hz).
// Os nomes dos presets de fábrica já são em inglês (não passam por aqui).
// Trocar o idioma recarrega o app (mais simples e à prova de esquecimentos).
//
// Texto novo na tela? Coloque a tradução em TEXTOS (ou um modelo em MODELOS).

const CHAVE_IDIOMA = 'mysynth.idioma.v1';

export function lerIdioma() {
  try {
    const idioma = localStorage.getItem(CHAVE_IDIOMA);
    return idioma === 'pt' || idioma === 'en' ? idioma : null;
  } catch {
    return null;
  }
}

export function guardarIdioma(idioma) {
  try {
    localStorage.setItem(CHAVE_IDIOMA, idioma);
  } catch {
    // janela anônima / sem permissão: vale só até fechar o app
  }
}

// Idioma desta abertura do app (trocar = recarregar)
export const IDIOMA = lerIdioma() || 'pt';
export const EM_INGLES = IDIOMA === 'en';

// Troca o idioma: guarda e recarrega (se mudou)
export function mudarIdioma(idioma) {
  guardarIdioma(idioma);
  if (idioma !== IDIOMA) location.reload();
}

// ---------- Português → inglês ----------
const TEXTOS = new Map(
  Object.entries({
    // Barra de cima, abas, geral
    'Ligar som': 'Start sound',
    'Ligando...': 'Starting...',
    'Som ligado': 'Sound on',
    'Som parado': 'Sound stopped',
    Ligar: 'Start', // (versões curtas do botão, celular deitado estreito)
    Parado: 'Stopped',
    Oitava: 'Octave',
    'Oitava abaixo': 'Octave down',
    'Oitava acima': 'Octave up',
    Salvar: 'Save',
    Desfazer: 'Undo',
    Refazer: 'Redo',
    'Segura as notas depois de soltar as teclas': 'Keeps notes playing after you release the keys',
    // Piano roll
    'Abrir o piano roll': 'Open the piano roll',
    'Voltar ao synth (a música para)': 'Back to the synth (stops the music)',
    Tocar: 'Play',
    Parar: 'Stop',
    'Toque na grade para criar uma nota': 'Tap the grid to create a note',
    'Mais opções': 'More options',
    Selecionar: 'Select',
    'Selecionar várias notas': 'Select several notes',
    Tudo: 'All',
    'Selecionar tudo': 'Select all',
    Copiar: 'Copy',
    Colar: 'Paste',
    Duplicar: 'Duplicate',
    'Apagar as selecionadas': 'Delete selected',
    'Semitom acima': 'Semitone up',
    'Semitom abaixo': 'Semitone down',
    'Notas selecionadas': 'Selected notes',
    'Loop manual (arraste na régua)': 'Manual loop (drag on the ruler)',
    'Sem nome': 'Untitled',
    'Preset anterior': 'Previous preset',
    'Próximo preset': 'Next preset',
    'Som modificado (não salvo)': 'Sound changed (not saved)',
    'Menu do MySynth': 'MySynth menu',
    Filtro: 'Filter',
    'Páginas de efeitos': 'Effect pages',
    Fechar: 'Close',
    'em breve': 'coming soon',
    'Em breve': 'Coming soon',

    // Carregamento
    'Preparando o som…': 'Preparing the sound…',
    'Montando a tela…': 'Building the screen…',
    'Lendo suas wavetables…': 'Reading your wavetables…',
    'Carregando presets…': 'Loading presets…',
    Pronto: 'Ready',

    // Menu da logo, Configurações, Sobre
    Configurações: 'Settings',
    'Política de privacidade': 'Privacy policy',
    Arquivo: 'File',
    'Salvar nota como one shot (.wav)': 'Save note as one shot (.wav)',
    'Salvar escala como .wav': 'Save scale as .wav',
    'Gravar o que eu tocar (.wav)': 'Record what I play (.wav)',
    'Sobre o MySynth': 'About MySynth',
    'Idioma · Language': 'Language · Idioma',
    'Letras do teclado do computador, qualidade do som, vibração e restaurar tudo.':
      'Computer keyboard letters, sound quality, vibration and reset everything.',
    // Página "Teclado" e tamanho das teclas
    Teclado: 'Keyboard',
    'Abrir o teclado em tela cheia': 'Open the full-screen keyboard',
    'Voltar ao synth': 'Back to the synth',
    Teclas: 'Keys',
    Pequenas: 'Small',
    Médias: 'Medium',
    Grandes: 'Large',
    'Tamanho das teclas': 'Key size',
    'Teclas menores mostram mais oitavas; maiores ficam mais fáceis de acertar com o dedo.':
      'Smaller keys show more octaves; larger keys are easier to hit with your finger.',
    Tema: 'Theme',
    Básico: 'Basic',
    Comum: 'Standard',
    Claro: 'Light',
    'Sintetizador wavetable feito para tocar no celular: 3 osciladores, 2 filtros, 3 LFOs e 2 envelopes arrastáveis e 10 efeitos.':
      'A wavetable synthesizer made to play on your phone: 3 oscillators, 2 filters, 3 draggable LFOs and 2 envelopes, and 10 effects.',
    'Versão beta · novembro de 2026': 'Beta version · November 2026',
    Siga: 'Follow',
    // Medidor de desempenho (Configurações)
    'Medidor de desempenho': 'Performance meter',
    'Mostra no canto da tela quanto o motor de som está ocupado (100% = no limite), os atrasos do som (engasgos) e as travadas da tela. Ligar de novo zera os números.':
      'Shows in the corner of the screen how busy the sound engine is (100% = at the limit), sound delays (dropouts) and screen freezes. Turning it on again resets the numbers.',
    Motor: 'Engine',
    pico: 'peak',
    Atrasos: 'Delays',
    maior: 'max',
    Tela: 'Screen',
    'toque uma nota': 'play a note',
    Navegador: 'Browser',

    // Osciladores e wavetables
    Básica: 'Basic',
    Harmônicos: 'Harmonics',
    Formante: 'Formant',
    Seno: 'Sine',
    Triângulo: 'Triangle',
    Serra: 'Saw',
    Quadrada: 'Square',
    Quad: 'Square',
    Puro: 'Pure',
    Pouco: 'Few',
    Médio: 'Mid',
    Cheio: 'Full',
    Nível: 'Level',
    'Wavetable anterior': 'Previous wavetable',
    'Próxima wavetable': 'Next wavetable',
    'Modo de Warp anterior': 'Previous Warp mode',
    'Próximo modo de Warp': 'Next Warp mode',
    'Para qual filtro o oscilador vai': 'Which filter the oscillator goes to',
    'Para qual filtro o One Shot vai': 'Which filter the One Shot goes to',
    Fábrica: 'Factory',
    Minhas: 'Mine',
    'Importar .wav': 'Import .wav',
    'Importe um .wav de wavetable (ciclos de 2048 pontos, estilo Serum/Vital) ou uma onda de ciclo único.':
      'Import a wavetable .wav (2048-point cycles, Serum/Vital style) or a single-cycle wave.',
    'Não consegui apagar do aparelho (o navegador não deixou).': "Couldn't delete it from this device (the browser didn't allow it).",
    'Não consegui ler esse arquivo.': "Couldn't read this file.",
    'Esse arquivo não é um .wav.': "This file isn't a .wav.",
    'Esse .wav está incompleto (sem formato ou sem áudio).': 'This .wav is incomplete (no format or no audio).',
    'Esse .wav não tem canais de áudio.': 'This .wav has no audio channels.',
    'Esse .wav é curto demais para ser uma onda.': 'This .wav is too short to be a wave.',
    'Esse .wav não parece uma wavetable (ciclos de 2048 pontos) nem uma onda de ciclo único. Transformar samples comuns em wavetable fica para uma próxima etapa.':
      "This .wav doesn't look like a wavetable (2048-point cycles) or a single-cycle wave. Turning regular samples into wavetables will come later.",

    // One Shot (o knob Início traz o texto pronto por idioma: "Início" já é "Init", dos presets)
    Meus: 'Mine',
    'Importar som': 'Import sound',
    'Importe um som em .wav ou .mp3 (até 20 s). Com a nota no nome (ex.: Piano C4.wav), ele já entra afinado.':
      'Import a .wav or .mp3 sound (up to 20 s). With the note in its name (e.g. Piano C4.wav), it comes in tune.',
    'Lendo o som…': 'Reading the sound…',
    'Esse arquivo é grande demais (máximo 60 MB).': 'This file is too big (60 MB maximum).',
    'Não consegui ler esse arquivo. Use um som em .wav ou .mp3.': "Couldn't read this file. Use a .wav or .mp3 sound.",
    'Esse arquivo não tem som (só silêncio).': 'This file has no sound (only silence).',
    'Não há memória para esse som. Use um arquivo mais curto.': "There isn't enough memory for this sound. Use a shorter file.",
    Ligado: 'On',
    Desligado: 'Off',
    '1 som': '1 sound',
    'Som anterior': 'Previous sound',
    'Próximo som': 'Next sound',
    'Ligado: repete sem parar. Desligado: toca uma vez': 'On: repeats nonstop. Off: plays once',
    'O som acompanha a nota tocada': 'The sound follows the note you play',
    'Acordes: só a nota mais recente toca o som': 'Chords: only the newest note plays the sound',

    // Filtros e rotas
    'Filtro 1': 'Filter 1',
    'Filtro 2': 'Filter 2',
    'Passa pelo Filtro 1': 'Goes through Filter 1',
    'Passa pelo Filtro 2': 'Goes through Filter 2',
    'Passa pelo Filtro 1 e depois pelo Filtro 2': 'Goes through Filter 1, then Filter 2',
    'Passa pelos Filtros 1 e 2 ao mesmo tempo (paralelo)': 'Goes through Filters 1 and 2 at the same time (parallel)',

    // LFO
    'Serra ↑': 'Saw ↑',
    'Serra ↓': 'Saw ↓',
    Sen: 'Sin',
    Qd: 'Sq',
    Livre: 'Free',
    'Recomeça a cada nota': 'Restarts on every note',
    'Roda sem parar (as notas pegam ele andando)': 'Runs nonstop (notes catch it wherever it is)',
    // LFO desenhado (interface/lfo-desenho.js)
    Desenho: 'Draw',
    '· Desenho': '· Draw',
    Editar: 'Edit',
    'Editar o desenho do LFO': 'Edit the LFO drawing',
    Grade: 'Grid',
    Modelos: 'Shapes',
    'Rampa ↑': 'Ramp ↑',
    'Rampa ↓': 'Ramp ↓',
    Degraus: 'Steps',
    Onda: 'Wave',
    Espelhar: 'Mirror',
    'Tocar o desenho de trás para frente': 'Play the drawing backwards',

    // Efeitos
    // (nomes curtos: celular deitado estreito, página Cor)
    'Satur.': 'Sat.',
    'Distorç.': 'Dist.',
    'Válv.': 'Tube',
    'Trans.': 'Trans.',
    Cor: 'Color',
    'Filtro Track': 'Track Filter',
    Espaço: 'Space',
    Saturação: 'Saturation',
    Distorção: 'Distortion',
    Fita: 'Tape',
    Válvula: 'Tube',
    Suave: 'Soft',
    Dura: 'Hard',
    Tom: 'Tone',
    Aberto: 'Open',
    Grave: 'Low',
    Agudo: 'High',
    Saída: 'Output',
    Ganho: 'Gain',
    Brilho: 'Bright',
    Tamanho: 'Size',
    Tempo: 'Time',

    // Global
    Voz: 'Voice',
    Vozes: 'Voices',
    'Poly: acordes · Mono: uma nota por vez': 'Poly: chords · Mono: one note at a time',
    'notas ao mesmo tempo (Poly)': 'notes at once (Poly)',
    'notas ao mesmo tempo (Poly · máx. 6 no celular)': 'notes at once (Poly · max. 6 on phones)',
    'deslizar não reinicia o envelope (Mono)': "sliding doesn't restart the envelope (Mono)",
    'Legato só funciona no modo Mono': 'Legato only works in Mono mode',
    Sempre: 'Always',
    'Emende as notas para escorregar (ou ligue "Sempre")': 'Overlap notes to glide (or turn on "Always")',
    Qualidade: 'Quality',

    // Presets
    'Exportar todos os meus': 'Export all mine',
    Importar: 'Import',
    meu: 'mine',
    'Exportar só este preset (.synth)': 'Export only this preset (.synth)',
    'Salvar preset': 'Save preset',
    Nome: 'Name',
    Categoria: 'Category',
    Cancelar: 'Cancel',
    Confirmar: 'Confirm',
    Apagar: 'Delete',
    Substituir: 'Replace',
    'Nome do preset': 'Preset name',
    Início: 'Init',
    Baixo: 'Bass',
    Outros: 'Other',
    'Dê um nome ao preset.': 'Give the preset a name.',
    'Esse nome é de um preset que vem com o app. Escolha outro.': 'That name belongs to a preset that comes with the app. Choose another.',
    'Não consegui salvar: o navegador não deixou gravar neste aparelho.': "Couldn't save: the browser didn't allow saving on this device.",
    'Não consegui apagar: o navegador não deixou gravar.': "Couldn't delete: the browser didn't allow saving.",
    'Você ainda não salvou nenhum preset.': "You haven't saved any presets yet.",
    'Não consegui exportar.': "Couldn't export.",
    'Não consegui guardar: o navegador não deixou gravar.': "Couldn't save: the browser didn't allow it.",
    'Esse arquivo não parece ser de presets do MySynth.': "This file doesn't look like MySynth presets.",

    // Avisos
    'O motor de som parou por um erro. Recarregue o app para voltar a tocar.':
      'The sound engine stopped because of an error. Reload the app to play again.',
    'Este navegador não liberou o motor de som. Abra pelo endereço http://localhost:8080 (no computador) ou por um endereço https (no celular).':
      "This browser didn't allow the sound engine. Open it at http://localhost:8080 (on a computer) or at an https address (on a phone).",
  })
);

// Traduz uma parte (usado dentro dos modelos): o próprio texto se não houver tradução
const parte = (texto) => traduzirTexto(texto);

const MODELOS = [
  // LFO desenhado
  [/^(\d+) \/ (\d+) pontos$/, (m) => `${m[1]} / ${m[2]} points`],
  [/^Máximo de (\d+) pontos\.$/, (m) => `Maximum of ${m[1]} points.`],
  [/^Grade (Off|[\d/]+)$/, (m) => `Grid ${m[1]}`],
  [/^(LFO \d) · Desenho$/, (m) => `${m[1]} · Draw`],
  [/^Arraste a ficha (.+) até um controle \(ou toque nela e depois no controle\)\.$/, (m) => `Drag the ${m[1]} chip onto a control (or tap it, then tap the control).`],
  [/^Toque nos controles para ligar o (.+)\. Toque na ficha de novo para terminar\.$/, (m) => `Tap controls to connect ${m[1]}. Tap the chip again to finish.`],
  [/^Toque nos controles para ligar o (.+)\. Toque no M para terminar\.$/, (m) => `Tap controls to connect ${m[1]}. Tap M to finish.`],
  [/^Quantidade: (.+) → (.+)$/, (m) => `Amount: ${m[1]} → ${parte(m[2])}`],
  [/^Remover ligação com (.+)$/, (m) => `Remove connection to ${parte(m[1])}`],
  [/^Nível ([ABC])$/, (m) => `Level ${m[1]}`],
  // Knob de efeito na lista de ligações: "Distorção · Tom" → "Distortion · Tone"
  [/^(Saturação|Distorção|Filtro Track|EQ|Compressor|Phaser|Flanger|Chorus|Delay|Reverb) · (.+)$/, (m) => `${parte(m[1])} · ${parte(m[2])}`],
  [/^Apagar o preset "(.+)"\? Isso não pode ser desfeito\.$/, (m) => `Delete the preset "${m[1]}"? This can't be undone.`],
  [/^Apagar a wavetable "(.+)" deste aparelho\? Presets que usam ela passam a abrir com a Básica\.$/, (m) => `Delete the wavetable "${m[1]}" from this device? Presets that use it will open with Basic.`],
  [/^Apagar o som "(.+)"\? Presets que usam ele ficam sem esse som\.$/, (m) => `Delete the sound "${m[1]}"? Presets that use it will lose this sound.`],
  [/^"(.+)" apagado\.$/, (m) => `"${m[1]}" deleted.`],
  [/^O som "(.+)" não está neste aparelho: o One Shot fica em silêncio\.$/, (m) => `The sound "${m[1]}" isn't on this device: One Shot stays silent.`],
  [
    /^"(.+)" (substituído|importado)\. Nota base: (\S+?)( \(não achei a nota no nome; ajuste em Base\))?\.( Usei só os primeiros (\d+) s\.)?( Atenção: não consegui guardar no aparelho, ele some ao fechar o app\.)?$/,
    (m) =>
      `"${m[1]}" ${m[2] === 'substituído' ? 'replaced' : 'imported'}. Base note: ${m[3]}` +
      (m[4] ? ' (no note found in the name; adjust it in Base).' : '.') +
      (m[5] ? ` Only the first ${m[6]} s were used.` : '') +
      (m[7] ? " Warning: couldn't save it on this device; it will disappear when you close the app." : ''),
  ],
  [/^Não consegui abrir o som "(.+)"\.$/, (m) => `Couldn't open the sound "${m[1]}".`],
  [/^Exportar (.+)$/, (m) => `Export ${m[1]}`],
  [/^Apagar (.+)$/, (m) => `Delete ${m[1]}`],
  [/^Oscilador ([ABC]): mostrar Pan, Blend, Phase e Rand$/, (m) => `Oscillator ${m[1]}: show Pan, Blend, Phase and Rand`],
  [/^Oscilador ([ABC]): voltar para a página Onda$/, (m) => `Oscillator ${m[1]}: back to the Wave page`],
  [/^Oscilador ([ABC]) (ligado|desligado)$/, (m) => `Oscillator ${m[1]} ${m[2] === 'ligado' ? 'on' : 'off'}`],
  [/^(Ligado|Desligado): toque para (desligar|ligar)$/, (m) => `${m[1] === 'Ligado' ? 'On' : 'Off'}: tap to turn ${m[2] === 'ligar' ? 'on' : 'off'}`],
  [/^Rota de filtro: (.+)\. Toque para trocar\.$/, (m) => `Filter route: ${parte(m[1])}. Tap to change.`],
  [/^(.+): (mais|menos)$/, (m) => `${parte(m[1])}: ${m[2] === 'mais' ? 'more' : 'less'}`],
  [/^(.+) → (.+?)  (\d+%)$/, (m) => `${parte(m[1])} → ${parte(m[2])}  ${m[3]}`],
  [/^(.+) (\d+%)$/, (m) => `${parte(m[1])} ${m[2]}`],
  [/^A wavetable "(.+)" não está neste aparelho: usando a Básica\.$/, (m) => `The wavetable "${m[1]}" isn't on this device: using Basic.`],
  [/^Não consegui carregar alguns presets do app \((.+)\)\.$/, (m) => `Couldn't load some of the app's presets (${m[1]}).`],
  [/^(.+): em breve\.$/, (m) => `${parte(m[1])}: coming soon.`],
  [
    /^Soft clipper segurando picos ~(\d+) dB acima do máximo \(o som pode ficar mais sujo\)\. Se não quiser, abaixe o Volume ou o Nível dos osciladores\.$/,
    (m) => `Soft clipper holding peaks ~${m[1]} dB above the maximum (the sound may get dirtier). If you don't want that, lower the Volume or the oscillator Level.`,
  ],
  [/^Não consegui ligar o som: (.*)$/, (m) => `Couldn't start the sound: ${m[1]}`],
  [/^"(.+)" exportado(.*)\.$/, (m) => `"${m[1]}" exported${extrasDoArquivo(m[2])}.`],
  [/^(\d+) preset\(s\) exportado\(s\)(.*)\.$/, (m) => `${m[1]} preset(s) exported${extrasDoArquivo(m[2])}.`],
  [/^(\d+) preset\(s\) importado\(s\)(.*)\.$/, (m) => `${m[1]} preset(s) imported${extrasDoArquivo(m[2])}.`],
  [/^Já existe um preset seu chamado "(.+)": ele será substituído\.$/, (m) => `You already have a preset called "${m[1]}": it will be replaced.`],
  [/^"(.+)" apagada\.$/, (m) => `"${m[1]}" deleted.`],
  [
    /^"(.+)" (substituída|importada): (\d+) frame\(s\)(?: \(o arquivo tem (\d+); guardei (\d+) espalhados\))?\.( Atenção: não consegui guardar no aparelho, ela some ao fechar o app\.)?$/,
    (m) =>
      `"${m[1]}" ${m[2] === 'substituída' ? 'replaced' : 'imported'}: ${m[3]} frame(s)` +
      (m[4] ? ` (the file has ${m[4]}; kept ${m[5]} spread across it)` : '') +
      '.' +
      (m[6] ? " Warning: couldn't save it on this device; it will disappear when you close the app." : ''),
  ],
  [/^Formato de \.wav não suportado \((\d+) bits, código (\d+)\)\.$/, (m) => `Unsupported .wav format (${m[1]} bits, code ${m[2]}).`],
  // "Categoria · Nome" (título do nome do preset) e outros pares com "·"
  [/^(.+) · (.+)$/, (m) => `${parte(m[1])} · ${parte(m[2])}`],
];

// Pedaços opcionais das mensagens de presets
function extrasDoArquivo(texto) {
  return texto
    .replace(/^ \(com /, ' (with ')
    .replace(/ e (?=\d)/g, ' and ')
    .replace(/(\d+) wavetable\(s\) importada\(s\)/, '$1 imported wavetable(s)')
    .replace(/(\d+) som\(ns\) importado\(s\)/, '$1 imported sound(s)')
    .replace(/(\d+) wavetable\(s\) nova\(s\)/, '$1 new wavetable(s)')
    .replace(/(\d+) som\(ns\) novo\(s\)/, '$1 new sound(s)')
    .replace(/(\d+) não coube\(ram\) no aparelho: some\(m\) ao fechar o app/, "$1 didn't fit on this device: gone when you close the app")
    .replace(/Atenção: faltou\(aram\) (\d+) som\(ns\) que não está\(ão\) neste aparelho/, "Warning: $1 sound(s) not on this device were left out");
}

// Traduz um texto inteiro (sem os espaços das pontas). Devolve o próprio texto se não souber.
function traduzirTexto(texto) {
  const direto = TEXTOS.get(texto);
  if (direto !== undefined) return direto;
  for (const [modelo, montar] of MODELOS) {
    const achado = modelo.exec(texto);
    if (achado) {
      const traduzido = montar(achado);
      if (traduzido !== texto) return traduzido;
    }
  }
  // Valores de knob etc.: "0,30 Hz" → "0.30 Hz" (só textos que começam com número)
  if (/^[-+−~]?\d/.test(texto) && /\d,\d/.test(texto)) return texto.replace(/(\d),(\d)/g, '$1.$2');
  return texto;
}

// Para textos que não passam pela tela (ex.: perguntas de confirmação)
export function t(texto) {
  return EM_INGLES ? traduzirTexto(texto) : texto;
}

// ---------- O tradutor da tela (só com o app em inglês) ----------
const ATRIBUTOS = ['aria-label', 'title', 'placeholder'];

function traduzirNoTexto(no) {
  const valor = no.nodeValue;
  const limpo = valor.trim();
  if (!limpo) return;
  const traduzido = traduzirTexto(limpo);
  if (traduzido !== limpo) no.nodeValue = valor.replace(limpo, traduzido);
}

function traduzirAtributo(el, nome) {
  const valor = el.getAttribute(nome);
  if (!valor) return;
  const traduzido = traduzirTexto(valor.trim());
  if (traduzido !== valor.trim()) el.setAttribute(nome, traduzido);
}

function traduzirArvore(raiz) {
  if (raiz.nodeType === Node.TEXT_NODE) {
    traduzirNoTexto(raiz);
    return;
  }
  if (raiz.nodeType !== Node.ELEMENT_NODE || raiz.closest?.('script, style')) return;
  for (const nome of ATRIBUTOS) traduzirAtributo(raiz, nome);
  const caminhante = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  while (caminhante.nextNode()) {
    const no = caminhante.currentNode;
    if (no.nodeType === Node.TEXT_NODE) traduzirNoTexto(no);
    else for (const nome of ATRIBUTOS) traduzirAtributo(no, nome);
  }
}

if (EM_INGLES) {
  document.documentElement.lang = 'en';
  traduzirArvore(document.body);
  // Tudo que aparecer ou mudar depois também é traduzido
  new MutationObserver((mudancas) => {
    for (const m of mudancas) {
      if (m.type === 'childList') m.addedNodes.forEach(traduzirArvore);
      else if (m.type === 'characterData') traduzirNoTexto(m.target);
      else if (m.type === 'attributes') traduzirAtributo(m.target, m.attributeName);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
}
