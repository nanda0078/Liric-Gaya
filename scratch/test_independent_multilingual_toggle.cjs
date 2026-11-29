const assert = require('assert');
const fs = require('fs');
const path = require('path');

console.log('========================================================================');
console.log('   INDEPENDENT TOGGLE CONTROL AUDIT FOR PENGATURAN LANJUTAN MULTILINGUAL ');
console.log('========================================================================\n');

const appFile = path.resolve('App.tsx');
const serviceFile = path.resolve('services/geminiService.ts');
const appContent = fs.readFileSync(appFile, 'utf8');
const serviceContent = fs.readFileSync(serviceFile, 'utf8');

// 1. Check Default State
console.log('[TEST 1/5] Checking Default State:');
assert(appContent.includes('const [isMultilingualAdvancedOn, setIsMultilingualAdvancedOn] = useState(false);'), 'isMultilingualAdvancedOn must be false by default');
assert(appContent.includes('setIsMultilingualAdvancedOn(false);'), 'isMultilingualAdvancedOn must be reset to false in handleClear');
console.log('  [PASS] isMultilingualAdvancedOn is false by default and reset in handleClear');

// 2. Check UI & Independent Toggle Integration
console.log('\n[TEST 2/5] Checking UI Header & Toggle in Section 4:');
assert(appContent.includes('4. Pengaturan Lanjutan Multilingual'), 'Section 4 header title must exist');
assert(appContent.includes('isMultilingualAdvancedOn ? \'Aktif (ON)\' : \'Nonaktif (OFF)\''), 'Header must display Aktif/Nonaktif status badge');
assert(appContent.includes('checked={isMultilingualAdvancedOn}'), 'Toggle must bind to isMultilingualAdvancedOn');
assert(appContent.includes('Pengaturan lanjutan saat ini <strong>Nonaktif</strong>'), 'Banner must notify user when advanced toggle is OFF');
assert(appContent.includes('!isMultilingualAdvancedOn ? \'opacity-40 pointer-events-none'), 'Controls must be disabled when toggle is OFF');
console.log('  [PASS] Header contains dedicated Toggle, status badge, nonaktif banner, and disabled wrapper');

// 3. Check geminiService.ts Parameter Signature & Injection Logic
console.log('\n[TEST 3/5] Checking geminiService.ts Signature:');
assert(serviceContent.includes('isMultilingualAdvancedOn: boolean = false'), 'generateLyricsAndPrompt must accept isMultilingualAdvancedOn');
assert(serviceContent.includes('${isMultilingualAdvancedOn ? `'), 'Advanced sections A-H must be gated by isMultilingualAdvancedOn');
assert(serviceContent.includes('[STANDARD MULTILINGUAL ACTIVE — PENGATURAN LANJUTAN OFF]'), 'Fallback message when advanced toggle is OFF');
console.log('  [PASS] geminiService.ts gates advanced directives behind isMultilingualAdvancedOn');

// 4. Check Call in App.tsx handleGenerate
console.log('\n[TEST 4/5] Checking App.tsx handleGenerate Wiring:');
assert(appContent.includes('isMultilingualAdvancedOn\n      );') || appContent.includes('isMultilingualAdvancedOn\r\n      );'), 'handleGenerate must pass isMultilingualAdvancedOn');
console.log('  [PASS] isMultilingualAdvancedOn is passed to generateLyricsAndPrompt');

// 5. Check Musical Harmony Engine Config
console.log('\n[TEST 5/5] Checking Harmony Engine FullAppMusicalConfig:');
const engineFile = path.resolve('services/musicalHarmonyEngine.ts');
const engineContent = fs.readFileSync(engineFile, 'utf8');
assert(engineContent.includes('isMultilingualAdvancedOn?: boolean;'), 'FullAppMusicalConfig must include isMultilingualAdvancedOn');
console.log('  [PASS] FullAppMusicalConfig includes isMultilingualAdvancedOn');

console.log('\n========================================================================');
console.log('   ALL 5 AUDIT TESTS FOR INDEPENDENT MULTILINGUAL TOGGLE PASSED 100%!  ');
console.log('========================================================================');
