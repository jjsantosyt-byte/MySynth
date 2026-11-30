// interface/armazem.js
// "Armário" para guardar coisas grandes NESTE aparelho (IndexedDB do navegador). É bem maior que
// o dos presets (localStorage, ~5 MB). Usado pelas wavetables e pelos sons do One Shot: cada um
// tem o seu armário, para mexer num não atrapalhar o outro (nem as cópias antigas do app, que
// ficam no mesmo site).

// Se o armário não responder nesse tempo, desiste (alguns navegadores/modos de app nunca
// respondem): o app abre mesmo assim, só sem o que estava guardado.
const ESPERA_MAXIMA_MS = 4000;

// banco = nome do armário; gavetas = nomes das gavetas (a chave de cada item é o "nome" dele).
// Devolve operar(modo, fazer): fazer(gaveta) recebe a função que abre uma gaveta pelo nome. Ou
// tudo que foi pedido ali é gravado, ou nada. Espera terminar e devolve o resultado.
export function criarArmario(banco, gavetas) {
  let abrindo = null;

  function abrir() {
    if (!abrindo) {
      abrindo = new Promise((resolver, rejeitar) => {
        if (!window.indexedDB) {
          rejeitar(new Error('sem IndexedDB'));
          return;
        }
        const desistir = setTimeout(() => rejeitar(new Error('o armário não respondeu')), ESPERA_MAXIMA_MS);
        let pedido;
        try {
          pedido = indexedDB.open(banco, 1);
        } catch (erro) {
          clearTimeout(desistir);
          rejeitar(erro);
          return;
        }
        pedido.onupgradeneeded = () => {
          for (const gaveta of gavetas) {
            if (!pedido.result.objectStoreNames.contains(gaveta)) pedido.result.createObjectStore(gaveta, { keyPath: 'nome' });
          }
        };
        pedido.onsuccess = () => {
          clearTimeout(desistir);
          resolver(pedido.result);
        };
        pedido.onerror = () => {
          clearTimeout(desistir);
          rejeitar(pedido.error);
        };
      });
      abrindo.catch(() => (abrindo = null)); // deixa tentar de novo depois
    }
    return abrindo;
  }

  return async function operar(modo, fazer) {
    const aberto = await abrir();
    return new Promise((resolver, rejeitar) => {
      const transacao = aberto.transaction(gavetas, modo);
      const pedido = fazer((nome) => transacao.objectStore(nome));
      transacao.oncomplete = () => resolver(pedido?.result);
      transacao.onerror = () => rejeitar(transacao.error);
      transacao.onabort = () => rejeitar(transacao.error);
    });
  };
}

// Pede ao navegador para não apagar os dados sozinho quando faltar espaço
// (nem todo navegador atende; no iPhone ajuda mais com o app instalado).
export function pedirParaManter() {
  navigator.storage?.persist?.().catch(() => {});
}
