import {applyProgress,progressRecordKey} from '../dist/client/progress-model.mjs';

const maxBytes = 1_000_000;
const owns = (object,key) => Object.hasOwn(object,key);
const validRecord = value => value === null || (
  ['object','string','number'].includes(typeof value) && JSON.stringify(value).length <= 100_000
);
const json = (data,status = 200) => Response.json(data,{status,headers:{'Cache-Control':'private, no-store','Vary':'Cookie'}});

async function readJson(request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new Error('type');
  if (Number(request.headers.get('content-length')) > maxBytes) throw new Error('size');
  const reader = request.body?.getReader();
  if (!reader) throw new Error('empty');
  const decoder = new TextDecoder();
  let text = '';
  let bytes = 0;
  try {
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) throw new Error('size');
      text += decoder.decode(value,{stream:true});
    }
  } finally {
    if (bytes > maxBytes) await reader.cancel();
  }
  return JSON.parse(text + decoder.decode());
}

export async function progressApi(request,owner,storage) {
  if (!owner) return json({code:'sign-in'},401);
  if (request.method === 'GET') {
    const snapshot = await storage.read(owner);
    return json({records:snapshot?.document.records ?? {}});
  }
  if (request.method !== 'POST') return json({code:'method'},405);
  const url = new URL(request.url);
  const origin = request.headers.get('origin');
  if (request.headers.get('sec-fetch-site') === 'cross-site' ||
    (origin && origin !== url.origin)) return json({code:'origin'},403);

  let batch;
  try { batch = await readJson(request); }
  catch { return json({code:'invalid-request'},400); }
  const {device,sequence,seed,changes} = batch ?? {};
  if (typeof device !== 'string' || !/^[a-f0-9-]{36}$/i.test(device) || !Number.isSafeInteger(sequence) || sequence < 1 ||
    !seed || typeof seed !== 'object' || Array.isArray(seed) || !Array.isArray(changes) || changes.length > 3000 ||
    !Object.entries(seed).every(([key,value]) => progressRecordKey(key) && validRecord(value)) ||
    !changes.every(item => Array.isArray(item) && item.length === 3 && progressRecordKey(item[0]) && item.slice(1).every(validRecord))) {
    return json({code:'invalid-progress'},400);
  }

  for (let attempt = 0; attempt < 8; attempt++) {
    const previous = await storage.read(owner);
    const document = previous?.document ?? {records:{},devices:{}};
    if (owns(document.devices,device) && document.devices[device] >= sequence) return json({records:document.records});
    const records = applyProgress(document.records,batch);
    const devices = {...document.devices,[device]:sequence};
    const updated = JSON.stringify({records,devices});
    if (updated.length > maxBytes) return json({code:'storage-limit'},413);
    if (await storage.write(owner,previous?.revision ?? 0,updated)) return json({records});
  }
  return json({code:'busy'},503);
}
