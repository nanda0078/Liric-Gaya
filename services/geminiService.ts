
// Fix: Use @google/genai guidelines for model interaction and Type usage.
import { GoogleGenAI, Type } from "@google/genai";
import {
  analyzeMusicalHarmony,
  buildCentralCreativeDirective,
  FullAppMusicalConfig
} from "./musicalHarmonyEngine";
import { 
  StyleOption, 
  GenerationResponse, 
  LyricVariationResponse,
  STYLE_LABELS, 
  LanguageOption, 
  LANGUAGE_LABELS, 
  RhymeOption, 
  RHYME_LABELS,
  TRADITIONAL_INSTRUMENTS,
  ARABIC_INSTRUMENTS,
  MODERN_INSTRUMENTS,
  INDIAN_ROMANTIC_INSTRUMENTS,
  INDIAN_MODERN_INSTRUMENTS,
  INDIAN_CLASSICAL_INSTRUMENTS,
  CAMPURSARI_MODERN_INSTRUMENTS,
  ModularPresets,
  MaleVocalType,
  MALE_VOCAL_LABELS,
  FemaleVocalType,
  FEMALE_VOCAL_LABELS,
  VocalFormation,
  VOCAL_FORMATION_LABELS,
  AudioAnalysisResult,
  RemixProfile,
  MultilingualType,
  MULTILINGUAL_TYPE_LABELS,
  EmotionalRapVariant,
  EMOTIONAL_RAP_LABELS,
  EMOTIONAL_RAP_DESCRIPTIONS,
  VocalGender,
  VOCAL_GENDER_LABELS,
  RapVocalType,
  RAP_VOCAL_LABELS,
  RAP_VOCAL_DESCRIPTIONS,
  GENRE_REMIX_CATEGORIES,
  LanguageMixingPattern,
  LANGUAGE_MIXING_PATTERN_LABELS,
  LANGUAGE_MIXING_PATTERN_DESCRIPTIONS,
  LanguageRatio,
  LANGUAGE_RATIO_LABELS,
  LanguageTransitionStyle,
  LANGUAGE_TRANSITION_STYLE_LABELS,
  MultilingualPronunciation,
  MULTILINGUAL_PRONUNCIATION_LABELS,
  LyricalLanguageCharacter,
  LYRICAL_LANGUAGE_CHARACTER_LABELS,
  LanguageSectionMapping
} from "../types";

import { buildAntiRepetitiveContext } from "./antiRepetitiveEngine";

export const getActiveApiKey = (): string => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('gemini_api_key');
    if (stored && stored.trim()) return stored.trim();
  }
  const envKey = (process.env.API_KEY || process.env.GEMINI_API_KEY || '').trim();
  if (envKey && envKey !== 'PLACEHOLDER_API_KEY') {
    return envKey;
  }
  return '';
};

export const saveApiKey = (key: string): void => {
  if (typeof window !== 'undefined') {
    if (key && key.trim()) {
      localStorage.setItem('gemini_api_key', key.trim());
    } else {
      localStorage.removeItem('gemini_api_key');
    }
  }
};

const getAIClient = (): GoogleGenAI => {
  const apiKey = getActiveApiKey();
  if (!apiKey) {
    throw new Error('API Key Gemini belum diisi. Silakan masukkan API Key Gemini Anda pada kolom input API Key di atas.');
  }
  return new GoogleGenAI({ apiKey });
};

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    songTitle: {
      type: Type.STRING,
      description: "A fresh, unique, and emotionally resonant title. Identify the primary phrase or chant from the chorus that represents the emotional core. CRITICAL: Always create a NEW title and strictly AVOID repeating the original title or any previous version. It should be short, powerful, and memorable.",
    },
    modifiedLyrics: {
      type: Type.STRING,
      description: "The lyrics based on the requested style and language. If modification is requested, rewrite them. If original is requested, use them verbatim.",
    },
    musicPrompt: {
      type: Type.STRING,
      description: "A professional, multi-section narrative prompt for music generation.",
    },
    optimizedPrompt: {
      type: Type.STRING,
      description: "A high-fidelity, cinematic paragraph description blending all technical and emotional elements.",
    },
    musicPromptSummary: {
      type: Type.STRING,
      description: "A condensed version of the musicPrompt, strictly under 1000 characters, maintaining the core technical structure.",
    },
  },
  required: ["songTitle", "modifiedLyrics", "musicPrompt", "optimizedPrompt", "musicPromptSummary"],
};

export const recommendInstruments = async (
  style: string,
  lyrics: string
): Promise<string[]> => {
  const allInstruments = Array.from(new Set([
    ...TRADITIONAL_INSTRUMENTS,
    ...ARABIC_INSTRUMENTS,
    ...MODERN_INSTRUMENTS,
    ...INDIAN_ROMANTIC_INSTRUMENTS,
    ...INDIAN_MODERN_INSTRUMENTS,
    ...INDIAN_CLASSICAL_INSTRUMENTS,
    ...CAMPURSARI_MODERN_INSTRUMENTS
  ]));

  const prompt = `
    Act as a music producer. I have a song with the style "${style}" and these lyrics/theme:
    "${lyrics.substring(0, 300).replace(/\n/g, ' ')}"

    Select the 4-7 most appropriate instruments from the following list to create a rich arrangement for this specific style and mood.
    
    Available Instruments List:
    ${JSON.stringify(allInstruments)}

    Instructions:
    1. Only choose instruments that are present in the list above.
    2. Return ONLY a JSON array of strings.
    3. Do not include markdown formatting like \`\`\`json.
  `;

  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const text = response.text || "[]";
    const recommended = JSON.parse(text);
    return recommended.filter((i: string) => allInstruments.includes(i));
  } catch (error) {
    console.error("Instrument recommendation error:", error);
    return [];
  }
};

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    tags: { type: Type.ARRAY, items: { type: Type.STRING } },
    genre: { type: Type.STRING },
    key: { type: Type.STRING },
    tempo: { type: Type.STRING },
    timeSignature: { type: Type.STRING },
    feel: { type: Type.STRING },
    structure: { type: Type.STRING },
    vocalArrangement: { type: Type.STRING },
    instrumentDetails: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING }
        },
        required: ["name", "description"]
      }
    },
    dynamicControl: { type: Type.STRING },
    reverbSpace: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          value: { type: Type.STRING }
        },
        required: ["category", "value"]
      }
    },
    config: {
      type: Type.OBJECT,
      properties: {
        instrumental: { type: Type.BOOLEAN },
        reverb_wet: { type: Type.STRING }
      },
      required: ["instrumental", "reverb_wet"]
    },
    lyrics: { 
      type: Type.STRING, 
      description: "Complete, unabridged verbatim transcription of the entire song from the first second to the final second, organized strictly under chronological section headers like [Intro], [Verse 1], [Pre-Chorus], [Chorus], [Verse 2], [Pre-Chorus], [Chorus], [Bridge], [Solo / Interlude], [Chorus], [Outro]. NEVER truncate, summarize, or omit repeated choruses. Transcribe all heard lyrics word-for-word exactly without omitting anything." 
    },
    keywords: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING }, 
      description: "Exactly 10 descriptive keywords representing the lyrical theme and emotional core of the song." 
    },
    rawText: { type: Type.STRING, description: "A summarized string of the entire analysis." },
    fullDetailedAnalysis: { type: Type.STRING, description: "The full detailed breakdown as shown in the request example." },
    promptTranslation: { type: Type.STRING, description: "The English translation prompt." },
    maleVocalCharacter: { type: Type.STRING, description: "Describe the specific character of the male voice if present." },
    femaleVocalCharacter: { type: Type.STRING, description: "Describe the specific character of the female voice if present." }
  },
  required: ["tags", "genre", "key", "tempo", "timeSignature", "feel", "structure", "vocalArrangement", "instrumentDetails", "dynamicControl", "reverbSpace", "config", "lyrics", "keywords", "rawText", "fullDetailedAnalysis", "promptTranslation", "maleVocalCharacter", "femaleVocalCharacter"]
};

