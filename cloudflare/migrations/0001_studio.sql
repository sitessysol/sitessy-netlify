CREATE TABLE leads (
 id TEXT PRIMARY KEY, created TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 name TEXT NOT NULL, email TEXT NOT NULL, service TEXT NOT NULL, message TEXT NOT NULL,
 slot TEXT, stage TEXT DEFAULT 'New', notes TEXT DEFAULT '', cancelled INTEGER DEFAULT 0
);
CREATE UNIQUE INDEX available_once ON leads(slot) WHERE NOT cancelled;
CREATE TABLE mail (
 id INTEGER PRIMARY KEY AUTOINCREMENT, lead TEXT REFERENCES leads ON DELETE CASCADE,
 kind TEXT NOT NULL, attempts INTEGER DEFAULT 0, next_try TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 provider_id TEXT, delivery TEXT, delivery_time TEXT, UNIQUE(lead,kind)
);
CREATE TRIGGER notify AFTER INSERT ON leads BEGIN
 INSERT INTO mail (lead,kind) VALUES (NEW.id,'team'),(NEW.id,'receipt');
END;
CREATE TRIGGER cancellation AFTER UPDATE ON leads WHEN NEW.cancelled AND NOT OLD.cancelled BEGIN
 DELETE FROM mail WHERE lead=NEW.id AND kind='receipt' AND provider_id IS NULL;
 INSERT INTO mail (lead,kind) VALUES (NEW.id,'cancel');
END;
CREATE TABLE content (key TEXT PRIMARY KEY, body TEXT NOT NULL);
