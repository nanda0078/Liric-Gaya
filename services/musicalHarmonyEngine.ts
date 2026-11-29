/**
 * CENTRAL CREATIVE CONTEXT ENGINE & INTELLIGENT MUSICAL HARMONY SYSTEM
 * SUNO LIRIC MAKER V1.2
 * 
 * Provides unified creative coordination across genres, moods, instruments,
 * tempos, vocal characters, song structures, and production modifiers.
 * 
 * PRINCIPLE: ONE SONG — ONE MUSICAL IDENTITY — ONE COHESIVE CREATIVE DIRECTION.
 */

import {
  StyleOption,
  STYLE_LABELS,
  VocalFormation,
  VOCAL_FORMATION_LABELS,
  MaleVocalType,
  MALE_VOCAL_LABELS,
  FemaleVocalType,
  FEMALE_VOCAL_LABELS,
  RapVocalType,
  RAP_VOCAL_LABELS,
  RAP_VOCAL_DESCRIPTIONS,
  ModularPresets,
  LanguageOption,
  LANGUAGE_LABELS,
  GenerationResponse
} from '../types';

export interface MusicalConflict {
  id: string;
  severity: 'info' | 'warning' | 'conflict';
  title: string;
  description: string;
  recommendation: string;
}

export interface MusicalSynergy {
  title: string;
  detail: string;
}

export interface SectionalProgression {
  section: string;
  musicalRole: string;
  emotionalDynamic: string;
  arrangementDensity: string;
  vocalInstruction: string;
}

export interface MusicalHarmonyAnalysis {
  harmonyScore: number; // 0 - 100%
  unifiedMusicalIdentity: string;
  primaryGenreSummary: string;
  hybridizationGuidance: string;
  emotionalArc: SectionalProgression[];
  instrumentOrchestration: {
    rhythmSection: string[];
    harmonicBed: string[];
    melodicLeads: string[];
    acousticHeadroomAdvice: string;
  };
  tempoAndGrooveSummary: string;
  vocalHarmonySummary: string;
  synergies: MusicalSynergy[];
  conflicts: MusicalConflict[];
}

export interface FullAppMusicalConfig {
  style: StyleOption;
  customStyle?: string;
  genreRemixes: string[];
  instruments: string[];
  isInstrumentalOn: boolean;
  isPureInstrumentalOn: boolean;
  isFixedTempoOn: boolean;
  isCleanStudioMode: boolean;
  isAmbientCinematicOn: boolean;
  isSparseLyricsOn: boolean;
  isHumanTouchOn: boolean;
  isVerseFlowOptimizerOn: boolean;
  isRepetitiveChantOn: boolean;
  isInterludeOn: boolean;
  isSmoothVocalOn: boolean;
  isHarmoniesOn: boolean;
  isAdLibsOn: boolean;
  isBackingVocalsOn: boolean;
  isAtmosphericVocalsOn: boolean;
  isModularPresetOn: boolean;
  modularPresets: ModularPresets;
  isVocalFormationOn: boolean;
  vocalFormation: VocalFormation;
  isMaleVocalTypeOn: boolean;
  maleVocalType: MaleVocalType;
  customMaleVocalType?: string;
  isFemaleVocalTypeOn: boolean;
  femaleVocalType: FemaleVocalType;
  customFemaleVocalType?: string;
  isMultilingualOn: boolean;
  isMultilingualAdvancedOn?: boolean;
  primaryLanguage: LanguageOption;
  secondaryLanguages: LanguageOption[];
  rapVocalType: RapVocalType;
  customRapVocal?: string;
  songStructure?: string;
}

/**
 * 1. Categorize Instruments into Functional Orchestral Roles
 */
