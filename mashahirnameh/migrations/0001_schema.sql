PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS people (
  id TEXT PRIMARY KEY,
  name_fa TEXT NOT NULL,
  name_en TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  era TEXT NOT NULL,
  birth_year TEXT DEFAULT '',
  death_year TEXT DEFAULT '',
  region TEXT DEFAULT '',
  topic_id TEXT REFERENCES topics(id),
  summary TEXT NOT NULL,
  biography TEXT NOT NULL,
  image_url TEXT DEFAULT '',
  image_credit TEXT DEFAULT '',
  featured INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sources (
  id TEXT PRIMARY KEY,
  person_id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  publisher TEXT DEFAULT '',
  url TEXT NOT NULL,
  source_type TEXT DEFAULT 'reference',
  accessed_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  person_id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  event_year TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY,
  person_id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  media_url TEXT NOT NULL,
  caption TEXT DEFAULT '',
  credit TEXT DEFAULT '',
  license TEXT DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_people_topic ON people(topic_id);
CREATE INDEX IF NOT EXISTS idx_people_featured ON people(featured);
CREATE INDEX IF NOT EXISTS idx_sources_person ON sources(person_id);
CREATE INDEX IF NOT EXISTS idx_events_person ON events(person_id);
