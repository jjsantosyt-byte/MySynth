// dsp/amostras.js
// Prepara um som gravado (piano, strings, importado...) para o One Shot. Só contas: roda na
// tela (o motor de som não pode parar para isso) e o resultado vai pronto para o C++.
//
// Para não chiar (aliasing) nas notas agudas, o som ganha versões com menos agudos: o nível 0 é
// o original; cada nível seguinte tem metade dos pontos (e metade dos agudos) do anterior. O
// motor usa o nível certo conforme a velocidade em que o som toca (ver Amostra em motor.cpp).

export const MAX_NIVEIS = 8; // (o mesmo do motor.cpp)
const MENOR_NIVEL = 64; // um nível com menos pontos que isso não serve para nada
const MEIO = 47; // filtro com 2 × 47 + 1 coeficientes

// Filtro passa-baixas "meia-banda": corta a metade de cima dos agudos. Janela de Kaiser (~80 dB
// de corte). Metade dos coeficientes é zero, então só os ímpares (e o do meio, 0,5) contam.
const COEFS = criarFiltro();

function criarFiltro() {
  const bessel = (x) => {
    let soma = 1;
    let termo = 1;
    for (let k = 1; k < 40; k++) {
      termo *= (x / (2 * k)) ** 2;
      soma += termo;
    }
    return soma;
  };
  const beta = 8;
  const coefs = []; // coefs[j] vale para as distâncias ±(2j + 1)
  for (let d = 1; d <= MEIO; d += 2) {
    const janela = bessel(beta * Math.sqrt(1 - (d / (MEIO + 1)) ** 2)) / bessel(beta);
    coefs.push((Math.sin((Math.PI * d) / 2) / (Math.PI * d)) * janela);
  }
  // Volume exato nos graves: 0,5 + 2 × soma = 1
  const soma = coefs.reduce((s, c) => s + c, 0);
  return coefs.map((c) => (c * 0.25) / soma);
}

// Metade dos pontos, sem os agudos que não cabem mais. O ponto k fica em cima do 2k (sem atraso).
function reduzir(som) {
  const menor = new Float32Array((som.length + 1) >> 1);
  for (let k = 0; k < menor.length; k++) {
    const meio = 2 * k;
    let soma = 0.5 * som[meio];
    for (let j = 0; j < COEFS.length; j++) {
      const d = 2 * j + 1;
      soma += COEFS[j] * ((som[meio - d] || 0) + (som[meio + d] || 0)); // (fora do som: silêncio)
    }
    menor[k] = soma;
  }
  return menor;
}

// "canais" = 1 ou 2 Float32Array do mesmo tamanho; "taxa" = amostras por segundo da gravação.
// Devolve { id, taxa, tamanho, niveis: [nível][canal] = Float32Array }.
export function montarAmostra(id, canais, taxa) {
  const niveis = [canais.slice(0, 2)];
  while (niveis.length < MAX_NIVEIS && niveis.at(-1)[0].length >= 2 * MENOR_NIVEL) {
    niveis.push(niveis.at(-1).map(reduzir));
  }
  return { id, taxa, tamanho: canais[0].length, niveis };
}