export const analyzeAudioStyle = async (
  audioData: { data: string; mimeType: string }
): Promise<{ analysis: AudioAnalysisResult; lyrics: string; structure: string }> => {
  const prompt = `
    Analyze the uploaded audio track with maximum precision to perform an exhaustive, 100% complete lyric transcription and musical structure analysis:
    
    1. **100% EXHAUSTIVE, VERBATIM FULL LYRICS TRANSCRIPTION (ABSOLUTE MANDATE)**:
       - Transcribe the ENTIRE song lyrics from the very first vocalized second to the final second of the audio track.
       - ZERO OMISSIONS: Do NOT omit, skip, drop, summarize, or truncate a single line, phrase, or section of the lyrics.
       - REPEATED CHORUSES & HOOKS: Every single time a Chorus, Pre-Chorus, Hook, or Refrain is sung in the audio, you MUST transcribe its complete lines in full. NEVER write "(Chorus repeats)", "(Repeat Chorus)", or "...".
       - CHRONOLOGICAL SECTIONAL HEADERS: Organize the complete lyrics by embedding standard section header tags strictly in the order they occur:
         [Intro]
         (if instrumental intro, state "(Instrumental)" or transcribe intro vocalization/ad-lib)
         [Verse 1]
         (exact lyrics sung)
         [Pre-Chorus]
         (exact lyrics sung)
         [Chorus]
         (exact lyrics sung)
         [Verse 2]
         (exact lyrics sung)
         [Pre-Chorus]
         (exact lyrics sung)
         [Chorus]
         (exact lyrics sung)
         [Bridge]
         (exact lyrics sung)
         [Interlude / Solo]
         (Instrumental break)
         [Chorus]
         (exact lyrics sung)
         [Outro]
         (exact lyrics sung or vocal fade)
       - STRICT VERBATIM FIDELITY: Maintain the artist's original words, grammar, slang, and dialect exactly. NEVER invent new lyrics, never alter words, and never assume or hallucinate parts not clearly heard in the audio.
       - If the audio is 100% instrumental with no singing, set 'lyrics' to "[Instrumental Track - No Vocals]".

    2. **CHRONOLOGICAL SONG STRUCTURE (EXACT ROADMAP)**:
       - Identify and list the complete sequence of all song sections heard in the audio from start to finish.
       - Format as a sequential chain: e.g. "Intro - Verse 1 - Pre-Chorus - Chorus - Verse 2 - Pre-Chorus - Chorus - Bridge - Chorus - Outro".

    3. **LYRICAL KEYWORDS**:
       - Extract EXACTLY 10 descriptive keywords that capture the story, theme, imagery, and emotional core of the lyrics.

    4. **VOCAL CHARACTER CAPTURE**:
       - Detect all active voices and their vocal types.
       - For MALE VOCALS: Describe timbre, pitch range (Bass/Baritone/Tenor/Countertenor), dynamic weight, and emotional delivery.
       - For FEMALE VOCALS: Describe timbre, pitch range (Alto/Mezzo-Soprano/Soprano), dynamic weight, and emotional delivery.

    5. **FULL MUSICAL ANALYSIS & PROMPT GENERATION**:
       - Full breakdown of genre, tempo (BPM), key, time signature, feel, instrumentation details, dynamic control, and reverb/mixing space.
       - Professional multi-section narrative prompt for Suno AI studio generation.

    Format the response strictly using the provided JSON schema.
  `;

  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { inlineData: { mimeType: audioData.mimeType, data: audioData.data } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: `You are an elite music transcriber, audio engineer, and musicologist. Your primary mission is to listen to the uploaded audio file and perform an exhaustive, 100% complete verbatim transcription of the lyrics from the very first second to the final second. You must identify every musical section in chronological order ([Intro], [Verse 1], [Pre-Chorus], [Chorus], [Verse 2], [Pre-Chorus], [Chorus], [Bridge], [Solo / Interlude], [Chorus], [Outro]) and place the verbatim transcribed lyrics under their respective section tags. You must NEVER summarize, NEVER omit repeated lines or choruses, NEVER hallucinate unheard words, and NEVER alter the artist's spoken/sung words.`
      }
    });
    
    const json = JSON.parse(response.text || "{}");
    return { 
      analysis: json, 
      lyrics: json.lyrics || "",
      structure: json.structure || ""
    };

  } catch (error) {
    console.error("Audio analysis error:", error);
    throw new Error("Gagal menganalisa audio.");
  }
};

export const analyzeYouTubeLink = async (
  url: string
): Promise<{ analysis: AudioAnalysisResult; lyrics: string; structure: string }> => {
  const prompt = `
    Analyze the song at this YouTube URL: ${url}. 
    Use Google Search to find professional musical analysis, genre, tempo (BPM), key, instruments used, and lyrical content.
    
    1. **100% FULL VERBATIM LYRICS WITH STRUCTURE**:
       - Provide the complete, unabridged lyrics from the opening line to the outro, organized under chronological section headers like [Intro], [Verse 1], [Pre-Chorus], [Chorus], [Verse 2], [Bridge], [Chorus], [Outro].
       - Transcribe all repeated choruses in full; do NOT summarize with "(Chorus repeats)" or "...".
       - Preserve the artist's original words without modification.

    2. **CHRONOLOGICAL SONG STRUCTURE**:
       - Sequential roadmap of all sections: e.g. "Intro - Verse 1 - Pre-Chorus - Chorus - Verse 2 - Pre-Chorus - Chorus - Bridge - Chorus - Outro".

    3. **LYRICAL KEYWORDS**: Find 10 keywords representing the theme and emotional core of the lyrics.
    4. **VOCAL CHARACTER**: Detailed description of the singer's vocal character, range, and tone.
    5. **MUSIC ANALYSIS & PROMPT**: Full technical breakdown and professional studio narrative prompt for Suno AI.

    Format the response strictly using the provided JSON schema.
  `;

  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: { parts: [{ text: prompt }] },
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: `You are an elite musicologist and lyric researcher. Retrieve and output the 100% complete, unabridged original lyrics of the song with full chronological section tags ([Verse 1], [Chorus], etc.). Never summarize repeated choruses; write out every line in full.`
      }
    });
    
    const json = JSON.parse(response.text || "{}");
    return { 
      analysis: json, 
      lyrics: json.lyrics || "",
      structure: json.structure || ""
    };

  } catch (error) {
    console.error("YouTube analysis error:", error);
    throw new Error("Gagal menganalisa YouTube link.");
  }
};

export const analyzeGenreRemix = async (
  style: string,
  lyrics: string
): Promise<RemixProfile[]> => {
  const allOptions = GENRE_REMIX_CATEGORIES.flatMap(cat => cat.options);
  
  const prompt = `
    Bertindaklah sebagai kurator musik profesional. Berdasarkan Gaya: "${style}" dan Lirik: "${lyrics.substring(0, 500)}", 
    buatkan 5 profil "Genre Remix" yang berbeda dan kreatif.
    
    Setiap profil HARUS berisi:
    1. Nama yang unik dan kreatif dalam Bahasa Indonesia (misal: "Jiwa Neon Tengah Malam", "Fusi Cyber-Koplo").
    2. Deskripsi singkat dan menarik dalam Bahasa Indonesia yang menjelaskan mengapa remix ini cocok dengan suasana lirik tersebut.
    3. Daftar 4-6 tag yang sesuai, dipilih HANYA dari daftar tag yang tersedia di bawah.
    
    Daftar Tag yang Tersedia:
    ${JSON.stringify(allOptions)}
    
    Kembalikan HANYA array JSON yang berisi 5 objek dengan properti: "name", "description", dan "tags".
  `;

  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["name", "description", "tags"]
          }
        }
      }
    });

    const results = JSON.parse(response.text || "[]");
    return results.map((r: any) => ({
      ...r,
      tags: r.tags.filter((tag: string) => allOptions.includes(tag))
    }));
  } catch (error) {
    console.error("Genre remix analysis error:", error);
    return [];
  }
};

export const generateCustomRemixSuggestions = async (
  userRequest: string,
  style: string,
  lyrics: string
): Promise<RemixProfile[]> => {
  const allOptions = GENRE_REMIX_CATEGORIES.flatMap(cat => cat.options);
  
  const prompt = `
    Act as a senior music producer. The user wants to remix a song based on this custom request: "${userRequest}".
    Initial Style: "${style}"
    Lyrics: "${lyrics.substring(0, 500)}"
    
    Provide 3-4 unique and high-quality remix profile suggestions that satisfy the user's request while respecting the emotional core of the lyrics.
    
    For each suggestion, provide:
    1. A creative name.
    2. A short catchy description.
    3. A professional "Reason" (Alasan) in Indonesian explaining WHY this specific combination of elements and tags fits their request and the song's story.
    4. A list of 4-7 tags chosen ONLY from the available list below.
    
    Available Tags List:
    ${JSON.stringify(allOptions)}
    
    Return ONLY a JSON array.
  `;

  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              reason: { type: Type.STRING },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["name", "description", "reason", "tags"]
          }
        }
      }
    });

    const results = JSON.parse(response.text || "[]");
    return results.map((r: any) => ({
      ...r,
      tags: r.tags.filter((tag: string) => allOptions.includes(tag))
    }));
  } catch (error) {
    console.error("Custom remix suggestion error:", error);
    return [];
  }
};

/**
 * CRITICAL POST-GENERATION SANITIZER:
 * Enforces explicit gender tags for Rap Vocal and Main Vocal across lyrics and Suno prompts,
 * eliminating generic markers like [Rap Vocal Flow], [Rap Bridge], etc. without altering lyric content.
 */
