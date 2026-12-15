import {progressApi} from './progress-api.mjs';

export default {
  async fetch(request,env) {
    const path = new URL(request.url).pathname;
    if (path !== '/api/progress') {
      return env.ASSETS.fetch(request);
    }
    const owner = request.headers.get('oai-authenticated-user-id');
    try {
      return await progressApi(request,owner,{
        async read(user) {
          const row = await env.DB.prepare('SELECT revision,document FROM learning_progress WHERE owner=?').bind(user).first();
          return row ? {revision:row.revision,document:JSON.parse(row.document)} : null;
        },
        async write(user,revision,document) {
          const result = revision === 0 ?
            await env.DB.prepare('INSERT OR IGNORE INTO learning_progress (owner,revision,document) VALUES (?,1,?)').bind(user,document).run() :
            await env.DB.prepare('UPDATE learning_progress SET revision=revision+1,document=? WHERE owner=? AND revision=?').bind(document,user,revision).run();
          return result.meta.changes === 1;
        }
      });
    } catch (error) {
      console.error('Progress storage error',error.message);
      return Response.json({code:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}});
    }
  }
};
