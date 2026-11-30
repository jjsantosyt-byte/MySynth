// interface/sons.js
// Sons do One Shot: os ruídos (feitos pelo motor) e os sons gravados que o usuário importa.
// Aqui ficam o catálogo, a leitura dos arquivos e a janela com a lista (Fábrica, Meus e
// Importar), que abre ao tocar no nome do som no cartão One Shot.
// Por enquanto os importados somem ao fechar o app (guardar no aparelho: etapa O3).

import { criar, criarJanela, confirmar } from './janela.js';
import { botaoComIcone } from './icones.js';
import { TIPOS_RUIDO } from '../dsp/ruido.js';

const TAXA = 48000; // todo arquivo é convertido para esta taxa ao ser lido
const SEGUNDOS_MAXIMO = 20; // (um som longo ocupa bastante memória no celular)
const BYTES_MAXIMO = 60e6;
const PICO = 0.9; // todo som entra com o mesmo volume máximo (gravação baixa não some)
const SILENCIO = 1e-4;
const TAMANHO_MAXIMO_NOME = 40;
const PREFIXO = 'som:'; // o motor reconhece um som gravado por este começo no id

const NOMES_RUIDO = { white: 'White', pink: 'Pink', brown: 'Brown', blue: 'Blue' };
export const RUIDOS = TIPOS_RUIDO.map((id) => ({ id, nome: NOMES_RUIDO[id] }));
// Importados: { id, nome, canais: [Float32Array] (1 ou 2), taxa, notaBase }
export const MEUS_SONS = [];

export const listaSons = () => [...RUIDOS, ...MEUS_SONS];
export const buscarSom = (id) => listaSons().find((s) => s.id === id);
export const ehGravado = (id) => String(id).startsWith(PREFIXO);
// Nome para mostrar (mesmo de um som que não está neste aparelho)
export const nomeDoSom = (id) => buscarSom(id)?.nome ?? String(id).replace(PREFIXO, '');

// ---------- Nota base ----------

const NOTAS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const nomeDaNota = (n) => NOTAS[n % 12] + (Math.floor(n / 12) - 1); // 60 = C4