export const categorizeInstruments = (instruments: string[]) => {
  const rhythmSection: string[] = [];
  const harmonicBed: string[] = [];
  const melodicLeads: string[] = [];

  instruments.forEach(inst => {
    const lower = inst.toLowerCase();
    if (lower.includes('drum') || lower.includes('kendang') || lower.includes('tabla') || lower.includes('percussion') || lower.includes('bass') || lower.includes('kick') || lower.includes('snare')) {
      rhythmSection.push(inst);
    } else if (lower.includes('piano') || lower.includes('acoustic guitar') || lower.includes('pad') || lower.includes('organ') || lower.includes('strings') || lower.includes('rhythm guitar') || lower.includes('harmonium') || lower.includes('harp')) {
      harmonicBed.push(inst);
    } else {
      melodicLeads.push(inst);
    }
  });

  return { rhythmSection, harmonicBed, melodicLeads };
};

/**
 * 2. Analyze Musical Harmony, Synergies, and Clashing Configurations
 */
export const analyzeMusicalHarmony = (config: FullAppMusicalConfig): MusicalHarmonyAnalysis => {
  const conflicts: MusicalConflict[] = [];
  const synergies: MusicalSynergy[] = [];
  let scoreDeduction = 0;

  // A. Resolve Dominant Genre
  const primaryGenreLabel = (config.style === StyleOption.CUSTOM && config.customStyle?.trim())
    ? config.customStyle.trim()
    : STYLE_LABELS[config.style] || 'Modern Pop';

  const hasRemixes = config.genreRemixes.length > 0;
  const isAmbient = config.isAmbientCinematicOn;
  const isDryStudio = config.isCleanStudioMode;

  // B. Acoustic Space Conflict Resolution
  if (isAmbient && isDryStudio) {
    conflicts.push({
      id: 'acoustic-space-contrast',
      severity: 'info',
      title: 'Perpaduan Ruang Akustik (Studio Intim & Cinematic)',
      description: 'Mode Studio Bersih (Dry) aktif bersamaan dengan Mode Ambient / Cinematic.',
      recommendation: 'Engine akan menempatkan vokal utama secara intim di depan (upfront & dry close-mic) sementara instrumen latar diselimuti reverb atmosferik sinematik yang luas.'
    });
    synergies.push({
      title: 'Dimensi Akustik 3D Hybrid',
      detail: 'Kontras dinamis antara vokal kering yang intim dengan soundscape instrumen sinematik.'
    });
  }

  // C. Atmospheric Wordless Vocals vs High-Lyric Modes
  if (config.isAtmosphericVocalsOn) {
    if (config.isMultilingualOn && config.rapVocalType !== RapVocalType.AI_DYNAMIC) {
      conflicts.push({
        id: 'atmospheric-vs-rap',
        severity: 'warning',
        title: 'Vokal Tekstur Atmosferik vs Rap Ritmik',
        description: 'Vokal Tekstur Atmosferik memprioritaskan senandung tanpa kata, sedangkan Rap membutuhkan artikulasi lirik ritmik yang cepat.',
        recommendation: 'Gunakan vokal tekstur atmosferik pada [Intro], [Bridge], dan latar belakang [Chorus], sementara bait rap tetap mempertahankan artikulasi ritmis yang jelas.'
      });
      scoreDeduction += 10;
    }
  }

  // D. Instrument Overcrowding & Headroom Check
  const { rhythmSection, harmonicBed, melodicLeads } = categorizeInstruments(config.instruments);
  if (melodicLeads.length >= 3) {
    conflicts.push({
      id: 'instrument-overcrowding',
      severity: 'warning',
      title: 'Kepadatan Melodi Instrumen Tinggi',
      description: `Terdapat ${melodicLeads.length} instrumen melodi utama (${melodicLeads.join(', ')}) yang berpotensi berebut frekuensi vokal.`,
      recommendation: 'Atur instrumen melodi agar bergantian tampil (call & response / sectional solo) demi menjaga headroom vokal yang jernih.'
    });
    scoreDeduction += 8;
  } else if (config.instruments.length >= 1 && config.instruments.length <= 4) {
    synergies.push({
      title: 'Aransemen Instrumen Seimbang & Berporos',
      detail: 'Kombinasi instrumen proporsional, memberikan ruang frekuensi vokal yang luas dan transparan.'
    });
  }

  // E. Tempo, Rhythm & Rap Pacing Harmony
  if (config.isFixedTempoOn) {
    if (config.isMultilingualOn && (config.rapVocalType === RapVocalType.MALE || config.rapVocalType === RapVocalType.FEMALE)) {
      synergies.push({
        title: 'Tempo Terkunci untuk Presisi Flow Rap',
        detail: 'BPM yang metronomis dan stabil sangat mendukung ketukan ritmis rap on-the-beat yang presisi.'
      });
    }
  }

  // F. Main Vocal & Rap Vocal Gender Contrast Harmony
  if (config.isMultilingualOn && !config.isPureInstrumentalOn) {
    const isMainMale = config.isVocalFormationOn 
      ? config.vocalFormation === VocalFormation.SOLO_MALE 
      : config.isMaleVocalTypeOn;
    const isMainFemale = config.isVocalFormationOn 
      ? config.vocalFormation === VocalFormation.SOLO_FEMALE 
      : config.isFemaleVocalTypeOn;

    if ((isMainMale && config.rapVocalType === RapVocalType.FEMALE) || (isMainFemale && config.rapVocalType === RapVocalType.MALE)) {
      synergies.push({
        title: 'Kontras Gender Vokal Harmonis (Male & Female Dynamic)',
        detail: 'Perpaduan vokal melodis dan rapper berlawanan gender menciptakan dinamika timbal balik (call-and-response) yang kaya dan modern.'
      });
    } else if (config.rapVocalType === RapVocalType.DUET || config.rapVocalType === RapVocalType.ALTERNATING) {
      synergies.push({
        title: 'Arsitektur Rapper Kolaboratif',
        detail: 'Interaksi vokal rap duet / bergantian memperkaya variasi ketukan dan energi penceritaan.'
      });
    }
  }

  // G. Modular Presets Cohesion
  if (config.isModularPresetOn) {
    const p = config.modularPresets;
    if (p.style.length > 0 && p.mainMood) {
      synergies.push({
        title: 'Penyelarasan Modular Mood & Gaya',
        detail: `Fusi ${p.style.join(' + ')} didukung oleh emosi inti "${p.mainMood}" dan groove "${p.groove || 'Dynamic'}".`
      });
    }
  }

  // H. Pure Instrumental Sanity Check
  if (config.isPureInstrumentalOn) {
    if (config.isHarmoniesOn || config.isBackingVocalsOn || config.isAdLibsOn) {
      conflicts.push({
        id: 'pure-instrumental-vocal-override',
        severity: 'info',
        title: 'Prioritas Tertinggi Instrumental Murni Aktif',
        description: 'Seluruh opsi vokal (harmoni/ad-libs/vokal latar) secara otomatis diredam karena mode Instrumental Murni diprioritaskan.',
        recommendation: 'Aransemen akan mengalihkan fokus penuh ke interaksi lead solo instrumen dan progresi harmonik.'
      });
    }
  }

  // Calculate Final Harmony Score
  const rawScore = 100 - scoreDeduction;
  const harmonyScore = Math.max(75, Math.min(100, rawScore));

  // Determine Unified Musical Identity
  const hybridElements: string[] = [primaryGenreLabel];
  if (hasRemixes) {
    hybridElements.push(`+ ${config.genreRemixes.slice(0, 2).join(' & ')}`);
  }
  if (config.isModularPresetOn && config.modularPresets.mainMood) {
    hybridElements.push(`(${config.modularPresets.mainMood})`);
  }
  const unifiedMusicalIdentity = hybridElements.join(' ');

  // Standard Sectional Progression Roadmap
  const emotionalArc: SectionalProgression[] = [
    {
      section: '[Intro]',
      musicalRole: 'Pengenalan Motif & Identitas Musik Utama',
      emotionalDynamic: 'Menyusun suasana awal dan memikat perhatian pendengar',
      arrangementDensity: 'Minimalis hingga sedang, instrumen utama memperkenalkan tema melodi',
      vocalInstruction: 'Instrumen memimpin; vokal ad-lib lembut atau pembuka tematik jika ada'
    },
    {
      section: '[Verse 1]',
      musicalRole: 'Eksplorasi Cerita & Karakter Vokal Utama',
      emotionalDynamic: 'Intim, jujur, naratif, membangun empati pendengar',
      arrangementDensity: 'Transparan dengan headroom luas untuk kejelasan lirik vokal',
      vocalInstruction: 'Main Vocal memimpin dengan ekspresi vokal yang jernih dan terkontrol'
    },
    {
      section: '[Pre-Chorus]',
      musicalRole: 'Akumulasi Ketegangan & Sinkopasi Ritmik Menuju Puncak',
      emotionalDynamic: 'Energi meningkat, tensi harmonik memuncak, tempo mengalir mantap',
      arrangementDensity: 'Instrumen ritmis dan pad harmoni mulai menebal',
      vocalInstruction: 'Vokal utama mulai naik jangkauannya, didukung vokal latar tipis'
    },
    {
      section: '[Chorus]',
      musicalRole: 'Puncak Emosional & Melodi Anthemic Terbesar (Hook Utama)',
      emotionalDynamic: 'Klimaks katarsis, ekspansif, mudah diingat (earworm), penuh resonansi',
      arrangementDensity: 'Ensemble penuh dengan stereo imaging lebar dan bass solid',
      vocalInstruction: 'Main Vocal bertenaga penuh, dilapisi harmoni 3-part dan hook vokal'
    },
    {
      section: '[Verse 2 / Rap Section]',
      musicalRole: 'Pengembangan Cerita & Kontras Ritmik Berkarakter',
      emotionalDynamic: 'Perspektif baru, dinamika segar, interaksi ritmis yang hidup',
      arrangementDensity: 'Rhythm groove dipertegas dengan bassline punchy',
      vocalInstruction: config.isMultilingualOn ? 'Rap Vocal memimpin dengan flow berirama dan ad-libs punchy' : 'Main Vocal melanjutkan cerita dengan variasi melodi'
    },
    {
      section: '[Bridge]',
      musicalRole: 'Variasi Harmonik, Refleksi, & Titik Balik Musikal',
      emotionalDynamic: 'Perubahan modulasi akor, kontemplatif, atau kejutan aransemen',
      arrangementDensity: 'Bisa mereda drastis (breakdown) atau memuncak secara tak terduga',
      vocalInstruction: 'Dialog vokal kontras atau solo vokal yang emosional'
    },
    {
      section: '[Final Chorus]',
      musicalRole: 'Puncak Tertinggi Komposisi dengan Aransemen Termegah',
      emotionalDynamic: 'Klimaks penuh kemenangan atau kepasrahan emosional tertinggi',
      arrangementDensity: 'Kepadatan aransemen maksimum, drum fill dinamis, synth/string crescendo',
      vocalInstruction: 'Main Vocal & Rap Vocal berkolaborasi, harmoni penuh dan ad-libs emosional'
    },
    {
      section: '[Outro]',
      musicalRole: 'Penyelesaian Musikal & Resolusi Cerita yang Membekas',
      emotionalDynamic: 'Harmoni yang tenang, peluruhan alami, atau penutupan tegas',
      arrangementDensity: 'Instrumen menipis secara bertahap menuju fade-out atau chord penutup bersih',
      vocalInstruction: 'Ad-lib penutup, senandung melodis, atau vokal hening terakhir'
    }
  ];

  return {
    harmonyScore,
    unifiedMusicalIdentity,
    primaryGenreSummary: primaryGenreLabel,
    hybridizationGuidance: hasRemixes
      ? `Pertahankan fondasi ${primaryGenreLabel} sebagai identitas dominan 70%, lalu infusi rasa ${config.genreRemixes.join(', ')} sebesar 30% secara harmonis.`
      : `Konsisten memperkuat karakteristik autentik genre ${primaryGenreLabel}.`,
    emotionalArc,
    instrumentOrchestration: {
      rhythmSection,
      harmonicBed,
      melodicLeads,
      acousticHeadroomAdvice: melodicLeads.length > 2 
        ? 'Bagi tugas melodi agar tidak bertabrakan dengan vokal lead.' 
        : 'Ruang frekuensi vokal terjaga prima dan transparan.'
    },
    tempoAndGrooveSummary: config.isFixedTempoOn
      ? 'Tempo Terkunci (Locked Metronomic BPM): Ritme solid dan konstan tanpa fluktuasi mendadak.'
      : 'Tempo Organik (Dynamic Flow): Mengizinkan ekspresi tempo musikal yang bernapas.',
    vocalHarmonySummary: config.isPureInstrumentalOn
      ? 'Instrumental Murni: 100% tanpa vokal.'
      : (config.isMultilingualOn
          ? `Sistem Kolaborasi Terpadu: Vokal Utama (Melodis) + ${RAP_VOCAL_LABELS[config.rapVocalType]} (Ritmik).`
          : 'Vokal Utama Mandiri: Memimpin narasi melodis dari awal hingga akhir lagu.'),
    synergies,
    conflicts
  };
};