export function sanitizeRapVocalTags(
  lyrics: string,
  musicPrompt: string,
  optimizedPrompt: string,
  musicPromptSummary: string,
  rapVocalType: RapVocalType,
  isMultilingualOn: boolean,
  mainLeadTag: string
): {
  modifiedLyrics: string;
  musicPrompt: string;
  optimizedPrompt: string;
  musicPromptSummary: string;
} {
  if (!isMultilingualOn || !lyrics) {
    return {
      modifiedLyrics: lyrics,
      musicPrompt,
      optimizedPrompt,
      musicPromptSummary,
    };
  }

  let sanitizedLyrics = lyrics;
  let sanitizedMusicPrompt = musicPrompt;
  let sanitizedOptimizedPrompt = optimizedPrompt;
  let sanitizedSummary = musicPromptSummary;

  // 1. Process FEMALE Rap Vocal
  if (rapVocalType === RapVocalType.FEMALE) {
    sanitizedLyrics = sanitizedLyrics
      // [Verse X - Rap Vocal Flow] -> [Verse X - Female Rap Flow]
      .replace(/\[(Verse\s*\d*)\s*-\s*Rap(?:\s*Vocal)?\s*Flow\]/gi, '[$1 - Female Rap Flow]')
      // [Verse X - Rap Vocal] / [Verse X - Rap] -> [Verse X - Female Rap Flow]
      .replace(/\[(Verse\s*\d*)\s*-\s*Rap(?:\s*Vocal)?\]/gi, '[$1 - Female Rap Flow]')
      // [Rap Vocal Flow] / [Rap Flow] -> [Female Rap Flow]
      .replace(/\[Rap(?:\s*Vocal)?\s*Flow\]/gi, '[Female Rap Flow]')
      // [Rap Vocal Delivery] / [Rap Delivery] -> [Female Rap Delivery]
      .replace(/\[Rap(?:\s*Vocal)?\s*Delivery\]/gi, '[Female Rap Delivery]')
      // [Rap Vocal Cadence] / [Rap Cadence] -> [Female Rap Cadence]
      .replace(/\[Rap(?:\s*Vocal)?\s*Cadence\]/gi, '[Female Rap Cadence]')
      // [Rap Vocal] / [Rap Vocals] -> [Female Rap Vocal]
      .replace(/\[Rap\s*Vocals?\]/gi, '[Female Rap Vocal]')
      // [Rap Bridge] / [Bridge - Rap Vocal...] -> [Female Rap Bridge]
      .replace(/\[(?:Rap\s*Bridge|Bridge\s*-\s*Rap(?:\s*Vocal)?[^\]]*)\]/gi, '[Female Rap Bridge]')
      // [Rap Breakdown] / [Breakdown - Rap...] -> [Female Rap Breakdown]
      .replace(/\[(?:Rap\s*Breakdown|Breakdown\s*-\s*Rap(?:\s*Vocal)?[^\]]*)\]/gi, '[Female Rap Breakdown]')
      // [Rap Outro] / [Outro - Rap...] -> [Female Rap Outro]
      .replace(/\[(?:Rap\s*Outro|Outro\s*-\s*Rap(?:\s*Vocal)?\s*Outro)\]/gi, '[Female Rap Outro]')
      // [Rap Verse X] -> [Female Rap Verse X]
      .replace(/\[Rap\s*Verse(\s*\d*)\]/gi, '[Female Rap Verse$1]')
      // [Rap Hook] -> [Female Rap Hook]
      .replace(/\[Rap\s*Hook\]/gi, '[Female Rap Hook]')
      // [Rap Interlude] -> [Female Rap Interlude]
      .replace(/\[Rap\s*Interlude\]/gi, '[Female Rap Interlude]')
      // [Rap Ad-lib] -> [Female Rap Ad-lib]
      .replace(/\[Rap\s*Ad-lib\]/gi, '[Female Rap Ad-lib]')
      // (rap ad-lib: ...) -> (female rap ad-lib: ...)
      .replace(/\((?:rap\s+ad-lib|ad-lib\s+rap):/gi, '(female rap ad-lib:')
      // Outro / Chorus collaboration tags with Main Vocal
      .replace(/\[Outro\s*-\s*(?:Main\s*Vocal|Lead\s*Vocals?)\s*&\s*Rap(?:\s*Vocal)?[^\]]*\]/gi, `[Outro - ${mainLeadTag} & Female Rap Outro]`)
      .replace(/\[Chorus\s*-\s*(?:Main\s*Vocal|Lead\s*Vocals?)\s*&\s*Rap(?:\s*Vocal)?[^\]]*\]/gi, `[Chorus - ${mainLeadTag} & Female Rap Harmonies]`)
      // Generic [Verse 1 - Main Vocal] -> [Verse 1 - {mainLeadTag}]
      .replace(/\[(Verse\s*1)\s*-\s*(?:Main\s*Vocal|Lead\s*Vocal)\]/gi, `[$1 - ${mainLeadTag}]`);

    const femaleRapDesc = "distinct Female Rap Vocalist, expressive female rap delivery, rhythmic and melodic rap flow, clear contrast between melodic singing and female rhythmic rap performance";
    
    if (sanitizedMusicPrompt && !/female\s*rap/i.test(sanitizedMusicPrompt)) {
      sanitizedMusicPrompt += ` | Vocals: Features ${mainLeadTag} alongside a ${femaleRapDesc}.`;
    }
    if (sanitizedOptimizedPrompt && !/female\s*rap/i.test(sanitizedOptimizedPrompt)) {
      sanitizedOptimizedPrompt += ` The track features a dynamic interplay between ${mainLeadTag} and a distinct Female Rap Vocalist delivering expressive rhythmic cadences and bilingual flow.`;
    }
    if (sanitizedSummary && !/female\s*rap/i.test(sanitizedSummary)) {
      sanitizedSummary += ` | Vocals: ${mainLeadTag} + Female Rap Vocalist.`;
    }
  }

  // 2. Process MALE Rap Vocal
  else if (rapVocalType === RapVocalType.MALE) {
    sanitizedLyrics = sanitizedLyrics
      .replace(/\[(Verse\s*\d*)\s*-\s*Rap(?:\s*Vocal)?\s*Flow\]/gi, '[$1 - Male Rap Flow]')
      .replace(/\[(Verse\s*\d*)\s*-\s*Rap(?:\s*Vocal)?\]/gi, '[$1 - Male Rap Flow]')
      .replace(/\[Rap(?:\s*Vocal)?\s*Flow\]/gi, '[Male Rap Flow]')
      .replace(/\[Rap(?:\s*Vocal)?\s*Delivery\]/gi, '[Male Rap Delivery]')
      .replace(/\[Rap(?:\s*Vocal)?\s*Cadence\]/gi, '[Male Rap Cadence]')
      .replace(/\[Rap\s*Vocals?\]/gi, '[Male Rap Vocal]')
      .replace(/\[(?:Rap\s*Bridge|Bridge\s*-\s*Rap(?:\s*Vocal)?[^\]]*)\]/gi, '[Male Rap Bridge]')
      .replace(/\[(?:Rap\s*Breakdown|Breakdown\s*-\s*Rap(?:\s*Vocal)?[^\]]*)\]/gi, '[Male Rap Breakdown]')
      .replace(/\[(?:Rap\s*Outro|Outro\s*-\s*Rap(?:\s*Vocal)?\s*Outro)\]/gi, '[Male Rap Outro]')
      .replace(/\[Rap\s*Verse(\s*\d*)\]/gi, '[Male Rap Verse$1]')
      .replace(/\[Rap\s*Hook\]/gi, '[Male Rap Hook]')
      .replace(/\[Rap\s*Interlude\]/gi, '[Male Rap Interlude]')
      .replace(/\[Rap\s*Ad-lib\]/gi, '[Male Rap Ad-lib]')
      .replace(/\((?:rap\s+ad-lib|ad-lib\s+rap):/gi, '(male rap ad-lib:')
      .replace(/\[Outro\s*-\s*(?:Main\s*Vocal|Lead\s*Vocals?)\s*&\s*Rap(?:\s*Vocal)?[^\]]*\]/gi, `[Outro - ${mainLeadTag} & Male Rap Outro]`)
      .replace(/\[Chorus\s*-\s*(?:Main\s*Vocal|Lead\s*Vocals?)\s*&\s*Rap(?:\s*Vocal)?[^\]]*\]/gi, `[Chorus - ${mainLeadTag} & Male Rap Harmonies]`)
      .replace(/\[(Verse\s*1)\s*-\s*(?:Main\s*Vocal|Lead\s*Vocal)\]/gi, `[$1 - ${mainLeadTag}]`);

    const maleRapDesc = "distinct Male Rap Vocalist, punchy male rap delivery, rhythmic cadence, clear contrast between melodic singing and male rhythmic rap performance";

    if (sanitizedMusicPrompt && !/male\s*rap/i.test(sanitizedMusicPrompt)) {
      sanitizedMusicPrompt += ` | Vocals: Features ${mainLeadTag} alongside a ${maleRapDesc}.`;
    }
    if (sanitizedOptimizedPrompt && !/male\s*rap/i.test(sanitizedOptimizedPrompt)) {
      sanitizedOptimizedPrompt += ` The track features a dynamic interplay between ${mainLeadTag} and a distinct Male Rap Vocalist delivering punchy rhythmic cadences and bilingual flow.`;
    }
    if (sanitizedSummary && !/male\s*rap/i.test(sanitizedSummary)) {
      sanitizedSummary += ` | Vocals: ${mainLeadTag} + Male Rap Vocalist.`;
    }
  }

  // 3. Process RAP DUET (Male + Female)
  else if (rapVocalType === RapVocalType.DUET) {
    sanitizedLyrics = sanitizedLyrics
      .replace(/\[(Verse\s*\d*)\s*-\s*Rap(?:\s*Vocal)?\s*Flow\]/gi, '[$1 - Rap Duet (Male & Female Rap Flow)]')
      .replace(/\[Rap(?:\s*Vocal)?\s*Flow\]/gi, '[Rap Duet - Male & Female Rap Flow]')
      .replace(/\[(?:Rap\s*Bridge|Bridge\s*-\s*Rap(?:\s*Vocal)?[^\]]*)\]/gi, '[Rap Duet Bridge (Male & Female)]')
      .replace(/\[(?:Rap\s*Outro|Outro\s*-\s*Rap(?:\s*Vocal)?\s*Outro)\]/gi, `[Outro - ${mainLeadTag} & Rap Duet Outro]`);
  }

  // 4. Process ALTERNATING RAP (Male & Female Call & Response)
  else if (rapVocalType === RapVocalType.ALTERNATING) {
    sanitizedLyrics = sanitizedLyrics
      .replace(/\[(Verse\s*\d*)\s*-\s*Rap(?:\s*Vocal)?\s*Flow\]/gi, '[$1 - Alternating Rap (Male & Female Flow)]')
      .replace(/\[Rap(?:\s*Vocal)?\s*Flow\]/gi, '[Alternating Rap Flow (Male & Female)]')
      .replace(/\[(?:Rap\s*Bridge|Bridge\s*-\s*Rap(?:\s*Vocal)?[^\]]*)\]/gi, '[Alternating Rap Bridge (Male & Female)]');
  }

  return {
    modifiedLyrics: sanitizedLyrics,
    musicPrompt: sanitizedMusicPrompt,
    optimizedPrompt: sanitizedOptimizedPrompt,
    musicPromptSummary: sanitizedSummary,
  };
}

