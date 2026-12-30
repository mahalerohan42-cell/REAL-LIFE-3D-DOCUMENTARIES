import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('out/hashima/previews');
fs.mkdirSync(OUT, {recursive: true});

const scenes = [
  {id: 'Hashima-Scene-01-IslandInSea', file: '01-island-in-sea.png', frame: 105},
  {id: 'Hashima-Scene-02-DiscoveryOfCoal', file: '02-discovery-of-coal.png', frame: 120},
  {id: 'Hashima-Scene-03-CityInOcean', file: '03-city-in-ocean.png', frame: 120},
  {id: 'Hashima-Scene-04-DifficultHistory', file: '04-difficult-history.png', frame: 120},
  {id: 'Hashima-Scene-05-BeginningOfEnd', file: '05-beginning-of-end.png', frame: 105},
  {id: 'Hashima-Scene-06-FinalDays', file: '06-final-days.png', frame: 110},
  {id: 'Hashima-Scene-07-NatureTakesOver', file: '07-nature-takes-over.png', frame: 120},
  {id: 'Hashima-Scene-08-ForgottenIsland', file: '08-forgotten-island.png', frame: 120},
];

for (const s of scenes) {
  const target = path.join(OUT, s.file);
  console.log(`Rendering ${s.id} (frame ${s.frame}) -> ${s.file}`);
  execFileSync(
    'npx',
    [
      'remotion',
      'still',
      'src/hashima/index.ts',
      s.id,
      target,
      `--frame=${s.frame}`,
    ],
    {stdio: 'inherit'}
  );
}
console.log('Done! All 8 Hashima previews saved in out/hashima/previews/');
