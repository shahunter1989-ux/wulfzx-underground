const pacific = new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Los_Angeles'});
const ranking = ' ORDER BY meters DESC, achieved, tag LIMIT 10';
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const headers = {
      'Access-Control-Allow-Origin':'https://wzxu.pro',
      'Access-Control-Allow-Methods':'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers':'Content-Type',
      'Access-Control-Max-Age':'3600',
      'Cache-Control':'no-store'
    };
    const send = (body, status=200) => Response.json(body,{status,headers});
    if (req.headers.get('Origin') !== headers['Access-Control-Allow-Origin']) return send({},403);
    const pov = url.pathname === '/api/wdr/pov';
    if (!pov && url.pathname !== '/api/wdr/daily') return send({},404);
    if (req.method === 'OPTIONS') return new Response(null,{status:204,headers});
    const now = Date.now(), day = pacific.format(now), db = env.DB;
    // Only these two fixed sets of identifiers can enter SQL.
    const runs = pov ? 'pov_runs' : 'runs';
    const daily = pov ? 'pov_daily' : 'daily';
    const hall = pov ? 'pov_hall' : 'hall';
    const history = url.searchParams.has('history');
    let best;
    if (req.method === 'POST') {
      if (history || req.headers.get('content-type') !== 'application/json') return send({},415);
      if (Number(req.headers.get('content-length')) > 512) return send({},413);
      const key = req.headers.get('CF-Connecting-IP') || 'local';
      if (env.LIMIT && !(await env.LIMIT.limit({key})).success) return send({},429);
      if (url.searchParams.has('start')) {
        const ticket = crypto.randomUUID();
        await db.batch([
          db.prepare(`DELETE FROM ${runs} WHERE started < ?`).bind(now-86400000),
          db.prepare(`INSERT INTO ${runs}(ticket,started) VALUES(?,?)`).bind(ticket,now)
        ]);
        return send({ticket});
      }
      const entry = await req.json().catch(()=>null);
      if (entry?.day !== day) return send({day},409);
      const {tag,meters,ticket} = entry;
      if (typeof tag !== 'string' || !/^[A-Z]{3,4}$/.test(tag) ||
          !Number.isSafeInteger(meters) || meters<1 || typeof ticket !== 'string') return send({},400);
      if (/^(FUCK|SHIT|DICK|CUNT|NAZI|ASS)$/.test(tag)) return send({},422);
      // A single-use ticket and an elapsed-time ceiling catch impossible scores.
      const posted = await db.prepare(`UPDATE ${runs} SET meters=?,tag=?,day=?
        WHERE ticket=? AND meters IS NULL AND started >= ? AND started <= ?`)
        .bind(meters,tag,day,ticket,now-86400000,now+1000-meters*1000/44).run();
      if (!posted.meta.changes) {
        const prior = await db.prepare(`SELECT 1 FROM ${runs} WHERE ticket=? AND tag=? AND meters=? AND day=?`)
          .bind(ticket,tag,meters,day).first();
        if (!prior) return send({},400);
      }
      best = await db.prepare(`SELECT meters FROM ${daily} WHERE day=? AND tag=?`).bind(day,tag).first('meters');
    } else if (req.method !== 'GET') return send({},405);
    const query = history ? db.prepare(`SELECT tag,meters FROM ${hall}`+ranking)
                          : db.prepare(`SELECT tag,meters FROM ${daily} WHERE day=?`+ranking).bind(day);
    const {results:rows} = await query.all();
    const champion = history ? await db.prepare(`SELECT * FROM ${daily} WHERE day<? ORDER BY day DESC,meters DESC,achieved,tag LIMIT 1`).bind(day).first() : undefined;
    return send({day,rows,best,champion});
  }
};
