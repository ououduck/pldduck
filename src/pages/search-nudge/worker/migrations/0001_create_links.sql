CREATE TABLE IF NOT EXISTS links (
  slug TEXT PRIMARY KEY NOT NULL CHECK (length(slug) = 6),
  query TEXT NOT NULL CHECK (length(query) > 0 AND length(query) <= 300),
  engine TEXT NOT NULL CHECK (engine IN ('google', 'bing', 'baidu', 'duckduckgo')),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_links_created_at ON links (created_at);
