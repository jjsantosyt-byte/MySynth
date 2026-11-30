// interface/texto-binario.js
// Números (ondas, gravações) ↔ texto (base64), para caber no arquivo .synth, que é texto JSON.
// Os bytes ficam na ordem "little-endian", a de todos os celulares e computadores atuais.

export function paraTexto(numeros) {
  const bytes = new Uint8Array(numeros.buffer, numeros.byteOffset, numeros.byteLength);
  let texto = '';
  for (let i = 0; i < bytes.length; i += 0x8000) texto += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(texto);
}

// "Tipo" = Float32Array, Int16Array... (o mesmo usado em paraTexto)
export function deTexto(texto, Tipo) {
  const binario = atob(texto);
  const bytes = new Uint8Array(binario.length - (binario.length % Tipo.BYTES_PER_ELEMENT));
  for (let i = 0; i < bytes.length; i++) bytes[i] = binario.charCodeAt(i);
  return new Tipo(bytes.buffer);
}