export const generateLyricsAndPrompt = async (
  originalLyrics: string,
  style: StyleOption,
  language: LanguageOption,
  isImageryOn: boolean,
  isRhymeCheckOn: boolean,
  rhymeScheme: RhymeOption,
  isInstrumentalOn: boolean,
  instruments: string[],
  customStyle?: string,
  audioData?: { data: string; mimeType: string },
  isPureInstrumentalOn: boolean = false,
  isAlapStyleOn: boolean = false,
  isCleanStudioMode: boolean = false,
  isSparseLyricsOn: boolean = false,
  isInterludeOn: boolean = false,
  isSmoothVocalOn: boolean = true,
  isModularPresetOn: boolean = false,
  modularPresets: ModularPresets = { style: [], tempo: '', mainMood: '', supportMood: '', groove: '', atmosphere: '', texture: '' },
  songStructure: string = "",
  isMaleVocalTypeOn: boolean = false,
  maleVocalType: MaleVocalType = MaleVocalType.BARITONE,
  isFemaleVocalTypeOn: boolean = false,
  femaleVocalType: FemaleVocalType = FemaleVocalType.MEZZO_SOPRANO,
  isVocalFormationOn: boolean = false,
  vocalFormation: VocalFormation = VocalFormation.SOLO_MALE,
  isAtmosphericVocalsOn: boolean = false,
  isAmbientCinematicOn: boolean = false,
  isKeepOriginalLyricsOn: boolean = false,
  genreRemixes: string[] = [],
  isMultilingualOn: boolean = false,
  primaryLanguage: LanguageOption = LanguageOption.INDONESIA,
  secondaryLanguages: LanguageOption[] = [],
  isFixedTempoOn: boolean = true,
  multilingualType: MultilingualType = MultilingualType.NORMAL,
  isEmotionalRapOn: boolean = false,
  emotionalRapVariant: EmotionalRapVariant = EmotionalRapVariant.MID_FAST,
  vocalGender?: VocalGender,
  isHarmoniesOn: boolean = false,
  isAdLibsOn: boolean = false,
  isBackingVocalsOn: boolean = false,
  negativePrompt: string = "",
  customMaleVocalType: string = "",
  customFemaleVocalType: string = "",
  isHumanTouchOn: boolean = true,
  isVerseFlowOptimizerOn: boolean = false,
  customVocalGender: string = "",
  isRepetitiveChantOn: boolean = false,
  customDuetDistribution: string = "",
  languageMixingPattern: LanguageMixingPattern = LanguageMixingPattern.AI_DYNAMIC,
  languageRatio: LanguageRatio = LanguageRatio.AI_BALANCED,
  customLanguageRatio: string = "",
  languageTransitionStyle: LanguageTransitionStyle = LanguageTransitionStyle.AI_AUTOMATIC,
  multilingualPronunciation: MultilingualPronunciation = MultilingualPronunciation.AI_AUTOMATIC,
  lyricalLanguageCharacter: LyricalLanguageCharacter = LyricalLanguageCharacter.AI_AUTOMATIC,
  languageSectionMapping: LanguageSectionMapping = {},
  rapVocalType: RapVocalType = RapVocalType.AI_DYNAMIC,
  customRapVocal: string = "",
  isMultilingualAdvancedOn: boolean = false
): Promise<GenerationResponse> => {
  
  const styleLabel = (style === StyleOption.CUSTOM && customStyle && customStyle.trim()) 
    ? customStyle 
    : STYLE_LABELS[style];
  
  const languageLabel = language === LanguageOption.AUTO 
    ? "Otomatis" 
    : LANGUAGE_LABELS[language];

  // Resolve Main Vocal Identity (Preserve 100% existing configuration as SOURCE OF TRUTH)
  const mainVocalParts: string[] = [];
  let mainGender = "dynamic"; // 'male' | 'female' | 'duet' | 'custom' | 'dynamic'
  if (isVocalFormationOn) {
    mainVocalParts.push(`Formation: ${VOCAL_FORMATION_LABELS[vocalFormation]}`);
    if (vocalFormation === VocalFormation.SOLO_MALE) mainGender = "male";
    else if (vocalFormation === VocalFormation.SOLO_FEMALE) mainGender = "female";
    else if (vocalFormation === VocalFormation.DUET_MIXED || vocalFormation === VocalFormation.DUET_MALE || vocalFormation === VocalFormation.DUET_FEMALE) mainGender = "duet";
  }
  if (isMaleVocalTypeOn) {
    mainVocalParts.push(`Male Voice: ${maleVocalType === MaleVocalType.CUSTOM ? (customMaleVocalType || 'Custom Male Vocal') : MALE_VOCAL_LABELS[maleVocalType]}`);
    if (mainGender === "dynamic") mainGender = "male";
  }
  if (isFemaleVocalTypeOn) {
    mainVocalParts.push(`Female Voice: ${femaleVocalType === FemaleVocalType.CUSTOM ? (customFemaleVocalType || 'Custom Female Vocal') : FEMALE_VOCAL_LABELS[femaleVocalType]}`);
    if (mainGender === "dynamic") mainGender = "female";
  }
  if (vocalGender === VocalGender.CUSTOM && customVocalGender) {
    mainVocalParts.push(`Custom Character: ${customVocalGender}`);
    if (mainGender === "dynamic") mainGender = "custom";
  } else if (vocalGender && mainVocalParts.length === 0) {
    mainVocalParts.push(`Gender: ${VOCAL_GENDER_LABELS[vocalGender]}`);
    if (vocalGender === VocalGender.MALE && mainGender === "dynamic") mainGender = "male";
    else if (vocalGender === VocalGender.FEMALE && mainGender === "dynamic") mainGender = "female";
  }
  const mainVocalSummary = mainVocalParts.length > 0 ? mainVocalParts.join(' | ') : 'Lead Vocalist (AI Dynamic to match music style)';

  const mainLeadTag = mainGender === "male"
    ? "Male Lead Vocals"
    : mainGender === "female"
      ? "Female Lead Vocals"
      : mainGender === "duet"
        ? "Duet Lead Vocals"
        : "Lead Vocals";

  // Resolve Rap Vocal Identity (Independent Rap Vocal in Multilingual Mode)
  let rapVocalSummary = "";
  let rapGenderTag = "";
  let rapVocalMandateBlock = "";
  let rapTagExamples = "";

  if (isMultilingualOn) {
    if (rapVocalType === RapVocalType.FEMALE) {
      rapGenderTag = "Female Rap";
      rapVocalSummary = `Female Rap Vocalist - Rhythmic rap delivery with feminine vocal color and fast cadence.`;
      rapVocalMandateBlock = `
    ========================================================================
    CRITICAL MANDATE — RAP VOCAL IDENTITY LOCK: FEMALE RAPPER (FEMALE RAP VOCAL)
    ========================================================================
    - RAP VOCAL IDENTITY: FEMALE RAPPER (FEMALE RAP VOCAL).
    - NEVER use generic tags like '[Rap Vocal Flow]', '[Rap Vocal]', '[Rap Verse]', '[Rap Bridge]', or '[Rap Outro]'.
    - You MUST explicitly stamp the female rapper gender on every rap stanza and rap ad-lib:
      * [Verse 2 - Female Rap Flow] or [Female Rap Verse 2]
      * [Bridge - Female Rap Delivery] or [Female Rap Bridge]
      * [Female Rap Breakdown] or [Female Rap Cadence]
      * (female rap ad-lib: ...)
      * Collaborative sections: [Chorus - ${mainLeadTag} & Female Rap Harmonies] / [Outro - ${mainLeadTag} & Female Rap Outro]
    - In 'musicPrompt', 'optimizedPrompt', and 'musicPromptSummary':
      * You MUST explicitly describe the featured artist as a 'distinct female rap vocalist' with 'expressive female rap delivery and rhythmic flow'.
      * Highlight the contrast between the ${mainLeadTag} and the female rhythmic rap performance.
      * Prohibited terms without gender qualifier: 'rap vocal', 'rap flow', 'mixed vocals'.
    ========================================================================`;
      rapTagExamples = `[Verse 1 - ${mainLeadTag}], [Verse 2 - Female Rap Flow], [Pre-Chorus - ${mainLeadTag}], [Chorus - ${mainLeadTag} with Full Harmonies], [Bridge - Female Rap Delivery], [Outro - ${mainLeadTag} & Female Rap Outro]`;
    } else if (rapVocalType === RapVocalType.MALE) {
      rapGenderTag = "Male Rap";
      rapVocalSummary = `Male Rap Vocalist - Rhythmic rap delivery with masculine vocal color and punchy cadence.`;
      rapVocalMandateBlock = `
    ========================================================================
    CRITICAL MANDATE — RAP VOCAL IDENTITY LOCK: MALE RAPPER (MALE RAP VOCAL)
    ========================================================================
    - RAP VOCAL IDENTITY: MALE RAPPER (MALE RAP VOCAL).
    - NEVER use generic tags like '[Rap Vocal Flow]', '[Rap Vocal]', '[Rap Verse]', '[Rap Bridge]', or '[Rap Outro]'.
    - You MUST explicitly stamp the male rapper gender on every rap stanza and rap ad-lib:
      * [Verse 2 - Male Rap Flow] or [Male Rap Verse 2]
      * [Bridge - Male Rap Delivery] or [Male Rap Bridge]
      * [Male Rap Breakdown] or [Male Rap Cadence]
      * (male rap ad-lib: ...)
      * Collaborative sections: [Chorus - ${mainLeadTag} & Male Rap Harmonies] / [Outro - ${mainLeadTag} & Male Rap Outro]
    - In 'musicPrompt', 'optimizedPrompt', and 'musicPromptSummary':
      * You MUST explicitly describe the featured artist as a 'distinct male rap vocalist' with 'punchy male rap delivery and rhythmic flow'.
      * Highlight the contrast between the ${mainLeadTag} and the male rhythmic rap performance.
      * Prohibited terms without gender qualifier: 'rap vocal', 'rap flow', 'mixed vocals'.
    ========================================================================`;
      rapTagExamples = `[Verse 1 - ${mainLeadTag}], [Verse 2 - Male Rap Flow], [Pre-Chorus - ${mainLeadTag}], [Chorus - ${mainLeadTag} with Full Harmonies], [Bridge - Male Rap Delivery], [Outro - ${mainLeadTag} & Male Rap Outro]`;
    } else if (rapVocalType === RapVocalType.DUET) {
      rapGenderTag = "Male & Female Rap Duet";
      rapVocalSummary = `Rap Duet - Synchronized male and female co-rappers delivering dynamic hip-hop flows.`;
      rapVocalMandateBlock = `
    ========================================================================
    CRITICAL MANDATE — RAP VOCAL IDENTITY LOCK: RAP DUET (MALE + FEMALE)
    ========================================================================
    - RAP VOCAL IDENTITY: RAP DUET (MALE & FEMALE CO-RAPPERS).
    - Explicitly stamp sections with: [Verse 2 - Rap Duet (Male & Female Rap Flow)], [Bridge - Male & Female Rap Delivery], etc.
    - In 'musicPrompt', describe both male and female co-rappers collaborating alongside ${mainLeadTag}.
    ========================================================================`;
      rapTagExamples = `[Verse 1 - ${mainLeadTag}], [Verse 2 - Rap Duet (Male & Female Rap Flow)], [Chorus - ${mainLeadTag}], [Bridge - Male & Female Rap Delivery], [Outro - ${mainLeadTag} & Rap Duet Outro]`;
    } else if (rapVocalType === RapVocalType.ALTERNATING) {
      rapGenderTag = "Alternating Male / Female Rap";
      rapVocalSummary = `Alternating Rap - Back-and-forth call & response between male and female rappers.`;
      rapVocalMandateBlock = `
    ========================================================================
    CRITICAL MANDATE — RAP VOCAL IDENTITY LOCK: ALTERNATING MALE / FEMALE RAP
    ========================================================================
    - RAP VOCAL IDENTITY: ALTERNATING RAP (MALE RAPPER & FEMALE RAPPER CALL & RESPONSE).
    - Explicitly stamp sections with: [Verse 2 - Alternating Rap (Male & Female Flow)], [Male Rap Lines], [Female Rap Lines].
    - In 'musicPrompt', describe trading bars between male and female rappers alongside ${mainLeadTag}.
    ========================================================================`;
      rapTagExamples = `[Verse 1 - ${mainLeadTag}], [Verse 2 - Alternating Rap Flow], [Chorus - ${mainLeadTag}], [Bridge - Alternating Rap Delivery], [Outro - ${mainLeadTag} & Alternating Rap Outro]`;
    } else if (rapVocalType === RapVocalType.CUSTOM && customRapVocal && customRapVocal.trim()) {
      rapGenderTag = `Custom Rap (${customRapVocal.trim()})`;
      rapVocalSummary = `Custom Rapper (${customRapVocal.trim()})`;
      rapVocalMandateBlock = `
    ========================================================================
    CRITICAL MANDATE — RAP VOCAL IDENTITY: CUSTOM (${customRapVocal.trim()})
    ========================================================================
    - RAP VOCAL CHARACTER: ${customRapVocal.trim()}.
    - Explicitly stamp sections with [Rap Flow - ${customRapVocal.trim()}].
    - In 'musicPrompt', detail this custom rap character alongside ${mainLeadTag}.
    ========================================================================`;
      rapTagExamples = `[Verse 1 - ${mainLeadTag}], [Verse 2 - Rap Flow (${customRapVocal.trim()})], [Chorus - ${mainLeadTag}]`;
    } else {
      rapGenderTag = "AI Dynamic Rapper";
      rapVocalSummary = `${RAP_VOCAL_LABELS[rapVocalType]} (${RAP_VOCAL_DESCRIPTIONS[rapVocalType]})`;
      rapVocalMandateBlock = `
    ========================================================================
    RAP VOCAL IDENTITY: AI DYNAMIC SELECTION
    ========================================================================
    - Dynamically select the rapper gender that best contrasts the ${mainLeadTag}.
    - Stamp sections explicitly with [Female Rap Flow] or [Male Rap Flow] based on your selection, NEVER generic [Rap Vocal].
    ========================================================================`;
      rapTagExamples = `[Verse 1 - ${mainLeadTag}], [Verse 2 - Featured Rap Flow], [Chorus - ${mainLeadTag}]`;
    }
  }

  // Central Creative Context Engine (V1.2) - Intelligent Musical Harmony
  const musicalConfig: FullAppMusicalConfig = {
    style,
    customStyle,
    genreRemixes,
    instruments,
    isInstrumentalOn,
    isPureInstrumentalOn,
    isFixedTempoOn,
    isCleanStudioMode,
    isAmbientCinematicOn,
    isSparseLyricsOn,
    isHumanTouchOn,
    isVerseFlowOptimizerOn,
    isRepetitiveChantOn,
    isInterludeOn,
    isSmoothVocalOn,
    isHarmoniesOn,
    isAdLibsOn,
    isBackingVocalsOn,
    isAtmosphericVocalsOn,
    isModularPresetOn,
    modularPresets,
    isVocalFormationOn,
    vocalFormation,
    isMaleVocalTypeOn,
    maleVocalType,
    customMaleVocalType,
    isFemaleVocalTypeOn,
    femaleVocalType,
    customFemaleVocalType,
    isMultilingualOn,
    isMultilingualAdvancedOn,
    primaryLanguage,
    secondaryLanguages,
    rapVocalType,
    customRapVocal,
    songStructure,
  };

  const harmonyAnalysis = analyzeMusicalHarmony(musicalConfig);
  const centralCreativeDirective = buildCentralCreativeDirective(harmonyAnalysis);
    
  let userPrompt = `
    Act as an elite world-class music producer, lyricist, and director. Create a high-fidelity music generation prompt and refined lyrics based on the following complete configuration:

    ${centralCreativeDirective}

    SONG BASELINE:
    - Primary Style/Genre: ${styleLabel}
    - Language Configuration: ${isMultilingualOn ? 'MULTILINGUAL BLENDING ACTIVE' : languageLabel}
    - Song Structure: ${songStructure || "Standard Song Structure (Intro, Verse 1, Pre-Chorus, Chorus, Verse 2, Pre-Chorus, Chorus, Bridge, Chorus, Outro)"}
    - Negative Constraints: ${negativePrompt || "None"}

    ${genreRemixes.length > 0 ? `
    1. GENRE REMIX & STYLE HYBRIDIZATION ACTIVE:
    - Target Remix Genres: ${genreRemixes.join(', ')}
    - Adapt the lyric vocabulary, syllable cadences, rhythm, and emotional tone to authentically match these genres.
    - Maintain the song's fundamental story, emotional heart, and core message, while completely infusing the genre's distinct vibe and performance flair into the composition.
    ` : ''}

    ${isRhymeCheckOn ? `
    2. RHYME SCHEME & METRIC ARCHITECTURE (STRICT):
    - Selected Rhyme Scheme: ${RHYME_LABELS[rhymeScheme]} (${rhymeScheme})
    ${rhymeScheme === RhymeOption.AABB ? '- AABB Couplet Rule: Line 1 rhymes with Line 2 (AA); Line 3 rhymes with Line 4 (BB) in each 4-line stanza.' : ''}
    ${rhymeScheme === RhymeOption.ABAB ? '- ABAB Alternate Rule: Line 1 rhymes with Line 3 (A-A); Line 2 rhymes with Line 4 (B-B).' : ''}
    ${rhymeScheme === RhymeOption.AAAA ? '- AAAA Monorhyme Rule: All 4 lines in each stanza must end with matching terminal vowel/consonant rhymes.' : ''}
    ${rhymeScheme === RhymeOption.ABBA ? '- ABBA Enclosed Rule: Line 1 rhymes with Line 4 (A-A); Lines 2 and 3 form an internal rhyming pair (B-B).' : ''}
    ${rhymeScheme === RhymeOption.FREE ? '- Free Verse Rule: Do not force mechanical end-rhymes; rely on natural organic speech meter, cadence, and internal assonance.' : ''}
    - Faithfully craft the end of each lyric line according to this specific rhyming scheme.
    ` : ''}

    ${isSparseLyricsOn ? `
    3. SPARSE / MINIMALIST LYRICS MODE ACTIVE:
    - Drastically reduce lyrical density; prioritize brief, punchy, evocative 2-5 word phrases.
    - Cut unnecessary filler sentences and overly descriptive adjectives.
    - Introduce deliberate rhythmic space and breathing room for musical instruments to lead between lyric lines.
    - Mark musical pauses with tags like [Instrumental Pause] or [Musical Space].
    ` : ''}

    ${isImageryOn ? `
    4. RICH SENSORY IMAGERY ACTIVE:
    - Paint vivid cinematic scenes by appealing to multiple physical senses: sight (light, shadows, colors), sound (ambient reverberations, quiet rustles), touch (temperature, texture), and movement.
    - Anchor abstract feelings in physical objects, evocative locations, and sensory contrasts.
    ` : ''}

    ${isHumanTouchOn ? `
    5. HUMAN TOUCH MODE ACTIVE:
    - Write with vulnerable, authentic, grounded human emotion; eliminate artificial-sounding poetic grandiosity.
    - Avoid generic clichés (e.g. avoid predictable metaphors of rain for sadness or sunset for longing unless reinvented with specific physical details).
    - Ground emotions in intimate physical realities, everyday actions, mundane objects, and genuine conversational intimacy.
    ` : ''}

    ${isVerseFlowOptimizerOn ? `
    6. VERSE FLOW OPTIMIZER ACTIVE:
    - Balance syllable counts across corresponding bars to achieve flawless, effortless singability.
    - Eliminate awkward consonant clusters and awkward breath-stops.
    - Ensure dynamic pacing progression: Verse (measured storytelling) -> Pre-Chorus (accelerating harmonic tension) -> Chorus (expansive singable resolution) -> Bridge (emotional rhythmic departure).
    ` : ''}

    ${isRepetitiveChantOn ? `
    7. REPETITIVE CHANT & EARWORM HOOK MODE ACTIVE:
    - Engineer an irresistible, instantly memorable vocal chant or hook loop in the [Chorus] or [Post-Chorus].
    - Use rhythmic, hypnotic repetition of a short 2-4 word power phrase (e.g., [Chant], [Hook Loop]).
    - Balance repetition with storyline progression so the song builds momentum without becoming monotonous.
    ` : ''}

    ${isFixedTempoOn ? `
    8. TEMPO REGULATION (STRICT LOCKED BPM):
    - The tempo is locked and metronomically steady from start to finish.
    - Absolutely NO tempo shifts, sudden BPM changes, accelerando, ritardando, or loose rubato.
    - Maintain a solid, unyielding groove throughout all verses, choruses, and interludes.
    ` : `
    8. TEMPO REGULATION (DYNAMIC/FLEXIBLE):
    - Organic tempo flow is permitted, allowing expressive dynamic pacing or sectional tempo transitions.
    `}

    ${isCleanStudioMode ? `
    9. ACOUSTIC CHARACTER: CLEAN STUDIO (DRY / INTIMATE):
    - Close-mic acoustic isolation with minimal to zero ambient room reverb.
    - Intimate, direct, upfront vocal presence; crisp transients, zero muddy room wash.
    - Controlled dynamic range, ultra-clean articulation, and transparent studio mixing.
    ` : ''}

    ${isAmbientCinematicOn ? `
    9. ACOUSTIC CHARACTER: AMBIENT / CINEMATIC SOUNDSCAPE:
    - Expansive spatial depth with wide stereo imaging and long blooming reverb tails.
    - Lush atmospheric textures, swelling synthesizer or orchestral pads, and delicate textural details.
    - Cinematic dynamic builds with sweeping risers, low-end rumbles, and emotional widescreen crescendo.
    ` : ''}

    ${isInterludeOn ? `
    10. INSTRUMENTAL INTERLUDES & BREAKS ACTIVE:
    - Explicitly incorporate dedicated instrumental breaks within the song structure.
    - Mark sections clearly with tags like [Instrumental Interlude], [Guitar Solo Break], or [Instrumental Bridge].
    - Give featured instruments dedicated space to solo and develop thematic melodies without vocal competition.
    ` : ''}

    ${isInstrumentalOn ? `
    11. ENRICHED INSTRUMENTAL ARRANGEMENT ACTIVE:
    - Featured Instrument Ensemble: ${instruments.length > 0 ? instruments.join(', ') : 'Rich multi-instrumental ensemble'}
    - Create dynamic multi-layered instrumentation: lead melodic motifs, responsive counter-melodies, supportive harmonic chords/pads, and an articulated rhythm section.
    - Ensure dynamic transitions, instrumental fills, and melodic interplay that enriches the track while leaving pristine headroom for the main vocal.
    ` : (instruments.length > 0 ? `Featured Instruments: ${instruments.join(', ')}` : '')}

    ${isModularPresetOn ? `
    12. MODULAR MULTIDIMENSIONAL PRODUCTION PRESETS:
    - Primary Genre/Style Fusion: ${modularPresets.style.length > 0 ? modularPresets.style.join(' + ') : 'Modern Dynamic Style'}
    ${modularPresets.tempo ? `- Target Tempo / Pacing: ${modularPresets.tempo}` : ''}
    ${modularPresets.mainMood ? `- Core Emotional Mood: ${modularPresets.mainMood}` : ''}
    ${modularPresets.supportMood ? `- Supporting Emotional Undertone: ${modularPresets.supportMood}` : ''}
    ${modularPresets.groove ? `- Rhythm & Groove Meter: ${modularPresets.groove}` : ''}
    ${modularPresets.atmosphere ? `- Ambient Atmosphere: ${modularPresets.atmosphere}` : ''}
    ${modularPresets.texture ? `- Production Texture: ${modularPresets.texture}` : ''}
    - FUSION HARMONIZATION DIRECTIVE: Synthesize all of the above modular parameters into a single, cohesive, world-class production identity. Combine the genres, groove, and mood seamlessly without sonic contradiction.
    ` : ''}

    ${!isPureInstrumentalOn ? `
    VOCAL IDENTITY & CHARACTERISTICS (SOURCE OF TRUTH):
    - Main Vocal Core Identity: ${mainVocalSummary}
    - Vocal Delivery Purity: ${isSmoothVocalOn ? 'Silky smooth, stable pitch center, gentle controlled vibrato, seamless legato transitions.' : 'Raw, gritty, expressive dynamic edge with passionate unpolished bite.'}

    ${isVocalFormationOn ? `
    VOCAL FORMATION & SINGER ROLES:
    - Formation: ${VOCAL_FORMATION_LABELS[vocalFormation]}
    ${vocalFormation === VocalFormation.SOLO_MALE ? '- Single lead male vocalist performing all main vocal parts.' : ''}
    ${vocalFormation === VocalFormation.SOLO_FEMALE ? '- Single lead female vocalist performing all main vocal parts.' : ''}
    ${(vocalFormation === VocalFormation.DUET_MALE_FEMALE || vocalFormation === VocalFormation.DUET_MALE_MALE || vocalFormation === VocalFormation.DUET_FEMALE_FEMALE) ? `
    DUET ARRANGEMENT ARCHITECTURE:
    - Establish two distinctive vocal personas: Singer A and Singer B with complementary vocal colors and contrasting ranges.
    ${customDuetDistribution && customDuetDistribution.trim() ? `
    - USER CUSTOM VOCAL ALLOCATION (PROTECTED):
      ${customDuetDistribution}
      (Strictly respect the user's manual vocal distribution across sections).
    ` : `
    - AUTOMATIC BALANCED DUET ALLOCATION:
      * [Verse 1 - Singer A]
      * [Verse 2 - Singer B]
      * [Pre-Chorus - Call & Response: Singer A & Singer B]
      * [Chorus - Duet Harmony: Both Singers Together]
      * [Bridge - Alternating Emotional Dialogue: Singer A & Singer B]
      * [Outro - Harmonized Duet with Vocal Ad-libs]
    `}
    - Label each section in 'modifiedLyrics' with singer tags (e.g. [Verse 1 - Singer A], [Chorus - Duet]).
    - In 'musicPrompt', detail the vocal contrast, panning, and interaction between Singer A and Singer B.
    ` : ''}
    ` : ''}

    ${isMaleVocalTypeOn ? `
    MALE VOCAL SPECIFICATIONS:
    - Classification: ${maleVocalType === MaleVocalType.CUSTOM ? `Custom (${customMaleVocalType})` : MALE_VOCAL_LABELS[maleVocalType]}
    ${maleVocalType === MaleVocalType.BASS ? '- Deep, commanding, resonant chest-voice register (E2-E4) with warm low-frequency power.' : ''}
    ${maleVocalType === MaleVocalType.BARITONE ? '- Rich, versatile, grounded mid-register (A2-A4) with warm harmonic fullness.' : ''}
    ${maleVocalType === MaleVocalType.TENOR ? '- Agile, bright, powerful upper register (C3-C5) with soaring emotional ring.' : ''}
    ${maleVocalType === MaleVocalType.COUNTERTENOR ? '- Rare, ethereal, angelic head-voice/falsetto register (E3-E5) with crystalline clarity.' : ''}
    ${maleVocalType === MaleVocalType.CUSTOM ? `- Custom Character Direction: ${customMaleVocalType}` : ''}
    ` : ''}

    ${isFemaleVocalTypeOn ? `
    FEMALE VOCAL SPECIFICATIONS:
    - Classification: ${femaleVocalType === FemaleVocalType.CUSTOM ? `Custom (${customFemaleVocalType})` : FEMALE_VOCAL_LABELS[femaleVocalType]}
    ${femaleVocalType === FemaleVocalType.ALTO ? '- Deep, rich, smoky chest resonance (F3-F5) with intimate emotional weight.' : ''}
    ${femaleVocalType === FemaleVocalType.MEZZO_SOPRANO ? '- Full-bodied, versatile mid-range (A3-A5) with warm emotional punch and agility.' : ''}
    ${femaleVocalType === FemaleVocalType.SOPRANO ? '- Soaring, crystalline, bright high register (C4-C6) with effortless melodic beauty.' : ''}
    ${femaleVocalType === FemaleVocalType.CUSTOM ? `- Custom Character Direction: ${customFemaleVocalType}` : ''}
    ` : ''}

    VOCAL LAYERING & EXPANSION:
    ${isHarmoniesOn ? '- HARMONIES ACTIVE: Arrange lush 3-part vocal harmonies and third/fifth interval stacks across [Chorus] and climax sections. Label harmony cues in lyrics.' : ''}
    ${isAdLibsOn ? '- AD-LIBS & FLOURISHES ACTIVE: Integrate expressive vocal runs, soulful inflections, and rhythmic vocal flourishes in parentheses like "(ad-lib: ooh-yeah)", especially in Verse-Chorus transitions and Outro.' : ''}
    ${isBackingVocalsOn ? '- BACKING VOCALS ACTIVE: Layer supportive background vocals, choral pads, and call-and-response echoes in parentheses "(backing: echo phrase)" reinforcing key thematic lines.' : ''}

    ${isAtmosphericVocalsOn ? `
    ATMOSPHERIC VOCALS TEXTURE MODE:
    - The vocals function exclusively as atmospheric texture and ambient instrumentation.
    - In 'modifiedLyrics', do NOT write spoken or lyrical sentences. Format all vocal cues strictly as ethereal vocalizations: [Atmospheric Humming], [Ethereal Wordless Vocalise], [Soft Vocal Pad (Aah/Ooh)], [Reverberant Vocal Texture].
    - In 'musicPrompt', direct vocals to be drenched in reverb/delay, treated like an ambient synthesizer pad.
    ` : ''}

    ${isMultilingualOn ? `
    ========================================================================
    SHARED VOCAL INTELLIGENCE: INTEGRATED MAIN VOCAL & RAP VOCAL SYSTEM
    ========================================================================
    This composition integrates two coordinated vocal forces: the Lead Singer (Main Vocal) and the Rapper (Rap Vocal). Both must coexist harmoniously with zero sonic contradiction:

    1. MAIN VOCAL (LEAD SINGER) DEFINITION:
       - Profile & Configuration: ${mainVocalSummary}
       - Performer Tag: ${mainLeadTag}
       - Musical Role: Primary melodic driver. Sings all primary verses, pre-choruses, anthemic choruses, and melodic hooks.
       - Integrity: 100% preserves the user's primary vocal choices and gender.

    2. RAP VOCAL (RAPPER) DEFINITION:
       - Profile & Configuration: ${rapVocalSummary}
       - Performer Tag: ${rapGenderTag}
       - Musical Role: Rhythmic & lyrical powerhouse. Executes rap stanzas (Verse 2 / Rap Bridge / Breakdown / Hype ad-libs), rapid-fire flow, rhythmic punch, and multilingual wordplay.
       - Independent Gender & Timbre: May contrast or match the Main Vocal (e.g. ${mainLeadTag} + ${rapGenderTag}).

    ${rapVocalMandateBlock}

    3. DUAL-VOCAL HARMONIZATION & ZERO-CONTRADICTION DIRECTIVE:
       - 'modifiedLyrics': MUST distinctly label performer tags for each section.
         Format example: ${rapTagExamples}
         DO NOT use generic tags like '[Rap Vocal Flow]', '[Rap Bridge]', or '[Rap Vocal]' without the rapper's explicit gender.
       - 'musicPrompt', 'optimizedPrompt', and 'musicPromptSummary': MUST explicitly describe BOTH the ${mainLeadTag} and the ${rapGenderTag} together.
         Articulate their complementary registers, stereo panning separation, dynamic contrast, and interplay between melodic singing and rhythmic rap.
         ${rapVocalType === RapVocalType.FEMALE && mainGender === 'male' ? 'State explicitly: "Male lead singer with a distinct female rap vocalist, expressive female rap delivery, rhythmic and melodic rap flow, clear contrast between male melodic singing and female rhythmic rap performance, seamless vocal transitions, complementary vocal arrangement."' : ''}
         ${rapVocalType === RapVocalType.MALE && mainGender === 'female' ? 'State explicitly: "Female lead singer with a distinct male rap vocalist, punchy male rap delivery, rhythmic flow, clear contrast between female melodic singing and male rhythmic rap performance, seamless vocal transitions, complementary vocal arrangement."' : ''}
    ========================================================================
    ` : ''}
    ` : `
    PURE INSTRUMENTAL OVERRIDE (HIGHEST PRIORITY):
    - NO VOCALS. The song is 100% instrumental.
    - Completely ignore all vocal types, vocal formations, and lyric storytelling.
    - Set 'modifiedLyrics' strictly to:
      [Instrumental Track - No Vocals]
      [Intro - Main Theme]
      [Section A - Melodic Lead & Rhythm]
      [Section B - Dynamic Build & Counterpoint]
      [Climax - Full Ensemble Crescendo]
      [Outro - Harmonic Fade]
    - In 'musicPrompt' and 'optimizedPrompt', describe a masterfully orchestrated instrumental piece highlighting lead instrumentation, dynamic rhythm, harmonic evolution, and acoustic polish.
    `}

    ${isMultilingualOn ? `
    MULTILINGUAL INSTRUCTIONS (CRITICAL): ENGINE & QUALITY SPECIFICATION:
    - Primary Language: ${LANGUAGE_LABELS[primaryLanguage]}
    - Secondary Language(s): ${secondaryLanguages.map(l => LANGUAGE_LABELS[l]).join(', ') || 'AI Curated Hybrid'}
    - Delivery Type: ${MULTILINGUAL_TYPE_LABELS[multilingualType]}
    - Stylistic Direction:
      ${multilingualType === MultilingualType.MELODIC_RAP ? 'Blending rap and singing, highly emotional and modern with a strong melodic hook. Code-switch smoothly.' : ''}
      ${multilingualType === MultilingualType.EMOTIONAL_RAP ? 'Focus on deep feelings, reflective and soft delivery. Rap with a fragile or heavy-hearted tone.' : ''}
      ${multilingualType === MultilingualType.CONSCIOUS_RAP ? 'Meaningful lyrics, positive/educational message, calm and clear flow. Focus on lyrical clarity.' : ''}
      ${multilingualType === MultilingualType.CHILL_RAP ? 'Relaxed rap style, cool vibe, medium-slow tempo, effortless flow.' : ''}
      ${multilingualType === MultilingualType.POP_RAP ? 'Catchy and rhythmic pop-style rap, TikTok-friendly, bright and energetic delivery.' : ''}
      ${multilingualType === MultilingualType.CLOUD_RAP ? 'Dreamy and atmospheric rap, airy vocals, heavily processed feel (reverb/delay), ethereal vibe.' : ''}
      ${multilingualType === MultilingualType.RAP ? 'Traditional rhythmic rap flow with aggressive language mixing.' : ''}
      ${multilingualType === MultilingualType.NORMAL ? 'Standard singing delivery with natural language transitions.' : ''}

    ${isMultilingualAdvancedOn ? `
    [ADVANCED MULTILINGUAL SPECIFICATIONS ACTIVE]
    A. LANGUAGE MIXING PATTERN:
    - Mode: ${LANGUAGE_MIXING_PATTERN_LABELS[languageMixingPattern]} (${languageMixingPattern})
    - Execution Directive:
      ${languageMixingPattern === LanguageMixingPattern.LINE_SWITCHING ? 'Switch languages seamlessly between consecutive lines within stanzas, creating an intricate cross-lingual dialogue or rhyming structure.' : ''}
      ${languageMixingPattern === LanguageMixingPattern.VERSE_SWITCHING ? 'Keep each verse/stanza completely unified in one designated language before transitioning to another language in the subsequent stanza.' : ''}
      ${languageMixingPattern === LanguageMixingPattern.CODE_SWITCHING ? 'Execute natural conversational code-switching within phrases, mirroring how fluent bilingual speakers communicate authentically.' : ''}
      ${languageMixingPattern === LanguageMixingPattern.DOMINANT_INSERT ? 'Keep the primary language as the strong anchor (75%+), punctuating hooks, ad-libs, and climatic phrases with evocative secondary language terms.' : ''}
      ${languageMixingPattern === LanguageMixingPattern.SECTION_SWITCHING ? 'Map distinct song sections to distinct languages (e.g., Verses in Primary, Chorus in Secondary for universal singability).' : ''}
      ${languageMixingPattern === LanguageMixingPattern.AI_DYNAMIC ? 'Dynamically blend languages based on narrative tension, genre conventions, and musical phrasing. Prioritize emotional resonance.' : ''}

    B. LANGUAGE RATIO & COMPOSITION TARGET:
    - Target Ratio: ${LANGUAGE_RATIO_LABELS[languageRatio]} ${languageRatio === LanguageRatio.CUSTOM && customLanguageRatio ? `(Custom Target: ${customLanguageRatio})` : ''}
    - Rule: Treat this ratio as an overall artistic compositional target across the entire song. NEVER force awkward filler words or mechanical literalism solely to satisfy mathematics; maintain natural poetry.

    C. SONG SECTION LANGUAGE MAPPING:
    ${Object.keys(languageSectionMapping).length > 0 ? `
    - Explicit Section Language Allocations:
      ${Object.entries(languageSectionMapping).filter(([_, lang]) => lang && lang !== 'auto').map(([section, lang]) => `• [${section}]: ${lang}`).join('\n      ')}
    - For sections marked as automatic or unassigned, AI will intelligently assign the most musically suitable language.
    ` : '- AI Dynamic Section Mapping: Assign languages to song sections to maximize emotional arc and climax.'}

    D. MULTILINGUAL RHYME & FLOW ENGINE:
    - Cross-Language Rhyme & Meter: Ensure terminal syllables and internal rhymes resonate musically across language boundaries (e.g. English-Indonesian assonance).
    - Syllable Balance & Cadence: Balance syllable counts per bar so the melodic rhythm and breath points feel effortless when sung or rapped.
    - Natural Phrasing: Under NO circumstances produce stiff, machine-translated syntax ("translationese"). Write as an accomplished native lyricist in both languages.

    E. LANGUAGE TRANSITION STYLE:
    - Style: ${LANGUAGE_TRANSITION_STYLE_LABELS[languageTransitionStyle]}
    - Transition Directive:
      ${languageTransitionStyle === LanguageTransitionStyle.SMOOTH ? 'Ensure language transitions are silky smooth, connecting thought to thought without jarring syntactic jumps.' : ''}
      ${languageTransitionStyle === LanguageTransitionStyle.RHYTHMIC ? 'Time language transitions strictly on musical downbeats or metric syncopations for punchy rhythmic impact.' : ''}
      ${languageTransitionStyle === LanguageTransitionStyle.EMOTIONAL ? 'Trigger language transitions at peak emotional realizations, confessions, or chorus hooks.' : ''}
      ${languageTransitionStyle === LanguageTransitionStyle.ALTERNATING ? 'Alternate languages in a predictable, satisfying call-and-response rhythm.' : ''}
      ${languageTransitionStyle === LanguageTransitionStyle.CREATIVE ? 'Use bold, artistic transitions that elevate the song\'s modern stylistic identity.' : ''}
      ${languageTransitionStyle === LanguageTransitionStyle.AI_AUTOMATIC ? 'Select the optimal transition style tailored to the tempo and mood of the song.' : ''}

    F. PRONUNCIATION & PHONETIC CONTROL:
    - Pronunciation Profile: ${MULTILINGUAL_PRONUNCIATION_LABELS[multilingualPronunciation]}
    - Singability Mandate: Select words whose phonemes and open vowel sounds sit naturally in vocal singing registers. Preserve authentic native spellings.

    G. LYRICAL LANGUAGE CHARACTER:
    - Lyrical Character: ${LYRICAL_LANGUAGE_CHARACTER_LABELS[lyricalLanguageCharacter]}
    - Tone Mandate: Embody the cultural idioms, metaphorical nuances, and authentic vernacular of each chosen language.

    H. MULTILINGUAL QUALITY ANALYZER (PRE-OUTPUT MANDATORY VERIFICATION):
    - Before outputting, you MUST rigorously review the lyrics against these 10 criteria:
      1. Language Accuracy & Natural Collocations.
      2. Authentic Grammar & Word Choice.
      3. Zero Translation Artifacts (No robotic word-for-word translations).
      4. Cross-Lingual Rhyme & Harmonic Continuity.
      5. Breath & Syllable Flow Compatibility.
      6. Vocal Singability & Phonetic Openness.
      7. Adherence to Language Target Composition.
      8. Cultural Appropriateness & Nuance.
      9. Semantic Coherence & Narrative Progression across languages.
      10. Emotional Delivery & Authenticity.
    ` : `
    [STANDARD MULTILINGUAL ACTIVE — PENGATURAN LANJUTAN OFF]
    - Natural lyrical harmony between ${LANGUAGE_LABELS[primaryLanguage]} and selected secondary languages (${secondaryLanguages.map(l => LANGUAGE_LABELS[l]).join(', ') || 'AI Curated Hybrid'}).
    `}
    ` : ''}

    ${isEmotionalRapOn ? `
    EMOTIONAL RAP SECTION (VERSE 2):
    - Variant: ${EMOTIONAL_RAP_LABELS[emotionalRapVariant]}
    - Details: ${EMOTIONAL_RAP_DESCRIPTIONS[emotionalRapVariant]}
    - Instructions: Ensure Verse 2 is structured as a rhythmic, spoken-word or emotional rap segment synchronized to approximately 72 BPM feel.
    ` : ''}

    ${isKeepOriginalLyricsOn ? `
    VERBATIM ORIGINAL LYRICS LOCK (STRICT MANDATE):
    - CRITICAL: Lock and reproduce the input lyrics word-for-word in 'modifiedLyrics'.
    - ZERO TOLERANCE for paraphrasing, rewriting, word replacement, adding new lines, or omitting existing lines.
    - You may only insert structural section tags (e.g. [Verse 1], [Chorus]) if they are missing from the input.
    - Focus your creative AI power entirely on the musical production prompts ('musicPrompt', 'optimizedPrompt', 'musicPromptSummary').
    ` : `
    LYRICS ADAPTATION:
    - Creatively refine, polish, and adapt the lyrics to achieve world-class musicality and singability for the chosen style.
    `}

    REQUIRED OUTPUT FIELDS:
    1. 'songTitle': Create a fresh, UNIQUE, and emotionally high-value title. Identify the primary keyword or phrase from the [Chorus] or [Chant] that is repeated most frequently. IMPORTANT: Always generate a NEW title that avoids repeating the original title provided in the input lyrics. Look for a powerful earworm phrase like 'I See You' or a thematic core from the hook. DO NOT use the existing title if one is present in the source text.
    2. 'modifiedLyrics': Polished lyrics with [Verse], [Chorus] tags${(isMultilingualOn && !isPureInstrumentalOn) ? ` and distinct gendered performer tags clearly distinguishing Main Vocal and Rap Vocal sections (e.g. ${rapTagExamples})` : ''}.
    3. 'musicPrompt': A professional multi-section narrative using technical studio analysis (Genre, Tempo, Key, Sound, Vocals, Arrangement, Mixing)${(isMultilingualOn && !isPureInstrumentalOn) ? `. MUST explicitly detail both ${mainLeadTag} and ${rapGenderTag} identities with their explicit genders and complementary sonic synergy` : ''}.
    4. 'optimizedPrompt' (MANDATORY): Create a cinematic, highly descriptive paragraph that seamlessly blends all elements (genre, tempo, key, mood, instruments, and vocal performance${(isMultilingualOn && !isPureInstrumentalOn) ? ` explicitly mentioning both ${mainLeadTag} and ${rapGenderTag}` : ''}).
    5. 'musicPromptSummary': A condensed technical version under 1000 characters${(isMultilingualOn && !isPureInstrumentalOn) ? ` explicitly synthesizing both ${mainLeadTag} and ${rapGenderTag} identities` : ''}.
  `;

  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: [{ text: userPrompt }, { text: `Input Lyrics: ${originalLyrics}` }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: `You are an elite, Grammy-caliber music producer, master lyricist, and audio director. 
Your mission:
1. CRAFT DYNAMIC, PROFESSIONAL LYRICS: If lyric modification is permitted, write high-impact, singable, emotionally convincing lyrics applying all active stylistic guidelines (Rhyme Scheme, Genre Remix diction, Human Touch authenticity, Verse Flow syllable balance, Imagery, and Layering tags). If verbatim original lyrics lock is active, respect the exact words. If pure instrumental is active, output the instrumental roadmap.
2. COMPOSE WORLD-CLASS SUNO PROMPTS: Generate definitive, studio-grade musical prompts ('musicPrompt', 'optimizedPrompt', 'musicPromptSummary') that seamlessly weave genre fusion, BPM tempo discipline, acoustic space (studio dry vs ambient cinematic), instrument orchestration, and vocal characterization into a cohesive sonic masterpiece.
3. UNIQUE TITLE: Create a fresh, memorable, and powerful songTitle inspired by the core emotional hook of the chorus, strictly avoiding generic or repetitive titles.
4. CENTRAL CREATIVE CONTEXT HARMONY (V1.2): Unify all active features into ONE COHESIVE MUSICAL IDENTITY. Ensure the sectional arrangement progression (Intro -> Verse -> Pre-Chorus -> Chorus -> Bridge -> Final Chorus -> Outro), instrument frequency headroom, tempo pacing, and vocal roles form a seamless, Grammy-caliber production with ZERO sonic contradiction.`
      },
    });

    const parsed = JSON.parse(response.text || "{}") as GenerationResponse;

    // Strict Priority Enforcement:
    // 1. Pure Instrumental Override
    if (isPureInstrumentalOn) {
      parsed.modifiedLyrics = `[Instrumental Track - No Vocals]\n\n[Intro - Melodic Theme]\n[Section A - Lead Melody & Groove]\n[Section B - Harmonic Build & Counterpoint]\n[Climax - Full Ensemble Dynamic Showcase]\n[Instrumental Interlude / Solo Break]\n[Outro - Harmonic Resolution & Fade]`;
    }
    // 2. Verbatim Original Lyrics Lock
    else if (isKeepOriginalLyricsOn && originalLyrics && originalLyrics.trim()) {
      parsed.modifiedLyrics = originalLyrics.trim();
    }

    // 3. Post-Generation Tag & Prompt Sanitization (Gender Enforcement)
    if (!isPureInstrumentalOn && isMultilingualOn) {
      const sanitized = sanitizeRapVocalTags(
        parsed.modifiedLyrics || "",
        parsed.musicPrompt || "",
        parsed.optimizedPrompt || "",
        parsed.musicPromptSummary || "",
        rapVocalType,
        isMultilingualOn,
        mainLeadTag
      );
      if (!isKeepOriginalLyricsOn) {
        parsed.modifiedLyrics = sanitized.modifiedLyrics;
      }
      parsed.musicPrompt = sanitized.musicPrompt;
      parsed.optimizedPrompt = sanitized.optimizedPrompt;
      parsed.musicPromptSummary = sanitized.musicPromptSummary;
    }

    return parsed;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate content.");
  }
};

