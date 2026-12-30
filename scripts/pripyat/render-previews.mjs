import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'out/pripyat/previews');
fs.mkdirSync(OUT_DIR, {recursive: true});

const PREVIEWS = [
  {id: 'Pripyat-Scene-01-Intro', frame: 165, file: '01-intro-abandoned.png'},
  {id: 'Pripyat-Scene-02-ModernCity', frame: 255, file: '02-modern-city-1980s.png'},
  {id: 'Pripyat-Scene-03-PowerPlant', frame: 135, file: '03-chernobyl-plant.png'},
  {id: 'Pripyat-Scene-04-Accident', frame: 135, file: '04-reactor-accident.png'},
  {id: 'Pripyat-Scene-05-Uncertainty', frame: 120, file: '05-growing-uncertainty.png'},
  {id: 'Pripyat-Scene-06-Evacuation', frame: 270, file: '06-evacuation-buses.png'},
  {id: 'Pripyat-Scene-07-Reclaimed', frame: 225, file: '07-nature-reclaiming.png'},
  {id: 'Pripyat-Scene-08-Legacy', frame: 300, file: '08-historical-legacy.png'},
];

for (const p of PREVIEWS) {
  const dst = path.join(OUT_DIR, p.file);
  console.log(`\nRendering ${p.id} (frame ${p.frame}) -> ${path.relative(process.cwd(), dst)}`);
  execSync(
    `npx remotion still src/pripyat/index.ts ${p.id} "${dst}" --frame=${p.frame}`,
    {stdio: 'inherit'},
  );
}

console.log('\nAll 8 Pripyat scene preview images saved to out/pripyat/previews/!');
