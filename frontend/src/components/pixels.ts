import type { RoleCode } from '../data/types';

/** Left three columns of a 5x5 avatar, one string per row; the right side mirrors them. */
const fixed: Record<string, string[]> = {
  'Sam Rivera': ['011', '110', '011', '101', '110'],
  'Taylor Kim': ['100', '011', '111', '011', '100'],
  'Alex Morgan': ['010', '111', '101', '011', '110'],
};

const empty = ['000', '000', '000', '000', '000'];

/** The same name always gives the same pattern. */
function rowsFor(name: string) {
  const known = fixed[name];
  if (known || !name.trim()) return known ?? empty;
  let hash = 2166136261;
  for (const char of name) hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619);
  const bits = Array.from({ length: 15 }, (_, i) => ((hash >>> i) ^ (hash >>> (i + 15))) & 1);
  bits[7] = 1;
  return [0, 3, 6, 9, 12].map((start) => bits.slice(start, start + 3).join(''));
}

export const pixelCells = (name: string) =>
  rowsFor(name).flatMap((row, y) => [...row, row[1], row[0]].map((cell, x) => ({ x: x * 24, y: y * 24, filled: cell === '1' })));

export const toneFor = (role?: RoleCode) => (role === 'DESIGN' || role === 'PRODUCT' ? 'amber' : 'blue');
