// interface/sons.js
// Sons do One Shot: os ruídos (feitos pelo motor), os sons gravados que vêm com o app (pasta
// samples/) e os que o usuário importa.
// Aqui ficam o catálogo, a leitura dos arquivos e a janela com a lista (Fábrica, Meus e
// Importar), que abre ao tocar no nome do som no cartão One Shot.
// O catálogo só tem nomes e notas: o áudio é lido na hora de usar (lerSom), senão todos os sons
// ocupariam a memória do celular ao mesmo tempo.
// Os importados ficam guardados no aparelho (armazem-sons.js), em 16 bits (qualidade de CD), e
// vão junto no .synth dos presets que usam eles (sonsDosPresets / receberSons).

import { criar, criarJanela, confirmar } from './janela.js';
import { botaoComIcone } from './icones.js';
import { listarSons, lerAudio, guardarSom, apagarSom as apagarGuardado } from './armazem-sons.js';
import { paraTexto, deTexto } from './texto-binario.js';
import { TIPOS_RUIDO } from '../dsp/ruido.js';

const TAXA = 48000; // todo arquivo é convertido para esta taxa ao ser lido
const SEGUNDOS_MAXIMO = 20; // (um som longo ocupa bastante memória no celular)
const BYTES_MAXIMO = 60e6;
const PICO = 0.9; // todo som entra com o mesmo volume máximo (gravação baixa não some)
const SILENCIO = 1e-4;
const TAMANHO_MAXIMO_NOME = 40;
const PREFIXO = 'som:'; // o motor reconhece um som gravado por este começo no id
const PREFIXO_FABRICA = 'som:fabrica/'; // (o nome de um importado nunca tem "/": não se misturam)

const NOMES_RUIDO = { white: 'White', pink: 'Pink', brown: 'Brown', blue: 'Blue' };
export const RUIDOS = TIPOS_RUIDO.map((id) => ({ id, nome: NOMES_RUIDO[id] }));
// Gravados que vêm com o app (samples/lista.json): { id, nome, notaBase, endereco }
const SONS_FABRICA = [];
// Importados: { id, nome, taxa, notaBase } + canais ([Int16Array], 1 ou 2), só enquanto não
// estiverem guardados no aparelho
const MEUS_SONS = [];

export const listaSons = () => [...RUIDOS, ...SONS_FABRICA, ...MEUS_SONS];
export const buscarSom = (id) => listaSons().find((s) => s.id === id);
export const ehGravado = (id) => String(id).startsWith(PREFIXO);
// Nome para mostrar (mesmo de um som que não está neste aparelho)
export const nomeDoSom = (id) => buscarSom(id)?.nome ?? String(id).replace(PREFIXO_FABRICA, '').replace(PREFIXO, '');

const limparNome = (nome) => nome.replaceAll('/', '-').slice(0, TAMANHO_MAXIMO_NOME).trim() || 'Som';

// Põe um importado no catálogo (no lugar do que tiver o mesmo nome) e devolve ele.
function registrar({ nome, taxa, notaBase, canais }) {
  const som = { id: PREFIXO + nome, nome, taxa, notaBase, canais };
  const i = MEUS_SONS.findIndex((s) => s.id === som.id);
  if (i >= 0) MEUS_SONS[i] = som;
  else MEUS_SONS.push(som);
  MEUS_SONS.sort((a, b) => a.nome.localeCompare(b.nome));
  return som;
}

// Guarda no aparelho um som já registrado. Deu certo: o áudio sai da memória. Não deu (ex.: sem
// espaço): ele continua funcionando até fechar o app. Devolve se deu certo.
async function guardar(som, substituir) {
  try {
    await guardarSom(som, substituir);
    som.canais = null;
    return true;
  } catch (erro) {
    console.warn('Não consegui guardar o som:', erro);
    return false;
  }
}

// Monta o catálogo: sons que vêm com o app + guardados no aparelho (chamar ao abrir o app).
export async function carregarSons() {
  await Promise.all([
    lerSonsDeFabrica().catch((erro) => console.warn('Não consegui ler a lista de sons do app:', erro)),
    listarSons()
      .then((guardados) => guardados.forEach(registrar))
      .catch((erro) => console.warn('Não consegui ler os sons guardados:', erro)),
  ]);
}

