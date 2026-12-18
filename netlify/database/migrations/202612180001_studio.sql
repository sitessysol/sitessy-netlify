CREATE TABLE leads (
 id uuid PRIMARY KEY, created timestamptz DEFAULT now(),
 name text NOT NULL, email text NOT NULL, service text NOT NULL, message text NOT NULL,
 slot timestamptz, stage text DEFAULT 'New', notes text DEFAULT '',
 cancelled boolean DEFAULT false
);
CREATE UNIQUE INDEX available_once ON leads(slot) WHERE NOT cancelled;
CREATE TABLE mail (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 lead uuid REFERENCES leads ON DELETE CASCADE,
 kind text NOT NULL, attempts int DEFAULT 0, next_try timestamptz DEFAULT now(),
 provider_id text, delivery text, delivery_time timestamptz, UNIQUE(lead,kind)
);
CREATE FUNCTION enqueue_notifications() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='INSERT' THEN
 INSERT INTO mail (lead,kind) VALUES (NEW.id,'team'),(NEW.id,'receipt');
 ELSIF NEW.cancelled AND NOT OLD.cancelled THEN
 DELETE FROM mail WHERE lead=NEW.id AND kind='receipt' AND provider_id IS NULL;
 INSERT INTO mail (lead,kind) VALUES (NEW.id,'cancel');
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER notify AFTER INSERT OR UPDATE ON leads FOR EACH ROW EXECUTE FUNCTION enqueue_notifications();
CREATE TABLE content (key text PRIMARY KEY, body text NOT NULL);
