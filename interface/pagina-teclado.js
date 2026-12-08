// interface/pagina-teclado.js
// Página "Teclado": o mesmo teclado de baixo da tela, só que ocupando quase a tela toda
// (as abas e os cartões somem; a barra de cima continua: preset, Hold, oitava, volume).
// Abre pelo botão "Teclado" na fileira das abas; "‹ Synth" (ou Esc) volta para os knobs.
//
// Também cuida do TAMANHO DAS TECLAS (pedido de um testador: "change the scale of the keys"):
// Pequenas / Médias / Grandes. Vale para o teclado da página e para o de baixo da tela normal,
// e fica guardado no aparelho. Dá para trocar aqui na página e nas Configurações.

import { criar } from './janela.js';
import { icone } from './icones.js';

// ---------- Tamanho das teclas ----------
const GAVETA = 'mysynth.teclas.v1';
export const TAMANHOS_TECLAS = ['p', 'm', 'g'];
export const NOMES_TAMANHO = { p: 'Pequenas', m: 'Médias', g: 'Grandes' };
// Largura mínima de cada tecla branca (px) e o máximo de oitavas na tela.
// Médias = como sempre foi (48 px, até 4 oitavas).
const LARGURA = { p: 34, m: 48, g: 68 };
const MAX_OITAVAS = { p: 6, m: 4, g: 4 };

function lerGuardado() {
  try {
    const valor = localStorage.getItem(GAVETA);
    return TAMANHOS_TECLAS.includes(valor) ? valor : 'm';
  } catch {
    return 'm';
  }
}
let tamanho = lerGuardado();

export const tamanhoTeclas = () => tamanho;
export const larguraTecla = () => LARGURA[tamanho];
export const maxOitavas = () => MAX_OITAVAS[tamanho];

// Troca o tamanho, guarda e avisa quem precisa (o principal.js refaz o teclado; os botões
// da página e das Configurações se marcam de novo).
export function mudarTamanhoTeclas(novo) {
  if (!TAMANHOS_TECLAS.includes(novo) || novo === tamanho) return;
  tamanho = novo;
  try {
    localStorage.setItem(GAVETA, novo);
  } catch {
    // sem espaço / janela anônima: vale até fechar o app
  }
  window.dispatchEvent(new CustomEvent('tamanho-teclas'));
}

// Grupo de botões [Pequenas | Médias | Grandes] (usado na página e nas Configurações).
export function botoesTamanhoTeclas(classeExtra = '') {
  const grupo = criar('div', `grupo-botoes ${classeExtra}`.trim());
  const botoes = TAMANHOS_TECLAS.map((t) => {
    const b = criar('button', 'botao', NOMES_TAMANHO[t]);
    b.dataset.tamanho = t;
    b.addEventListener('click', () => mudarTamanhoTeclas(t));
    grupo.appendChild(b);
    return b;
  });
  const marcar = () => {
    for (const b of botoes) b.classList.toggle('escolhido', b.dataset.tamanho === tamanho);
  };
  marcar();
  window.addEventListener('tamanho-teclas', marcar);
  return grupo;
}

// ---------- A página ----------
// aoMudar(aberta): chamado ao abrir/fechar (o principal.js refaz o teclado no tamanho novo).
export function criarPaginaTeclado({ aoMudar }) {
  const main = document.querySelector('main');
  const botaoAbrir = document.getElementById('botao-teclado');
  const teclado = document.getElementById('teclado');

  // Barra logo acima do teclado (só aparece na página): [‹ Synth]  Teclas [P | M | G]
  const barra = criar('div', 'barra-teclado');
  barra.hidden = true;
  const voltar = criar('button', 'botao pt-voltar');
  voltar.innerHTML = `${icone('esquerda')}<span>Synth</span>`;
  voltar.title = 'Voltar ao synth';
  const tamanhoGrupo = criar('div', 'pt-tamanho');
  tamanhoGrupo.append(criar('span', 'pt-rotulo', 'Teclas'), botoesTamanhoTeclas());
  barra.append(voltar, tamanhoGrupo);
  teclado.before(barra);

  let aberta = false;
  function definir(abrir) {
    if (abrir === aberta) return;
    aberta = abrir;
    main.classList.toggle('modo-teclado', abrir);
    barra.hidden = !abrir;
    aoMudar?.(abrir);
  }

  botaoAbrir.addEventListener('click', () => definir(true));
  voltar.addEventListener('click', () => definir(false));
  // Esc volta ao synth (se não houver janela, menu ou piano roll por cima: esses fecham primeiro).
  // Escuta na "captura" para olhar ANTES que a janela/menu se fechem com o mesmo Esc.
  document.addEventListener(
    'keydown',
    (evento) => {
      if (evento.key !== 'Escape' || !aberta) return;
      if (document.querySelector('.janela-fundo:not([hidden]), .piano-roll:not([hidden]), .menu-fundo:not([hidden])')) return;
      definir(false);
    },
    true
  );

  return { abrir: () => definir(true), fechar: () => definir(false), aberta: () => aberta };
}
