CREATE TABLE users (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email      text NOT NULL UNIQUE CHECK (email = lower(email)),
  name       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE songs (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  added_by         bigint NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  title            text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  artist           text NOT NULL DEFAULT '' CHECK (length(artist) <= 200),
  youtube_video_id text UNIQUE,
  created_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX songs_added_by ON songs (added_by);
-- La stessa canzone non si propone due volte, nemmeno partendo da video diversi.
CREATE UNIQUE INDEX songs_same_title_artist ON songs (lower(title), lower(artist));

CREATE TABLE votes (
  user_id    bigint NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  song_id    bigint NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
  value      smallint NOT NULL CHECK (value BETWEEN 1 AND 30),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, song_id),
  -- Ogni valore si usa una volta sola per utente.
  UNIQUE (user_id, value)
);
CREATE INDEX votes_song ON votes (song_id);

-- Le ricerche YouTube sono limitate a 100 al giorno: quelle ripetute si leggono da qui.
CREATE TABLE youtube_searches (
  query      text PRIMARY KEY,
  results    jsonb NOT NULL,
  fetched_at timestamptz NOT NULL DEFAULT now()
);
