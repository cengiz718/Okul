// Deterministic Turkish Syllabification Engine (Türkçe Heceleme Kuralları)

const VOWELS = new Set([
  'a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü',
  'A', 'E', 'I', 'İ', 'O', 'Ö', 'U', 'Ü',
]);

import { SyllablePaletteId } from '../types/education';

// Soft, eye-friendly child-safe palette for distinct syllables
export const SYLLABLE_COLORS = [
  { text: '#1D4ED8', bg: '#EFF6FF', border: '#BFDBFE' }, // Cobalt Blue
  { text: '#B91C1C', bg: '#FEF2F2', border: '#FECACA' }, // Coral Red
  { text: '#047857', bg: '#ECFDF5', border: '#A7F3D0' }, // Emerald
  { text: '#B45309', bg: '#FFFBEB', border: '#FDE68A' }, // Warm Amber
  { text: '#6D28D9', bg: '#F5F3FF', border: '#DDD6FE' }, // Soft Violet
];

export const SYLLABLE_PALETTES: Record<
  SyllablePaletteId,
  { label: string; colors: typeof SYLLABLE_COLORS }
> = {
  classic: {
    label: 'Canlı Klasik (Mavi / Kırmızı / Yeşil)',
    colors: SYLLABLE_COLORS,
  },
  pastel: {
    label: 'Yumuşak Pastel (Göz Yormayan)',
    colors: [
      { text: '#0369A1', bg: '#F0F9FF', border: '#BAE6FD' },
      { text: '#BE185D', bg: '#FDF2F8', border: '#FBCFE8' },
      { text: '#0F766E', bg: '#F0FDFA', border: '#99F6E4' },
      { text: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE' },
    ],
  },
  contrast: {
    label: 'Yüksek Kontrast (İki Renkli Net)',
    colors: [
      { text: '#1E3A8A', bg: '#DBEAFE', border: '#93C5FD' },
      { text: '#9A3412', bg: '#FFEDD5', border: '#FDBA74' },
    ],
  },
};

export function isTurkishVowel(ch: string): boolean {
  return VOWELS.has(ch);
}

/**
 * Splits a single Turkish word (without spaces) into accurate syllables.
 * Follows standard TDK Turkish syllable rules:
 * - Each syllable contains exactly one vowel.
 * - Between two vowels:
 *   - 0 consonants: split right between vowels (sa-at)
 *   - 1 consonant: goes to the next syllable (ka-lem)
 *   - 2 consonants: first stays with current, second goes to next (el-ma)
 *   - 3+ consonants: first two stay with current, last goes to next (türk-çe)
 */
export function splitTurkishWord(word: string): string[] {
  const lettersMatch = word.match(/^([^a-zA-ZçğıöşüÇĞİÖŞÜ]*)([a-zA-ZçğıöşüÇĞİÖŞÜ]+)([^a-zA-ZçğıöşüÇĞİÖŞÜ]*)$/);
  if (!lettersMatch) return [word];

  const prefix = lettersMatch[1] || '';
  const core = lettersMatch[2];
  const suffix = lettersMatch[3] || '';

  const vowelIndices: number[] = [];
  for (let i = 0; i < core.length; i++) {
    if (isTurkishVowel(core[i])) {
      vowelIndices.push(i);
    }
  }

  if (vowelIndices.length <= 1) {
    return [`${prefix}${core}${suffix}`];
  }

  const syllables: string[] = [];
  let start = 0;

  for (let v = 0; v < vowelIndices.length - 1; v++) {
    const curV = vowelIndices[v];
    const nextV = vowelIndices[v + 1];
    const consonantCount = nextV - curV - 1;

    let splitAt: number;
    if (consonantCount === 0) {
      splitAt = curV + 1;
    } else if (consonantCount === 1) {
      splitAt = curV + 1;
    } else if (consonantCount === 2) {
      splitAt = curV + 2;
    } else {
      splitAt = nextV - 1;
    }

    syllables.push(core.slice(start, splitAt));
    start = splitAt;
  }

  syllables.push(core.slice(start));

  if (syllables.length > 0) {
    syllables[0] = prefix + syllables[0];
    syllables[syllables.length - 1] = syllables[syllables.length - 1] + suffix;
  }

  return syllables;
}

export interface TokenizedWord {
  wordIndex: number;
  rawWord: string;
  cleanWord: string;
  syllables: string[];
}

export function tokenizeSentence(sentence: string, startWordIdx = 0): TokenizedWord[] {
  const rawTokens = sentence.trim().split(/\s+/).filter(Boolean);
  return rawTokens.map((raw, i) => ({
    wordIndex: startWordIdx + i,
    rawWord: raw,
    cleanWord: raw.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ0-9]/g, ''),
    syllables: splitTurkishWord(raw),
  }));
}

export function countSyllableType(syllable: string): 'Açık Hece' | 'Kapalı Hece' {
  const clean = syllable.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ]/g, '');
  if (!clean) return 'Açık Hece';
  const lastChar = clean[clean.length - 1];
  return isTurkishVowel(lastChar) ? 'Açık Hece' : 'Kapalı Hece';
}
