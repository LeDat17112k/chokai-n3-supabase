CREATE TABLE IF NOT EXISTS learning_progress (
  owner TEXT PRIMARY KEY,
  revision INTEGER NOT NULL,
  document TEXT NOT NULL
);
