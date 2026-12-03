const cryptoFill = (words) => crypto.getRandomValues(words);

export function randomBelow(n, fill = cryptoFill) {
  if (!Number.isInteger(n) || n < 1 || n > 2 ** 32) throw new RangeError('randomBelow needs a whole number from 1 to 2^32');
  const mask = 2 ** (32 - Math.clz32(n - 1)) - 1;
  const words = new Uint32Array(1);
  for (;;) {
    fill(words);
    const value = (words[0] & mask) >>> 0;
    if (value < n) return value;
  }
}

export const randomChars = (alphabet, length, fill) => Array.from({ length }, () => alphabet[randomBelow(alphabet.length, fill)]).join('');
