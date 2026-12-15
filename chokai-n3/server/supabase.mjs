const accessCookie = '__Host-chokai-access';
const refreshCookie = '__Host-chokai-refresh';
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export function supabaseConfig(env = process.env) {
  const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key,CHOKAI_SUPABASE_USER_ID:owner} = env;
  if (!url || !key?.startsWith('sb_publishable_') || !uuid.test(owner ?? '')) return null;
  const base = new URL(url);
  if (base.protocol !== 'https:' || base.username || base.password || base.pathname !== '/' || base.search || base.hash) return null;
  return {url:base.origin,key,owner:owner.toLowerCase()};
}

export const apiJson = (data,status = 200) => Response.json(data,{
  status,headers:{'Cache-Control':'private, no-store','Vary':'Cookie'}
});

export function sameOrigin(request) {
  return request.headers.get('sec-fetch-site') !== 'cross-site' &&
    request.headers.get('origin') === new URL(request.url).origin;
}

function upstream(config,path,{token,method = 'GET',data,prefer} = {}) {
  const headers = {apikey:config.key};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (data !== undefined) headers['Content-Type'] = 'application/json';
  if (prefer) headers.Prefer = prefer;
  return fetch(config.url + path,{
    method,headers,body:data === undefined ? undefined : JSON.stringify(data),
    redirect:'error',signal:AbortSignal.timeout(6000)
  });
}

export async function exchange(config,grant,data) {
  const result = await upstream(config,'/auth/v1/token?grant_type=' + grant,{method:'POST',data});
  if ([400,401,403].includes(result.status)) return null;
  if (!result.ok) throw new Error('Supabase Auth: ' + result.status);
  const session = await result.json();
  if (session.user?.id !== config.owner) return null;
  if (![session.access_token,session.refresh_token].every(token => typeof token === 'string' && /^[\w.-]+$/.test(token))) {
    throw new Error('Invalid Supabase session');
  }
  return session;
}

export async function currentSession(request,config) {
  const cookies = Object.fromEntries((request.headers.get('cookie') ?? '').split(/;\s*/).map(item => {
    const split = item.indexOf('=');
    return split < 0 ? [] : [item.slice(0,split),item.slice(split + 1)];
  }).filter(item => item.length));
  const access = cookies[accessCookie];
  if (access) {
    const result = await upstream(config,'/auth/v1/user',{token:access});
    if (result.ok) return (await result.json()).id === config.owner ? {token:access} : null;
    if (![401,403].includes(result.status)) throw new Error('Supabase Auth: ' + result.status);
  }
  if (!cookies[refreshCookie]) return null;
  const renewal = await exchange(config,'refresh_token',{refresh_token:cookies[refreshCookie]});
  return renewal ? {token:renewal.access_token,renewal} : null;
}

export function withSessionCookies(response,session) {
  const maxAge = Math.max(60,Math.min(86400,Math.floor(Number(session?.expires_in) || 3600)));
  const cookies = [
    [accessCookie,session?.access_token,session ? maxAge : 0],
    [refreshCookie,session?.refresh_token,session ? 60 * 60 * 24 * 30 : 0]
  ];
  for (const [name,value,age] of cookies) {
    response.headers.append('Set-Cookie',name + '=' + (value ?? '') + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=' + age);
  }
  return response;
}

export async function revokeSession(config,token) {
  await upstream(config,'/auth/v1/logout?scope=local',{token,method:'POST'});
}

export function supabaseStorage(config,token) {
  const table = '/rest/v1/chokai_learning_progress';
  return {
    async read(owner) {
      const response = await upstream(config,table + '?owner=eq.' + owner + '&select=revision,document',{token});
      if (!response.ok) throw new Error('Supabase read: ' + response.status);
      const [row] = await response.json();
      return row ?? null;
    },
    async write(owner,revision,document) {
      const data = {revision:revision + 1,document:JSON.parse(document)};
      const response = revision === 0 ?
        await upstream(config,table + '?on_conflict=owner&select=revision',{
          token,method:'POST',data:{owner,...data},prefer:'resolution=ignore-duplicates,return=representation'
        }) :
        await upstream(config,table + '?owner=eq.' + owner + '&revision=eq.' + revision + '&select=revision',{
          token,method:'PATCH',data,prefer:'return=representation'
        });
      if (!response.ok) throw new Error('Supabase write: ' + response.status);
      return (await response.json()).length === 1;
    }
  };
}
