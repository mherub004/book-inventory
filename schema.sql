CREATE TABLE IF NOT EXISTS books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_en TEXT NOT NULL,
  title_bn TEXT DEFAULT '',
  author_en TEXT NOT NULL,
  author_bn TEXT DEFAULT '',
  language TEXT DEFAULT 'both',
  owned INTEGER NOT NULL DEFAULT 0,
  read_status TEXT NOT NULL DEFAULT 'unread',
  notes TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_books_title ON books(title_en, title_bn);
CREATE INDEX IF NOT EXISTS idx_books_author ON books(author_en, author_bn);
