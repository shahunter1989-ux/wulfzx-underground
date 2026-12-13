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