async function lerSonsDeFabrica() {
  const resposta = await fetch('samples/lista.json');
  if (!resposta.ok) throw new Error(`samples/lista.json: ${resposta.status}`);
  for (const { arquivo, nome, notaBase } of (await resposta.json()).sons) {
    SONS_FABRICA.push({
      id: PREFIXO_FABRICA + nome,
      nome,
      notaBase: notaBase ?? notaDoNome(arquivo.replace(/\.[^.]*$/, '')) ?? 60,
      endereco: `samples/${encodeURIComponent(arquivo)}`,
    });
  }
}

// ---------- Áudio ----------

const lerCanais = async (som) => som.canais ?? lerAudio(som.nome); // (só importados)

// O áudio de um som gravado, pronto para o motor: { canais: [Float32Array], taxa }
export async function lerSom(som) {
  if (som.endereco) {
    const resposta = await fetch(som.endereco);
    if (!resposta.ok) throw new Error(`${som.endereco}: ${resposta.status}`);
    return decodificar(await resposta.arrayBuffer());
  }
  const canais = await lerCanais(som);
  return { canais: canais.map((canal) => Float32Array.from(canal, (v) => v / 32767)), taxa: som.taxa };
}

// Para guardar em 16 bits. O sorteio pequenininho ("dither") evita que o finzinho bem baixo do
// som fique áspero; silêncio continua silêncio. (O pico é 0,9: nunca passa do limite.)
const em16Bits = (canal) =>
  Int16Array.from(canal, (v) => (v === 0 ? 0 : Math.round(v * 32767 + Math.random() - Math.random())));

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