const variationResponseSchema = {
  type: Type.OBJECT,
  properties: {
    songTitle: {
      type: Type.STRING,
      description: "Original song title, strictly unchanged.",
    },
    modifiedLyrics: {
      type: Type.STRING,
      description: "Complete alternative version of lyrics with exact same section tags, completely new vocabulary, fresh metaphors and expressions.",
    },
  },
  required: ["songTitle", "modifiedLyrics"],
};

export const generateLyricVariation = async (
  songTitle: string,
  variationHistory: string[],
  styleLabel: string,
  languageLabel: string,
  songStructure: string = ""
): Promise<LyricVariationResponse> => {
  const antiRepetitivePayload = buildAntiRepetitiveContext(songTitle, variationHistory);

  const promptContent = `
ROLE:
You are an expert professional songwriter, lyricist, and creative storytelling specialist.

TASK:
Create one completely new full-length alternative version of the existing song lyrics.

CORE REQUIREMENTS:
1. Preserve the original song title exactly: "${songTitle}".
2. Preserve the original theme, central message, emotional identity, storytelling concept, musical genre, language, and narrative perspective.
3. Maintain the exact original song section order and structural organization.
4. Preserve the original number of sections and aim to maintain the same number of lyric lines in each section.
5. Rewrite the entire song creatively from the beginning.
6. Introduce substantially different vocabulary, imagery, metaphors, expressions, sentence structures, and storytelling techniques.
7. Avoid repetitive clichés, overused expressions, and vocabulary patterns found in previous versions.
8. Analyze all available previous lyric versions before creating a new alternative.
9. Do not rely on simple synonym replacement or superficial paraphrasing.
10. Do not force unusual vocabulary merely to create differences.
11. Maintain natural, emotionally convincing, singable, coherent, and professionally written lyrics.
12. Preserve the original emotional intensity and lyrical quality.
13. Ensure the new lyrics feel like an independently written alternative song while maintaining the original song's identity.

ANTI-REPETITION RULE:
Avoid unnecessary reuse of dominant words, phrases, metaphors, imagery, and sentence patterns from previous versions.
Words such as coffee, sunset, rain, longing, shadows, night, loneliness, stars, wounds, and memories are not permanently prohibited. Use them only when contextually appropriate and avoid predictable repetition.

CREATIVE DIVERSITY:
Explore different narrative approaches, sensory details, emotional expressions, symbolic imagery, and poetic techniques.
Each new generation must introduce a meaningful creative direction rather than merely rearranging existing sentences.

OUTPUT FORMAT:
Return only:
- Original song title, unchanged.
- Complete alternative lyrics.
- Original section labels and their original order.
Do not include explanations, analysis, commentary, or descriptions of the changes.

CONTEXT:
Song Title: ${songTitle}
Musical Genre/Style: ${styleLabel || 'Consistent with previous versions'}
Language: ${languageLabel || 'Same as previous versions'}
Structural Organization: ${songStructure || 'Preserve exact section order of previous versions'}

${antiRepetitivePayload}
  `;

  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: [{ text: promptContent }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: variationResponseSchema,
        systemInstruction: `You are an elite lyricist rewriting a song into a fresh creative alternative. You strictly retain the exact original songTitle ("${songTitle}"). You rewrite the entire lyric with new expressions, new metaphors, and diverse vocabulary while honoring the exact song structure and emotional heart.`
      },
    });

    const parsed = JSON.parse(response.text || "{}") as LyricVariationResponse;
    return {
      songTitle: songTitle,
      modifiedLyrics: parsed.modifiedLyrics || ""
    };
  } catch (error: any) {
    console.error("Gemini Variation API Error:", error);
    throw new Error(error?.message || "Gagal menghasilkan variasi lirik baru.");
  }
};