/**
 * 3. Generate Central Creative Directive Prompt for Gemini AI
 */
export const buildCentralCreativeDirective = (analysis: MusicalHarmonyAnalysis): string => {
  return `
========================================================================
CENTRAL CREATIVE CONTEXT ENGINE — INTELLIGENT MUSICAL HARMONY (V1.2)
CORE MANDATE: ONE SONG — ONE MUSICAL IDENTITY — ONE COHESIVE DIRECTION
========================================================================

1. UNIFIED ARTISTIC IDENTITY:
   - Target Composition Identity: ${analysis.unifiedMusicalIdentity}
   - Dominant Genre Anchor: ${analysis.primaryGenreSummary}
   - Hybridization Strategy: ${analysis.hybridizationGuidance}
   - Composition Harmony Index: ${analysis.harmonyScore}% Cohesive

2. SECTIONAL MUSICAL & EMOTIONAL PROGRESSION (STRICT ARCHITECTURE):
   Your generated lyrics and arrangement must demonstrate natural sectional evolution:
   ${analysis.emotionalArc.map(step => `
   • ${step.section}:
     - Musical Role: ${step.musicalRole}
     - Emotional Dynamic: ${step.emotionalDynamic}
     - Arrangement Texture: ${step.arrangementDensity}
     - Vocal Delivery: ${step.vocalInstruction}
   `).join('')}

3. INSTRUMENT & ARRANGEMENT HARMONY:
   - Rhythm Section Role: ${analysis.instrumentOrchestration.rhythmSection.length > 0 ? analysis.instrumentOrchestration.rhythmSection.join(', ') : 'Solid groove foundation (Kick, Bass, Snare/Percussion)'}
   - Harmonic Bed Role: ${analysis.instrumentOrchestration.harmonicBed.length > 0 ? analysis.instrumentOrchestration.harmonicBed.join(', ') : 'Supportive harmonic chords & pads'}
   - Melodic Leads Role: ${analysis.instrumentOrchestration.melodicLeads.length > 0 ? analysis.instrumentOrchestration.melodicLeads.join(', ') : 'Thematic lead motifs between vocal phrases'}
   - Frequency Headroom Directive: ${analysis.instrumentOrchestration.acousticHeadroomAdvice}. NEVER overcrowd the mix; allocate dedicated frequency registers and stereo panning for each instrument.

4. TEMPO, RHYTHM & GROOVE HARMONY:
   - ${analysis.tempoAndGrooveSummary}
   - Balance lyric syllable count per bar with the tempo speed so singers and rappers have natural breath pauses without tongue-twisting awkwardness.

5. VOCAL INTEGRATION & COHESION:
   - ${analysis.vocalHarmonySummary}
   - The vocals are the emotional anchor of the track. Integrate singing techniques, dynamics, and harmonies to complement the instruments seamlessly.

6. POSITIVE MUSICAL SYNERGIES TO EMPHASIZE:
   ${analysis.synergies.length > 0 ? analysis.synergies.map(s => `- ${s.title}: ${s.detail}`).join('\n   ') : '- Seamless harmonic and rhythmic synergy across all selected features.'}

${analysis.conflicts.length > 0 ? `
7. INTELLIGENT CONFLICT RESOLUTION (HARMONIZATION ADVISORY):
   ${analysis.conflicts.map(c => `[${c.severity.toUpperCase()}] ${c.title}: ${c.recommendation}`).join('\n   ')}
` : ''}
========================================================================
`;
};
