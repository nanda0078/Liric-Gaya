const assert = require('assert');
const path = require('path');
const fs = require('fs');

console.log('--- Testing Musical Harmony Engine & Creative Context V1.2 ---');

// 1. Verify files exist
const engineFile = path.resolve('services/musicalHarmonyEngine.ts');
assert(fs.existsSync(engineFile), 'services/musicalHarmonyEngine.ts must exist');
const engineContent = fs.readFileSync(engineFile, 'utf8');

// 2. Check engine features
assert(engineContent.includes('analyzeMusicalHarmony'), 'Must export analyzeMusicalHarmony');
assert(engineContent.includes('buildCentralCreativeDirective'), 'Must export buildCentralCreativeDirective');
assert(engineContent.includes('categorizeInstruments'), 'Must export categorizeInstruments');
assert(engineContent.includes('harmonyScore'), 'Must compute harmonyScore');
assert(engineContent.includes('acousticHeadroomAdvice'), 'Must provide acoustic headroom advice');
assert(engineContent.includes('ONE SONG — ONE MUSICAL IDENTITY'), 'Must state core principle');

// 3. Verify Gemini Service integration
const geminiFile = path.resolve('services/geminiService.ts');
const geminiContent = fs.readFileSync(geminiFile, 'utf8');
assert(geminiContent.includes('musicalHarmonyEngine'), 'geminiService must import musicalHarmonyEngine');
assert(geminiContent.includes('buildCentralCreativeDirective'), 'geminiService must call buildCentralCreativeDirective');
assert(geminiContent.includes('analyzeMusicalHarmony'), 'geminiService must analyze musical harmony');
assert(geminiContent.includes('CENTRAL CREATIVE CONTEXT HARMONY (V1.2)'), 'System prompt must include Central Creative Directive');

// 4. Verify App.tsx UI integration
const appFile = path.resolve('App.tsx');
const appContent = fs.readFileSync(appFile, 'utf8');
assert(appContent.includes('Harmoni & Keseimbangan Musikal'), 'App.tsx must render Harmoni & Keseimbangan Musikal panel');
assert(appContent.includes('Creative Context Engine V1.2'), 'App.tsx must feature Creative Context Engine V1.2 badge');
assert(appContent.includes('Cohesion Index:'), 'App.tsx must display Cohesion Index');
assert(appContent.includes('Identitas Musik Terpadu:'), 'App.tsx must display Unified Musical Identity');
assert(appContent.includes('Pemberitahuan Harmonisasi Musikal'), 'App.tsx must support advisory conflicts');
assert(appContent.includes('Alokasi Frekuensi & Headroom Akustik'), 'App.tsx must render headroom allocation');
assert(appContent.includes('Roadmap Perkembangan Emosional & Dinamika Musikal'), 'App.tsx must render sectional emotional progression');

// 5. Verify Show/Hide functionality requirements
assert(appContent.includes('const [isHarmonyDetailsOpen, setIsHarmonyDetailsOpen] = useState(false);'), 'Default state must be false (Hide)');
assert(appContent.includes('Tampilkan Detail'), 'Button must provide Tampilkan Detail when hidden');
assert(appContent.includes('Sembunyikan Detail'), 'Button must provide Sembunyikan Detail when open');
assert(appContent.includes('isHarmonyDetailsOpen && ('), 'Details must be conditionally rendered based on isHarmonyDetailsOpen');

console.log('✅ ALL TEST CHECKS PASSED FOR MUSICAL HARMONY ENGINE V1.2 & SHOW/HIDE!');
