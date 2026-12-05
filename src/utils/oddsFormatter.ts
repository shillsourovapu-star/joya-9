import { OddsFormat } from '../types';

export function formatOdds(decimalOdds: number, format: OddsFormat = 'decimal'): string {
  if (format === 'decimal') {
    return decimalOdds.toFixed(2);
  }

  if (format === 'american') {
    if (decimalOdds >= 2.0) {
      const american = Math.round((decimalOdds - 1) * 100);
      return `+${american}`;
    } else {
      const american = Math.round(-100 / (decimalOdds - 1));
      return `${american}`;
    }
  }

  if (format === 'fractional') {
    const dec = decimalOdds - 1;
    // Common fractions check
    const fractions: [number, number][] = [
      [1, 10], [1, 9], [1, 8], [1, 7], [1, 6], [1, 5], [2, 9], [1, 4], [3, 10],
      [1, 3], [4, 11], [2, 5], [4, 9], [1, 2], [8, 15], [4, 7], [3, 5], [2, 3],
      [5, 7], [3, 4], [4, 5], [5, 6], [9, 10], [1, 1], [11, 10], [6, 5], [5, 4],
      [13, 10], [7, 5], [6, 4], [8, 5], [17, 10], [9, 5], [19, 10], [2, 1],
      [9, 4], [5, 2], [11, 4], [3, 1], [10, 3], [7, 2], [4, 1], [9, 2], [5, 1],
      [6, 1], [7, 1], [8, 1], [9, 1], [10, 1], [12, 1], [14, 1], [16, 1], [20, 1]
    ];

    let closest = fractions[0];
    let minDiff = Math.abs(dec - fractions[0][0] / fractions[0][1]);

    for (const [num, den] of fractions) {
      const diff = Math.abs(dec - num / den);
      if (diff < minDiff) {
        minDiff = diff;
        closest = [num, den];
      }
    }

    if (minDiff < 0.08) {
      return `${closest[0]}/${closest[1]}`;
    }

    // Fallback GCD
    const tolerance = 1.0e-2;
    let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
    let b = dec;
    do {
      const a = Math.floor(b);
      let aux = h1;
      h1 = a * h1 + h2;
      h2 = aux;
      aux = k1;
      k1 = a * k1 + k2;
      k2 = aux;
      b = 1 / (b - a);
    } while (Math.abs(dec - h1 / k1) > dec * tolerance && k1 < 50);

    return `${Math.round(h1)}/${Math.round(k1)}`;
  }

  return decimalOdds.toFixed(2);
}

export function calculateParlayBonus(legCount: number): number {
  if (legCount < 2) return 0;
  if (legCount === 2) return 0.03; // 3%
  if (legCount === 3) return 0.07; // 7%
  if (legCount === 4) return 0.12; // 12%
  if (legCount === 5) return 0.18; // 18%
  return 0.25; // 25% for 6+
}
