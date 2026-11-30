// dsp/ruido.js
// Ruídos do One Shot: para cada tipo, o motor gera UMA vez um trecho de ~4 s e as notas tocam
// esse trecho como um som gravado, mais rápido ou mais devagar (Pitch e Track mudam a "cor").
// (Os sons gravados de verdade são preparados em dsp/amostras.js.)
//
//   white = todas as frequências com a mesma força (chiado "cheio", brilhante)
//   pink  = cai 3 dB por oitava (mais equilibrado ao ouvido, tipo chuva)
//   brown = cai 6 dB por oitava (grave, tipo vento/trovão)
//   blue  = sobe 3 dB por oitava (fino e brilhante, tipo spray)
//
// As contas estão no motor em C++ (motor/motor.cpp, etapa F2b). Aqui fica só a lista dos
// tipos (a tela mostra; o C++ recebe a posição nesta lista).

export const TIPOS_RUIDO = ['white', 'pink', 'brown', 'blue'];
