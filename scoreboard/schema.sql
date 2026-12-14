CREATE TABLE IF NOT EXISTS runs (
  ticket TEXT PRIMARY KEY, started INTEGER NOT NULL, tag TEXT, meters INTEGER, day TEXT
);
CREATE INDEX IF NOT EXISTS run_expiry ON runs(started);
CREATE TABLE IF NOT EXISTS daily (
  day TEXT NOT NULL, tag TEXT NOT NULL, meters INTEGER NOT NULL, achieved INTEGER NOT NULL,
  PRIMARY KEY(day,tag)
);
CREATE INDEX IF NOT EXISTS daily_rank ON daily(day,meters DESC,achieved,tag);
CREATE INDEX IF NOT EXISTS latest_rank ON daily(day DESC,meters DESC,achieved,tag);
CREATE TABLE IF NOT EXISTS hall (
  tag TEXT PRIMARY KEY, meters INTEGER NOT NULL, achieved INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS hall_rank ON hall(meters DESC,achieved,tag);
CREATE TRIGGER IF NOT EXISTS post_score AFTER UPDATE OF meters ON runs
WHEN OLD.meters IS NULL AND NEW.meters IS NOT NULL BEGIN
  INSERT INTO daily VALUES(NEW.day, NEW.tag, NEW.meters, unixepoch())
  ON CONFLICT(day,tag) DO UPDATE SET meters=excluded.meters, achieved=excluded.achieved
  WHERE excluded.meters > daily.meters;
  INSERT INTO hall VALUES(NEW.tag, NEW.meters, unixepoch())
  ON CONFLICT(tag) DO UPDATE SET meters=excluded.meters, achieved=excluded.achieved
  WHERE excluded.meters > hall.meters;
END;

-- Additive migration. Classic tables and existing ranks stay in place.
CREATE TABLE IF NOT EXISTS pov_runs (
  ticket TEXT PRIMARY KEY, started INTEGER NOT NULL, tag TEXT, meters INTEGER, day TEXT
);
CREATE INDEX IF NOT EXISTS pov_run_expiry ON pov_runs(started);
CREATE TABLE IF NOT EXISTS pov_daily (
  day TEXT NOT NULL, tag TEXT NOT NULL, meters INTEGER NOT NULL, achieved INTEGER NOT NULL,
  PRIMARY KEY(day,tag)
);
CREATE INDEX IF NOT EXISTS pov_daily_rank ON pov_daily(day,meters DESC,achieved,tag);
CREATE INDEX IF NOT EXISTS pov_latest_rank ON pov_daily(day DESC,meters DESC,achieved,tag);
CREATE TABLE IF NOT EXISTS pov_hall (
  tag TEXT PRIMARY KEY, meters INTEGER NOT NULL, achieved INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS pov_hall_rank ON pov_hall(meters DESC,achieved,tag);
CREATE TRIGGER IF NOT EXISTS pov_post_score AFTER UPDATE OF meters ON pov_runs
WHEN OLD.meters IS NULL AND NEW.meters IS NOT NULL BEGIN
  INSERT INTO pov_daily VALUES(NEW.day, NEW.tag, NEW.meters, unixepoch())
  ON CONFLICT(day,tag) DO UPDATE SET meters=excluded.meters, achieved=excluded.achieved
  WHERE excluded.meters > pov_daily.meters;
  INSERT INTO pov_hall VALUES(NEW.tag, NEW.meters, unixepoch())
  ON CONFLICT(tag) DO UPDATE SET meters=excluded.meters, achieved=excluded.achieved
  WHERE excluded.meters > pov_hall.meters;
END;
