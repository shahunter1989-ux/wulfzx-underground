# After Dark score service

The local game runs with Node 24 via `node scripts/wdr-local.mjs` at http://127.0.0.1:4188/play/. It stores test scores in .local/after-dark.sqlite. Run `node --test tests/wdr-daily.test.mjs` to check the local board.

## Worker rehearsal

Run from the repository root with Wrangler 4. The following commands only use local storage.

```
wrangler d1 execute DB --local --config scoreboard/wrangler.toml --file scoreboard/schema.sql --persist-to .local/d1
wrangler dev --local --config scoreboard/wrangler.toml --persist-to .local/d1 --ip 127.0.0.1 --port 4192
```

In another terminal run `node scoreboard/check.mjs` against the isolated emulator. This writes XYZ to its test board.

## Hosted scoreboard

The scoreboard Worker at https://wzxu-after-dark-scores.wzxu-cloud.workers.dev uses the wzxu-after-dark D1 database. Only the scoreboard was deployed during setup. The Pages build workflow supplies WDR_SCORE_ORIGIN to the next site build. Local previews keep their own scores. Browser requests must originate from https://wzxu.pro and target /api/wdr/daily. The bare URL rejects direct navigation by design.

Keep local tests pointed at the emulator. The public daily board refreshes every 30 seconds while visible. The Hall of Fame and daily best both use the highest distance for each tag.

Run tickets expire after 24 hours. Each ticket accepts one result, with identical retries allowed. A time-based distance check rejects impossible speeds. This is a plausibility check only. Clients can still falsify plausible results, and initials are shared arcade names. Public scores store initials, distance and timestamps. The daily board switches at midnight Pacific. Past results remain in D1 for ranking and the previous champion.

## V8.1 Beta
Classic uses /api/wdr/daily and its original tables. POV uses /api/wdr/pov and
the pov_ tables in the same D1 database. Apply schema.sql before deploying the
Worker. The schema is additive and safe to repeat. Tickets, daily rankings,
previous champions and all-time ranks are isolated per mode. Both routes
share the existing write rate limit. Mixed-camera runs are unranked.
The local server uses a separate .pov SQLite file for driver scores.
