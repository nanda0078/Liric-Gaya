/**
 * ANTI-REPETITIVE VOCABULARY ENGINE
 * SUNO LIRIC MAKER V1.0
 * 
 * Provides vocabulary tracking, cliché detection, and creative diversification
 * algorithms to eliminate lyrical repetition across iterative song variations.
 */

// List of commonly overused/cliché terms in lyrical writing (Indonesian & English)
export const CLICHE_LEXICON = [
  // Indonesian
  'kopi', 'senja', 'hujan', 'rindu', 'bayangan', 'malam', 'sepi', 'bintang', 
  'luka', 'kenangan', 'tangis', 'air mata', 'kelam', 'sunyi', 'gelap', 'gerimis',
  'peluk', 'hampa', 'merindu', 'menangis', 'melayang', 'hancur', 'derai', 'patah',
  // English
  'coffee', 'sunset', 'rain', 'longing', 'shadow', 'shadows', 'night', 'lonely', 
  'loneliness', 'star', 'stars', 'wound', 'wounds', 'memory', 'memories', 'tears', 
  'darkness', 'silence', 'emptiness', 'heartbreak', 'fading', 'broken'
];

// Common stop words to exclude from frequency tracking
const STOP_WORDS = new Set([
  // Indonesian
  'dan', 'di', 'ke', 'dari', 'yang', 'ini', 'itu', 'aku', 'kamu', 'dia', 'kita', 
  'kami', 'mereka', 'ada', 'untuk', 'pada', 'dengan', 'adalah', 'akan', 'bisa', 
  'sudah', 'telah', 'lagi', 'pun', 'juga', 'saat', 'ketika', 'tak', 'tidak', 'kau',
  'ku', 'mu', 'nya', 'saja', 'atau', 'tapi', 'namun', 'karena', 'agar', 'bila',
  'kalau', 'jika', 'oleh', 'tentang', 'seperti', 'bagai', 'bagai', 'dalam', 'atas',
  // English
  'the', 'and', 'to', 'of', 'in', 'a', 'is', 'that', 'for', 'it', 'as', 'was', 
  'with', 'be', 'by', 'on', 'not', 'he', 'i', 'you', 'we', 'they', 'my', 'your',
  'me', 'so', 'but', 'all', 'at', 'this', 'from', 'or', 'an', 'are', 'if', 'up'
]);

export interface VocabularyAnalysis {
  frequentWords: { word: string; count: number }[];
  detectedCliches: string[];
  totalWordCount: number;
  uniqueWordCount: number;
  diversificationAdvice: string[];
}

/**
 * Clean text by stripping musical section headers [Verse], [Chorus], etc.
 */
export const stripSectionTags = (text: string): string => {
  return text.replace(/\[.*?\]/g, ' ').replace(/[^\w\s\u00C0-\u024F]/g, ' ');
};

/**
 * Tokenize lyrics into lowercased clean words
 */
export const tokenizeLyrics = (text: string): string[] => {
  const clean = stripSectionTags(text).toLowerCase();
  return clean
    .split(/\s+/)
    .map(w => w.trim())
    .filter(w => w.length > 2 && !STOP_WORDS.has(w));
};

/**
 * Check if a word matches or stems from a known lyrical cliché
 */
export const matchCliche = (word: string): string | null => {
  const lower = word.toLowerCase();
  for (const cliche of CLICHE_LEXICON) {
    if (lower === cliche) return cliche;
    // Indonesian possessives and suffixes: bayanganmu -> bayangan, membasahi -> basah
    if (lower.startsWith(cliche) && ['ku', 'mu', 'nya', 'kan', 'lah', 'kah', 'pun', 'an', 'i'].some(s => lower === cliche + s)) {
      return cliche;
    }
    // English variations: shadows -> shadow, memories -> memory, longing -> long
    if (cliche.endsWith('y') && lower === cliche.slice(0, -1) + 'ies') return cliche;
    if (lower === cliche + 's' || lower === cliche + 'ing' || lower === cliche + 'ed') return cliche;
  }
  return null;
};

/**
 * Analyze vocabulary across all existing lyric iterations
 */
export const analyzeLyricsVocabulary = (versions: string[]): VocabularyAnalysis => {
  const wordFreq: Record<string, number> = {};
  const clichesFound = new Set<string>();
  let totalWords = 0;

  for (const version of versions) {
    const tokens = tokenizeLyrics(version);
    totalWords += tokens.length;

    for (const token of tokens) {
      wordFreq[token] = (wordFreq[token] || 0) + 1;
      
      const matched = matchCliche(token);
      if (matched) {
        clichesFound.add(matched);
      }
    }
  }

  // Sort by frequency descending
  const sortedWords = Object.entries(wordFreq)
    .sort((a, b) => b[1] - a[1])
    .map(([word, count]) => ({ word, count }));

  // Pick top frequently repeated words (excluding minor occurrences)
  const frequentWords = sortedWords
    .filter(item => item.count >= 2)
    .slice(0, 15);

  // Creative guidance prompts
  const diversificationAdvice: string[] = [
    'Jelajahi pergeseran latar tempat & gestur fisik konkret (benda sehari-hari, langkah kaki, kontak mata, gerakan tangan).',
    'Gunakan metafora ruang & cahaya (misal: bayang lampu jalan, pantulan jendela, celah pintu, angin lorong) ketimbang konsep abstrak.',
    'Variasikan gaya bahasa: dari refleksi puitis ke dialog batin yang intim dan jujur.',
    'Hindari rima atau pola kalimat yang identik dari bait-bait sebelumnya.'
  ];

  return {
    frequentWords,
    detectedCliches: Array.from(clichesFound),
    totalWordCount: totalWords,
    uniqueWordCount: Object.keys(wordFreq).length,
    diversificationAdvice
  };
};

/**
 * Build the Anti-Repetitive instruction payload to inject into the Gemini prompt
 */
export const buildAntiRepetitiveContext = (
  songTitle: string,
  variationHistory: string[]
): string => {
  const analysis = analyzeLyricsVocabulary(variationHistory);

  const frequentWordsStr = analysis.frequentWords.length > 0
    ? analysis.frequentWords.map(w => `"${w.word}" (${w.count}x)`).join(', ')
    : 'None detected yet';

  const clichesStr = analysis.detectedCliches.length > 0
    ? analysis.detectedCliches.map(c => `"${c}"`).join(', ')
    : 'None flagged';

  const historySections = variationHistory.map((ver, idx) => {
    const label = idx === 0 ? 'Original / First Version' : `Alternative Variation v${idx}`;
    return `--- PREVIOUS VERSION ${idx + 1} (${label}) ---\n${ver.trim()}`;
  }).join('\n\n');

  return `
=== ANTI-REPETITIVE VOCABULARY ENGINE REPORT ===
- Evaluated Iterations: ${variationHistory.length} versions
- High-Frequency Diction to DIVERSIFY: [ ${frequentWordsStr} ]
- Flagged Clichés Present in History: [ ${clichesStr} ]
(Note: Flagged clichés are NOT banned, but avoid using them as the primary crutch for emotion)

CREATIVE DIVERSIFICATION DIRECTIVES:
${analysis.diversificationAdvice.map((adv, i) => `${i + 1}. ${adv}`).join('\n')}

=== CHRONOLOGICAL PREVIOUS LYRIC VERSIONS ===
The new alternative lyrics MUST distinctively differ from all versions below:
${historySections}
===============================================
`.trim();
};
