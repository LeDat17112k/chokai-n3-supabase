const maps = ['sessions','mocks','shinSounds','speedWarmup','readings','examQuestions','reviewSchedule','qualityFlags','simulations','dailyPlans'];
const collections = {excerpts:'key',marks:'key',words:'root'};
const scalars = ['last','speed','resume'];
const safeKey = key => !['__proto__','constructor','prototype'].includes(key);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
export const equal = (first,second) => JSON.stringify(first) === JSON.stringify(second);

export function progressRecordKey(key) {
  if (typeof key !== 'string' || key.length > 600) return false;
  const colon = key.indexOf(':');
  const type = key.slice(0,colon);
  const id = key.slice(colon + 1);
  return colon > 0 && safeKey(id) && (type === 'meta' ? scalars.includes(id) :
    Boolean(id) && (maps.includes(type) || Object.hasOwn(collections,type)));
}

export function flattenProgress(state) {
  const records = Object.create(null);
  for (const group of maps) {
    for (const [key,value] of Object.entries(state[group] ?? {})) records[group + ':' + key] = value;
  }
  for (const [group,key] of Object.entries(collections)) {
    for (const item of state[group] ?? []) records[group + ':' + item[key]] = item;
  }
  for (const key of scalars) {
    if (state[key] && (key !== 'speed' || state[key] !== 1)) records['meta:' + key] = state[key];
  }
  return records;
}

export function expandProgress(records) {
  const state = {version:1};
  for (const group of maps) state[group] = {};
  for (const group of Object.keys(collections)) state[group] = [];
  for (const [key,value] of Object.entries(records)) {
    if (value === null || !progressRecordKey(key)) continue;
    const colon = key.indexOf(':');
    const group = key.slice(0,colon);
    const id = key.slice(colon + 1);
    if (group === 'meta') state[id] = value;
    else if (Array.isArray(state[group])) state[group].push(value);
    else state[group][id] = value;
  }
  return state;
}

export function progressChanges(previous,next) {
  const keys = new Set([...Object.keys(previous),...Object.keys(next)]);
  return [...keys].flatMap(key => {
    const before = previous[key] ?? null;
    const after = next[key] ?? null;
    return equal(before,after) ? [] : [[key,before,after]];
  });
}

function mergeValue(before,after,current) {
  if (equal(before,after)) return current;
  if (equal(before,current) || current === undefined) return after;
  if (Array.isArray(before) && Array.isArray(after) && Array.isArray(current) && before.length === after.length) {
    return after.map((value,index) => mergeValue(before[index],value,current[index]));
  }
  if (object(before) && object(after) && object(current)) {
    const merged = {...current};
    for (const key of new Set([...Object.keys(before),...Object.keys(after)])) {
      if (!safeKey(key)) continue;
      const value = mergeValue(before[key],after[key],current[key]);
      if (value === undefined) delete merged[key];
      else merged[key] = value;
    }
    return merged;
  }
  return after;
}

function seedProgress(key,saved,local) {
  if (!object(saved) || !object(local)) return saved;
  if (key.startsWith('words:') && Array.isArray(saved.contexts) && Array.isArray(local.contexts)) {
    const contexts = new Map([...local.contexts,...saved.contexts].map(item => [item.id + ':' + item.row,item]));
    return {...saved,contexts:[...contexts.values()]};
  }
  if (saved.submitted !== local.submitted) return local.submitted ? local : saved;
  if (!saved.submitted && Array.isArray(saved.answers) && Array.isArray(local.answers)) {
    const fit = (previous,added) => Array.isArray(previous) && Array.isArray(added) ?
      previous.map((value,index) => fit(value,added[index])) : previous === null || previous === '' ? added ?? previous : previous;
    return {...saved,answers:saved.answers.map((value,index) => fit(value,local.answers[index]))};
  }
  if (!saved.submitted && saved.selected == null && local.selected != null) return {...saved,selected:local.selected};
  return saved;
}

export function applyProgress(records,{seed = {},changes = []}) {
  const result = Object.assign(Object.create(null),records);
  for (const [key,value] of Object.entries(seed)) {
    result[key] = Object.hasOwn(result,key) ? seedProgress(key,result[key],value) : value;
  }
  for (const [key,before,after] of changes) {
    const current = result[key];
    // A new attempt has its own answers. Changes from the same attempt can merge by field.
    const reset = before?.submitted === true && after?.submitted === false;
    result[key] = after === null || before === null || reset ? after : mergeValue(before,after,current);
  }
  return result;
}