// Procura uma nota no nome do arquivo ("Piano C4", "strings_F#3", "Bb2 pad") e devolve o número
// dela (C4 = 60), ou null. Se houver mais de uma, vale a última.
export function notaDoNome(nome) {
  let nota = null;
  // (sem "lookbehind" (?<!...): iPhones com iOS antigo não entendem e o app nem abriria)
  for (const [, letra, sinal, oitava] of nome.matchAll(/(?:^|[^A-Za-z0-9])([A-Ga-g])([#b]?)(-1|[0-9])(?![A-Za-z0-9#])/g)) {
    const n = NOTAS.indexOf(letra.toUpperCase()) + { '#': 1, b: -1, '': 0 }[sinal] + 12 * (Number(oitava) + 1);
    if (n >= 0 && n <= 127) nota = n;
  }
  return nota;
}

// ---------- Ler um arquivo de som ----------

// Erro com uma mensagem pronta para mostrar na tela
class ErroSom extends Error {}

// Lê o arquivo (.wav, .mp3... o que o navegador souber abrir) e o prepara: 1 ou 2 canais,
// no máximo 20 s, volume igualado. Devolve { canais, taxa, cortado }.
async function lerArquivo(arquivo) {
  if (arquivo.size > BYTES_MAXIMO) throw new ErroSom('Esse arquivo é grande demais (máximo 60 MB).');
  let audio;
  try {
    // Só para ler (não toca nada): funciona mesmo com o som do app desligado
    audio = await new OfflineAudioContext(1, 1, TAXA).decodeAudioData(await arquivo.arrayBuffer());
  } catch {
    throw new ErroSom('Não consegui ler esse arquivo. Use um som em .wav ou .mp3.');
  }
  const maximo = SEGUNDOS_MAXIMO * TAXA;
  const cortado = audio.length > maximo;
  const tamanho = Math.min(audio.length, maximo);
  // Cópias (slice): não prendem o arquivo inteiro na memória
  let canais = Array.from({ length: Math.min(2, audio.numberOfChannels) }, (_, c) => audio.getChannelData(c).slice(0, tamanho));
  // Estéreo com os dois lados iguais = mono (metade da memória e do peso)
  if (canais.length === 2 && canais[0].every((v, i) => v === canais[1][i])) canais = [canais[0]];

  let pico = 0;
  for (const canal of canais) for (const v of canal) pico = Math.max(pico, Math.abs(v));
  if (tamanho < 2 || !(pico > SILENCIO)) throw new ErroSom('Esse arquivo não tem som (só silêncio).');
  const ganho = PICO / pico;
  const fim = cortado ? Math.round(0.05 * TAXA) : 0; // cortado no meio: termina suave (50 ms)
  for (const canal of canais) {
    for (let i = 0; i < tamanho; i++) canal[i] *= ganho;
    for (let i = 1; i <= fim; i++) canal[tamanho - i] *= (i - 1) / fim;
  }
  return { canais, taxa: TAXA, cortado };
}

// ---------- A janela com a lista ----------

// opcoes:
//   idAtual(): id do som em uso
//   escolher(id): troca o som
//   aoApagar(id): um importado foi apagado
export function criarListaSons({ idAtual, escolher, aoApagar }) {
  const janela = criarJanela('One Shot');
  const botaoImportar = criar('button', 'botao', 'Importar som');
  // Aceita qualquer arquivo (o iPhone às vezes esconde extensões); o conteúdo é conferido.
  const escolherArquivo = criar('input');
  escolherArquivo.type = 'file';
  escolherArquivo.hidden = true;
  janela.rodape.append(botaoImportar, escolherArquivo);

  function secao(titulo, lista, apagavel) {
    const bloco = criar('section', 'presets-secao');
    bloco.appendChild(criar('h3', 'presets-categoria', titulo));
    for (const { id, nome } of lista) {
      const linha = criar('div', 'presets-linha');
      const item = criar('button', 'presets-item', nome);
      if (id === idAtual()) item.classList.add('atual');
      item.addEventListener('click', () => {
        escolher(id);
        janela.fechar();
      });
      linha.appendChild(item);
      if (apagavel) {
        const apagar = botaoComIcone(criar('button', 'presets-apagar'), 'lixeira');
        apagar.setAttribute('aria-label', `Apagar ${nome}`);
        apagar.addEventListener('click', () => apagarSom(id, nome));
        linha.appendChild(apagar);
      }
      bloco.appendChild(linha);
    }
    return bloco;
  }

  function montarLista() {
    janela.corpo.innerHTML = '';
    janela.corpo.appendChild(secao('Fábrica', RUIDOS, false));
    if (MEUS_SONS.length > 0) janela.corpo.appendChild(secao('Meus', MEUS_SONS, true));
    janela.corpo.appendChild(
      criar('p', 'wavetables-dica', 'Importe um som em .wav ou .mp3 (até 20 s). Com a nota no nome (ex.: Piano C4.wav), ele já entra afinado.')
    );
  }

  async function apagarSom(id, nome) {
    if (!(await confirmar(`Apagar o som "${nome}"? Presets que usam ele ficam sem esse som.`))) return;
    const i = MEUS_SONS.findIndex((s) => s.id === id);
    if (i >= 0) MEUS_SONS.splice(i, 1);
    aoApagar(id);
    montarLista();
    janela.avisar(`"${nome}" apagado.`);
  }

  botaoImportar.addEventListener('click', () => escolherArquivo.click());
  escolherArquivo.addEventListener('change', async () => {
    const arquivo = escolherArquivo.files?.[0];
    escolherArquivo.value = '';
    if (!arquivo || botaoImportar.disabled) return;
    botaoImportar.disabled = true; // (um arquivo por vez)
    janela.avisar('Lendo o som…');
    try {
      const { canais, taxa, cortado } = await lerArquivo(arquivo);
      const nomeArquivo = arquivo.name.replace(/\.[^.]*$/, '');
      const nome = nomeArquivo.slice(0, TAMANHO_MAXIMO_NOME).trim() || 'Som';
      const achada = notaDoNome(nomeArquivo);
      const som = { id: PREFIXO + nome, nome, canais, taxa, notaBase: achada ?? 60 };
      // Mesmo nome = substitui
      const i = MEUS_SONS.findIndex((s) => s.id === som.id);
      if (i >= 0) MEUS_SONS[i] = som;
      else MEUS_SONS.push(som);
      MEUS_SONS.sort((a, b) => a.nome.localeCompare(b.nome));
      escolher(som.id);
      montarLista();
      janela.corpo.querySelector('.atual')?.scrollIntoView({ block: 'center' });
      janela.avisar(
        `"${nome}" ${i >= 0 ? 'substituído' : 'importado'}. Nota base: ${nomeDaNota(som.notaBase)}` +
          (achada === null ? ' (não achei a nota no nome; ajuste em Base).' : '.') +
          (cortado ? ` Usei só os primeiros ${SEGUNDOS_MAXIMO} s.` : '') +
          ' Por enquanto, ele some ao fechar o app.'
      );
    } catch (erro) {
      janela.avisar(erro instanceof ErroSom ? erro.message : 'Não consegui ler esse arquivo.');
      if (!(erro instanceof ErroSom)) console.error(erro);
    } finally {
      botaoImportar.disabled = false;
    }
  });

  return {
    abrir() {
      montarLista();
      janela.abrir();
      janela.corpo.querySelector('.atual')?.scrollIntoView({ block: 'center' });
    },
  };
}
