import {progressApi} from '../server/progress-api.mjs';
import {apiJson,currentSession,sameOrigin,supabaseConfig,supabaseStorage,withSessionCookies} from '../server/supabase.mjs';

async function handle(request) {
  if (request.method === 'POST' && !sameOrigin(request)) return apiJson({code:'origin'},403);
  try {
    const config = supabaseConfig();
    if (!config) return apiJson({code:'configuration'},503);
    const session = await currentSession(request,config);
    if (!session) return apiJson({code:'chokai-sign-in'},401);
    const response = await progressApi(request,config.owner,supabaseStorage(config,session.token));
    return session.renewal ? withSessionCookies(response,session.renewal) : response;
  } catch (error) {
    console.error('Chōkai progress:',error.message);
    return apiJson({code:'unavailable'},503);
  }
}

export default {
  fetch(request) {
    if (!['GET','POST'].includes(request.method)) return apiJson({code:'method'},405);
    return handle(request);
  }
};