// Lê o conteúdo de um arquivo (.wav, .mp3... o que o navegador souber abrir) e o prepara: 1 ou 2
// canais, no máximo 20 s, volume igualado. Devolve { canais, taxa, cortado }.
async function decodificar(conteudo) {
  let audio;
  try {
    // Só para ler (não toca nada): funciona mesmo com o som do app desligado
    audio = await new OfflineAudioContext(1, 1, TAXA).decodeAudioData(conteudo);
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

// ---------- Levar junto no arquivo .synth (exportar/importar presets) ----------

// Os importados usados por estes presets, prontos para ir no arquivo. Devolve { sons, faltando }
// (faltando = quantos não estão no aparelho ou não puderam ser lidos).
export async function sonsDosPresets(presets) {
  const usados = new Set(presets.map((p) => p.som?.opcoes?.ruidoTipo));
  const sons = [];
  let faltando = 0;
  for (const id of usados) {
    if (!ehGravado(id) || id.startsWith(PREFIXO_FABRICA)) continue;
    try {
      const { nome, taxa, notaBase, canais } = MEUS_SONS.find((s) => s.id === id);
      sons.push({ nome, taxa, notaBase, canais: (await lerCanais({ nome, canais })).map(paraTexto) });
    } catch (erro) {
      console.warn(`"${id}" não foi junto no arquivo:`, erro);
      faltando++;
    }
  }
  return { sons, faltando };
}

// Confere um som vindo de um arquivo. Devolve { nome, taxa, notaBase, canais } ou null.
function conferirSom(item) {
  if (typeof item?.nome !== 'string' || !(item.taxa >= 8000 && item.taxa <= 192000)) return null;
  if (!Array.isArray(item.canais) || item.canais.length < 1 || item.canais.length > 2) return null;
  const maximo = Math.round(SEGUNDOS_MAXIMO * item.taxa);
  const canais = item.canais.map((texto) => deTexto(texto, Int16Array).slice(0, maximo));
  if (canais[0].length < 2 || canais.some((c) => c.length !== canais[0].length)) return null;
  const notaBase = Number.isInteger(item.notaBase) && item.notaBase >= 0 && item.notaBase <= 127 ? item.notaBase : 60;
  return { nome: limparNome(item.nome), taxa: item.taxa, notaBase, canais };
}

async function mesmoAudio(som, novo) {
  if (som.taxa !== novo.taxa) return false;
  const canais = await lerCanais(som).catch(() => []);
  return (
    canais.length === novo.canais.length &&
    canais.every((canal, c) => canal.length === novo.canais[c].length && canal.every((v, i) => v === novo.canais[c][i]))
  );
}

// Recebe os sons de um arquivo .synth e guarda no aparelho (como as wavetables):
// - Já existe um igual (mesmo nome e mesmo áudio): nada a fazer.
// - Mesmo nome, áudio diferente: entra como "Nome (2)" e os presets do arquivo são ajustados.
// Devolve { novos, semGuardar, trocas } (trocas = { idNoArquivo: idNovo }).
export async function receberSons(lista) {
  const trocas = {};
  let novos = 0;
  let semGuardar = 0; // não couberam no aparelho: somem ao fechar o app
  for (const item of Array.isArray(lista) ? lista : []) {
    try {
      const novo = conferirSom(item);
      if (!novo) continue;
      const nomeBase = novo.nome;
      let existente;
      for (let i = 2; (existente = MEUS_SONS.find((s) => s.nome === novo.nome)); i++) {
        if (await mesmoAudio(existente, novo)) break;
        novo.nome = `${nomeBase} (${i})`;
      }
      if (!existente) {
        novos++;
        if (!(await guardar(registrar(novo), false))) semGuardar++;
      }
      if (novo.nome !== item.nome) trocas[PREFIXO + item.nome] = PREFIXO + novo.nome;
    } catch (erro) {
      console.warn('Som do arquivo ignorado:', erro);
    }
  }
  return { novos, semGuardar, trocas };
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
    janela.corpo.appendChild(secao('Fábrica', [...RUIDOS, ...SONS_FABRICA], false));
    if (MEUS_SONS.length > 0) janela.corpo.appendChild(secao('Meus', MEUS_SONS, true));
    janela.corpo.appendChild(
      criar('p', 'wavetables-dica', 'Importe um som em .wav ou .mp3 (até 20 s). Com a nota no nome (ex.: Piano C4.wav), ele já entra afinado.')
    );
  }

  async function apagarSom(id, nome) {
    if (!(await confirmar(`Apagar o som "${nome}"? Presets que usam ele ficam sem esse som.`))) return;
    const som = buscarSom(id);
    try {
      await apagarGuardado(nome);
    } catch {
      // (com o áudio ainda na memória, ele nem chegou a ser guardado: basta tirar da lista)
      if (!som?.canais) {
        janela.avisar('Não consegui apagar do aparelho (o navegador não deixou).');
        return;
      }
    }
    const i = MEUS_SONS.indexOf(som);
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
      if (arquivo.size > BYTES_MAXIMO) throw new ErroSom('Esse arquivo é grande demais (máximo 60 MB).');
      const { canais, taxa, cortado } = await decodificar(await arquivo.arrayBuffer());
      const nomeArquivo = arquivo.name.replace(/\.[^.]*$/, '');
      const nome = limparNome(nomeArquivo);
      const achada = notaDoNome(nomeArquivo);
      // Mesmo nome = substitui
      const existia = MEUS_SONS.some((s) => s.nome === nome);
      const som = registrar({ nome, taxa, notaBase: achada ?? 60, canais: canais.map(em16Bits) });
      escolher(som.id);
      montarLista();
      const guardou = await guardar(som, true);
      janela.corpo.querySelector('.atual')?.scrollIntoView({ block: 'center' });
      janela.avisar(
        `"${nome}" ${existia ? 'substituído' : 'importado'}. Nota base: ${nomeDaNota(som.notaBase)}` +
          (achada === null ? ' (não achei a nota no nome; ajuste em Base).' : '.') +
          (cortado ? ` Usei só os primeiros ${SEGUNDOS_MAXIMO} s.` : '') +
          (guardou ? '' : ' Atenção: não consegui guardar no aparelho, ele some ao fechar o app.')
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
