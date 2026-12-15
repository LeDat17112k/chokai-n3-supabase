import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';

const read = path => readFileSync(new URL('../' + path,import.meta.url),'utf8');
const model = read('dist/client/progress-model.mjs').replace(/^export /gm,'');
const api = read('server/progress-api.mjs').replace(/^import [^\n]*\n/m,'').replace(/^export /gm,'');
const worker = read('server/worker.mjs').replace(/^import [^\n]*\n/m,'');
mkdirSync(new URL('../dist/server/',import.meta.url),{recursive:true});
writeFileSync(new URL('../dist/server/index.js',import.meta.url),[model,api,worker].join('\n'));
writeFileSync(new URL('../dist/server/wrangler.json',import.meta.url),JSON.stringify({
  name:'chokai-n3',
  main:'index.js',
  compatibility_date:'2026-12-15',
  assets:{directory:'../client',binding:'ASSETS',run_worker_first:['/api/*']}
},null,2)+'\n');
