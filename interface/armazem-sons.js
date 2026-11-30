// interface/armazem-sons.js
// Guarda os sons importados do One Shot NESTE aparelho.
// São duas gavetas: "lista" (nome, nota base...: pequena, lida ao abrir o app) e "audio" (a
// gravação: até ~4 MB por som, lida só quando o som é usado).

import { criarArmario, pedirParaManter } from './armazem.js';

const operar = criarArmario('mysynth-sons', ['lista', 'audio']);

// Todos os sons guardados, sem o áudio: [{ nome, taxa, notaBase }]
export async function listarSons() {
  const itens = await operar('readonly', (gaveta) => gaveta('lista').getAll());
  return (itens || []).filter((s) => s && typeof s.nome === 'string' && s.taxa > 0 && s.notaBase >= 0);
}

// O áudio de um som: [Int16Array] (1 ou 2 canais)
export async function lerAudio(nome) {
  const item = await operar('readonly', (gaveta) => gaveta('audio').get(nome));
  if (!item?.canais?.length) throw new Error(`sem o áudio de "${nome}"`);
  return item.canais;
}

// Guarda um som. Com "substituir", troca o que tiver o mesmo nome; sem, dá erro se já existir.
export async function guardarSom({ nome, taxa, notaBase, canais }, substituir) {
  const gravar = substituir ? 'put' : 'add';
  await operar('readwrite', (gaveta) => {
    gaveta('lista')[gravar]({ nome, taxa, notaBase });
    gaveta('audio')[gravar]({ nome, canais });
  });
  pedirParaManter();
}

export async function apagarSom(nome) {
  await operar('readwrite', (gaveta) => {
    gaveta('lista').delete(nome);
    gaveta('audio').delete(nome);
  });
}
