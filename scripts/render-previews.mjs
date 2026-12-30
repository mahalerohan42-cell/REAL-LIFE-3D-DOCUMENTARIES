/**
 * Renders one representative PNG preview frame for EVERY scene in the project,
 * plus the Test-Scene, into out/previews/.
 * Great for Android phone users who want to review each scene visually!
 */
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'out/previews');
fs.mkdirSync(OUT_DIR, {recursive: true});

const PREVIEWS = [
  {composition: 'Test-Scene', frame: 90, file: '00-test-scene.png'},
  {composition: 'Scene-01-Intro', frame: 240, file: '01-intro.png'},
  {composition: 'Scene-02-Expedition', frame: 360, file: '02-expedition.png'},
  {composition: 'Scene-03-Discovery', frame: 420, file: '03-discovery.png'},
  {composition: 'Scene-04-Analysis', frame: 360, file: '04-analysis.png'},
  {composition: 'Scene-05-Conclusion', frame: 240, file: '05-conclusion.png'},
];

for (const p of PREVIEWS) {
  const outPath = path.join(OUT_DIR, p.file);
  console.log(`\nRendering preview: ${p.composition} (frame ${p.frame}) -> ${path.relative(process.cwd(), outPath)}`);
  execSync(
    `npx remotion still src/index.ts ${p.composition} "${outPath}" --frame=${p.frame}`,
    {stdio: 'inherit'},
  );
}

console.log('\nAll scene previews saved to out/previews/!');
