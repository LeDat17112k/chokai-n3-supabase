import {apiJson,currentSession,exchange,revokeSession,sameOrigin,supabaseConfig,withSessionCookies} from '../server/supabase.mjs';

async function getSession(request) {
  try {
    const config = supabaseConfig();
    if (!config) return apiJson({mode:'supabase',code:'configuration'},503);
    const session = await currentSession(request,config);
    const response = apiJson({mode:'supabase',authenticated:Boolean(session)});
    return session?.renewal ? withSessionCookies(response,session.renewal) : response;
  } catch {
    return apiJson({mode:'supabase',code:'unavailable'},503);
  }
}

async function signIn(request) {
  if (!sameOrigin(request)) return apiJson({code:'origin'},403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return apiJson({code:'request'},400);

  let credentials;
  try {
    // Login is a very small request. The runtime also caps request body size.
    if (Number(request.headers.get('content-length')) > 8192) return apiJson({code:'request'},400);
    const body = await request.text();
    if (body.length > 8192) return apiJson({code:'request'},400);
    credentials = JSON.parse(body);
  } catch {
    return apiJson({code:'request'},400);
  }
  const {email,password} = credentials ?? {};
  if (typeof email !== 'string' || email.length > 320 || !email.trim() ||
    typeof password !== 'string' || !password || password.length > 1024) return apiJson({code:'request'},400);
  try {
    const config = supabaseConfig();
    if (!config) return apiJson({code:'configuration'},503);
    const session = await exchange(config,'password',{email:email.trim(),password});
    return session ? withSessionCookies(apiJson({authenticated:true}),session) : apiJson({code:'sign-in'},401);
  } catch {
    return apiJson({code:'unavailable'},503);
  }
}

async function signOut(request) {
  if (!sameOrigin(request)) return apiJson({code:'origin'},403);
  try {
    const config = supabaseConfig();
    const session = config ? await currentSession(request,config) : null;
    if (session) await revokeSession(config,session.token);
  } catch (error) {
    console.error('Chōkai sign-out:',error.message);
  }
  return withSessionCookies(apiJson({authenticated:false}),null);
}

export default {
  fetch(request) {
    switch (request.method) {
      case 'GET': return getSession(request);
      case 'POST': return signIn(request);
      case 'DELETE': return signOut(request);
      default: return apiJson({code:'method'},405);
    }
  }
};
