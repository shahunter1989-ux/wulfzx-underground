import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync, readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const pacific = new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Los_Angeles'});
export function scoreboard(file, clock = () => new Date()) {
  function openBoard(filename) {
    const db = new DatabaseSync(filename);
    db.exec('CREATE TABLE IF NOT EXISTS scores(tag TEXT PRIMARY KEY, meters INTEGER, achieved INTEGER, day TEXT)');
    db.exec(`CREATE TABLE IF NOT EXISTS hall(tag TEXT PRIMARY KEY, meters INTEGER, achieved INTEGER, day TEXT);
      CREATE TABLE IF NOT EXISTS winners(day TEXT PRIMARY KEY, tag TEXT, meters INTEGER);`);
    const archive = db.prepare(`INSERT INTO hall SELECT * FROM scores WHERE true
      ON CONFLICT(tag) DO UPDATE SET meters=excluded.meters,achieved=excluded.achieved,day=excluded.day
      WHERE excluded.meters > hall.meters`);
    const champion = db.prepare(`INSERT OR REPLACE INTO winners SELECT day,tag,meters FROM scores
      WHERE day <> ? ORDER BY meters DESC, achieved, tag LIMIT 1`);
    const history = db.prepare('SELECT tag,meters FROM hall ORDER BY meters DESC, achieved, tag LIMIT 10');
    const lastWinner = db.prepare('SELECT * FROM winners ORDER BY day DESC LIMIT 1');

    archive.run();
    const reset = db.prepare('DELETE FROM scores WHERE day <> ?');
    const save = db.prepare(`INSERT INTO scores VALUES (?, ?, ?, ?)
      ON CONFLICT(tag) DO UPDATE SET meters=excluded.meters, achieved=excluded.achieved
      WHERE excluded.meters > scores.meters`);
    const top = db.prepare('SELECT tag, meters FROM scores ORDER BY meters DESC, achieved, tag LIMIT 10');
    const best = db.prepare('SELECT meters FROM scores WHERE tag=?');
    return {db, archive, champion, history, lastWinner, reset, save, top, best};
  }
  let recent = [];
  const classic = openBoard(file);
  const driver = openBoard(file === ':memory:' ? file : file+'.pov');
  const server = createServer(async (req, res) => {
    const path = req.url.split('?')[0];
    res.setHeader('Cache-Control', 'no-store');
    if (['/', '/play', '/play/', '/play/index.html'].includes(path) && req.method === 'GET') {
      res.setHeader('Content-Type','text/html; charset=utf-8');
      return res.end(readFileSync(new URL('../public/play/index.html', import.meta.url)));
    }
    function send(status, body) {
      res.writeHead(status, {'Content-Type':'application/json'});
      res.end(JSON.stringify(body));
    }
    if (!['/api/wdr/daily','/api/wdr/pov'].includes(path)) return send(404, {});
    const {archive, champion, history, lastWinner, reset, save, top, best} =
      path === '/api/wdr/pov' ? driver : classic;
    try {
      let entry;
      if (req.method === 'POST') {
        if (req.headers['content-type'] !== 'application/json') return send(415, {});
        let raw = '';
        for await (const part of req) {
          raw += part;
          if (raw.length > 512) return send(413, {});
        }
        entry = JSON.parse(raw);
        if (typeof entry?.tag !== 'string' || !/^[A-Z]{3,4}$/.test(entry.tag) ||
            !Number.isSafeInteger(entry.meters) || entry.meters < 1) return send(400, {});
      } else if (req.method !== 'GET') return send(405, {});
      const now = clock(), day = pacific.format(now);
      champion.run(day);
      reset.run(day);
      if (req.url.endsWith('?history')) return send(200, {day,rows:history.all(),champion:lastWinner.get()});
      if (entry) {
        if (entry.day !== day) return send(409, {day});
        if (/^(FUCK|SHIT|DICK|CUNT|NAZI|ASS)$/.test(entry.tag)) return send(422, {});
        if (entry.meters > 4000000) return send(400, {});
        recent = recent.filter(t => t > now.getTime()-10000);
        if (recent.length >= 20) return send(429, {});
        recent.push(now.getTime());
        save.run(entry.tag, entry.meters, now.getTime(), day);
        archive.run();
      }
      send(200, {day, rows:top.all(), best:entry && best.get(entry.tag).meters});
    } catch (error) {
      send(error instanceof SyntaxError ? 400 : 500, {});
    }
  });
  server.on('close', () => {classic.db.close(); driver.db.close()});
  return server;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  mkdirSync('.local', {recursive:true});
  scoreboard('.local/after-dark.sqlite').listen(4188, '127.0.0.1');
}
