-- Mister X, il membro virtuale: propone le sue canzoni e vota da solo, senza mai entrare nel sito.
-- Il dominio .invalid non esiste, quindi nessuno può accedere al suo posto.
INSERT INTO users (email, name) VALUES ('mister-x@virtuale.invalid', 'Mister X');

-- I suoi gruppi preferiti: progressive rock, metal, progressive metal e power metal.
CREATE TABLE mister_x_tastes (artist text PRIMARY KEY CHECK (artist = lower(artist)));
INSERT INTO mister_x_tastes (artist) VALUES
  ('pink floyd'), ('genesis'), ('yes'), ('rush'), ('king crimson'), ('jethro tull'), ('camel'), ('marillion'), ('kansas'),
  ('emerson, lake & palmer'), ('porcupine tree'), ('steven wilson'), ('premiata forneria marconi'), ('pfm'),
  ('banco del mutuo soccorso'), ('le orme'), ('goblin'), ('area'),
  ('black sabbath'), ('metallica'), ('iron maiden'), ('judas priest'), ('megadeth'), ('slayer'), ('anthrax'), ('pantera'),
  ('motörhead'), ('motorhead'), ('dio'), ('ozzy osbourne'), ('accept'), ('manowar'), ('saxon'), ('system of a down'),
  ('ghost'), ('volbeat'), ('rammstein'), ('lacuna coil'), ('deep purple'), ('rainbow'),
  ('dream theater'), ('tool'), ('queensrÿche'), ('queensryche'), ('opeth'), ('symphony x'), ('fates warning'),
  ('mastodon'), ('haken'), ('leprous'), ('pain of salvation'), ('gojira'),
  ('helloween'), ('hammerfall'), ('blind guardian'), ('stratovarius'), ('gamma ray'), ('sonata arctica'), ('edguy'),
  ('avantasia'), ('sabaton'), ('powerwolf'), ('rhapsody'), ('rhapsody of fire'), ('angra'), ('kamelot'), ('nightwish'),
  ('dragonforce'), ('children of bodom');

-- Il repertorio da cui pesca: brani famosi e alla portata di un gruppo. Senza video, il sito offre la ricerca su YouTube.
CREATE TABLE mister_x_repertoire (
  genre            text NOT NULL,
  title            text NOT NULL,
  artist           text NOT NULL,
  youtube_video_id text UNIQUE,
  PRIMARY KEY (title, artist)
);
INSERT INTO mister_x_repertoire (genre, title, artist, youtube_video_id) VALUES
  ('prog rock', 'Wish You Were Here', 'Pink Floyd', 'K6qj09OHvjw'),
  ('prog rock', 'Comfortably Numb', 'Pink Floyd', '_FrOQC-zEog'),
  ('prog rock', 'Time', 'Pink Floyd', NULL),
  ('prog rock', 'Money', 'Pink Floyd', NULL),
  ('prog rock', 'Hey You', 'Pink Floyd', NULL),
  ('prog rock', 'Another Brick in the Wall, Pt. 2', 'Pink Floyd', NULL),
  ('prog rock', 'Brain Damage', 'Pink Floyd', NULL),
  ('prog rock', 'Breathe', 'Pink Floyd', NULL),
  ('prog rock', 'Mother', 'Pink Floyd', NULL),
  ('prog rock', 'Have a Cigar', 'Pink Floyd', NULL),
  ('prog rock', 'Run Like Hell', 'Pink Floyd', NULL),
  ('prog rock', 'Us and Them', 'Pink Floyd', NULL),
  ('prog rock', 'Learning to Fly', 'Pink Floyd', NULL),
  ('prog rock', 'High Hopes', 'Pink Floyd', NULL),
  ('prog rock', 'Dust in the Wind', 'Kansas', 'tH2w6Oxx0kQ'),
  ('prog rock', 'Carry On Wayward Son', 'Kansas', NULL),
  ('prog rock', 'Point of Know Return', 'Kansas', NULL),
  ('prog rock', 'Kayleigh', 'Marillion', 'GA4ROLQF4cs'),
  ('prog rock', 'Lavender', 'Marillion', NULL),
  ('prog rock', 'Easter', 'Marillion', NULL),
  ('prog rock', 'Sugar Mice', 'Marillion', NULL),
  ('prog rock', 'Locomotive Breath', 'Jethro Tull', 'c4JqvK3Fwn8'),
  ('prog rock', 'Aqualung', 'Jethro Tull', NULL),
  ('prog rock', 'Cross-Eyed Mary', 'Jethro Tull', NULL),
  ('prog rock', 'Living in the Past', 'Jethro Tull', NULL),
  ('prog rock', 'Bourée', 'Jethro Tull', NULL),
  ('prog rock', 'Owner of a Lonely Heart', 'Yes', 'SVOuYquXuuc'),
  ('prog rock', 'I''ve Seen All Good People', 'Yes', NULL),
  ('prog rock', 'Time and a Word', 'Yes', NULL),
  ('prog rock', 'Trains', 'Porcupine Tree', 'D01JYdflODs'),
  ('prog rock', 'Lazarus', 'Porcupine Tree', NULL),
  ('prog rock', 'Blackest Eyes', 'Porcupine Tree', NULL),
  ('prog rock', 'The Sound of Muzak', 'Porcupine Tree', NULL),
  ('prog rock', 'Shallow', 'Porcupine Tree', NULL),
  ('prog rock', 'I Know What I Like (In Your Wardrobe)', 'Genesis', NULL),
  ('prog rock', 'Follow You Follow Me', 'Genesis', NULL),
  ('prog rock', 'The Carpet Crawlers', 'Genesis', NULL),
  ('prog rock', 'Turn It On Again', 'Genesis', NULL),
  ('prog rock', 'Mama', 'Genesis', NULL),
  ('prog rock', 'Afterglow', 'Genesis', NULL),
  ('prog rock', 'Epitaph', 'King Crimson', NULL),
  ('prog rock', 'I Talk to the Wind', 'King Crimson', NULL),
  ('prog rock', 'The Court of the Crimson King', 'King Crimson', NULL),
  ('prog rock', 'Closer to the Heart', 'Rush', NULL),
  ('prog rock', 'Fly by Night', 'Rush', NULL),
  ('prog rock', 'Working Man', 'Rush', NULL),
  ('prog rock', 'Lucky Man', 'Emerson, Lake & Palmer', NULL),
  ('prog rock', 'From the Beginning', 'Emerson, Lake & Palmer', NULL),
  ('prog rock', 'Still... You Turn Me On', 'Emerson, Lake & Palmer', NULL),
  ('prog rock', 'Never Let Go', 'Camel', NULL),
  ('prog rock', 'Impressioni di settembre', 'Premiata Forneria Marconi', NULL),
  ('prog rock', 'Gioco di bimba', 'Le Orme', NULL),
  ('prog rock', 'Non mi rompete', 'Banco del Mutuo Soccorso', NULL),
  ('prog rock', 'Profondo rosso', 'Goblin', NULL),
  ('prog rock', 'The Logical Song', 'Supertramp', NULL),
  ('prog rock', 'Goodbye Stranger', 'Supertramp', NULL),
  ('prog rock', 'School', 'Supertramp', NULL),
  ('prog rock', 'Heat of the Moment', 'Asia', NULL),
  ('prog rock', 'Only Time Will Tell', 'Asia', NULL),
  ('prog rock', 'Eye in the Sky', 'The Alan Parsons Project', NULL),
  ('prog rock', 'Nights in White Satin', 'The Moody Blues', NULL),
  ('metal', 'Paranoid', 'Black Sabbath', '0qanF-91aJo'),
  ('metal', 'Iron Man', 'Black Sabbath', NULL),
  ('metal', 'War Pigs', 'Black Sabbath', NULL),
  ('metal', 'N.I.B.', 'Black Sabbath', NULL),
  ('metal', 'Children of the Grave', 'Black Sabbath', NULL),
  ('metal', 'Sweet Leaf', 'Black Sabbath', NULL),
  ('metal', 'Heaven and Hell', 'Black Sabbath', NULL),
  ('metal', 'Neon Knights', 'Black Sabbath', NULL),
  ('metal', 'Sabbath Bloody Sabbath', 'Black Sabbath', NULL),
  ('metal', 'Enter Sandman', 'Metallica', 'CD-E-LDc384'),
  ('metal', 'Nothing Else Matters', 'Metallica', NULL),
  ('metal', 'The Unforgiven', 'Metallica', NULL),
  ('metal', 'Sad but True', 'Metallica', NULL),
  ('metal', 'For Whom the Bell Tolls', 'Metallica', NULL),
  ('metal', 'Seek & Destroy', 'Metallica', NULL),
  ('metal', 'Fade to Black', 'Metallica', NULL),
  ('metal', 'Wherever I May Roam', 'Metallica', NULL),
  ('metal', 'Fuel', 'Metallica', NULL),
  ('metal', 'Fear of the Dark', 'Iron Maiden', 'bePCRKGUwAY'),
  ('metal', 'Run to the Hills', 'Iron Maiden', NULL),
  ('metal', 'The Number of the Beast', 'Iron Maiden', NULL),
  ('metal', 'The Trooper', 'Iron Maiden', NULL),
  ('metal', 'Wasted Years', 'Iron Maiden', NULL),
  ('metal', '2 Minutes to Midnight', 'Iron Maiden', NULL),
  ('metal', 'Can I Play with Madness', 'Iron Maiden', NULL),
  ('metal', 'Wrathchild', 'Iron Maiden', NULL),
  ('metal', 'Breaking the Law', 'Judas Priest', 'L397TWLwrUU'),
  ('metal', 'Living After Midnight', 'Judas Priest', NULL),
  ('metal', 'Electric Eye', 'Judas Priest', NULL),
  ('metal', 'You''ve Got Another Thing Comin''', 'Judas Priest', NULL),
  ('metal', 'Hell Bent for Leather', 'Judas Priest', NULL),
  ('metal', 'Turbo Lover', 'Judas Priest', NULL),
  ('metal', 'Holy Diver', 'Dio', '2lvs2FzF64o'),
  ('metal', 'Rainbow in the Dark', 'Dio', NULL),
  ('metal', 'The Last in Line', 'Dio', NULL),
  ('metal', 'Symphony of Destruction', 'Megadeth', 'wXMESvT9n4U'),
  ('metal', 'Peace Sells', 'Megadeth', NULL),
  ('metal', 'A Tout le Monde', 'Megadeth', NULL),
  ('metal', 'Trust', 'Megadeth', NULL),
  ('metal', 'Sweating Bullets', 'Megadeth', NULL),
  ('metal', 'Crazy Train', 'Ozzy Osbourne', NULL),
  ('metal', 'Bark at the Moon', 'Ozzy Osbourne', NULL),
  ('metal', 'No More Tears', 'Ozzy Osbourne', NULL),
  ('metal', 'Mama, I''m Coming Home', 'Ozzy Osbourne', NULL),
  ('metal', 'Ace of Spades', 'Motörhead', NULL),
  ('metal', 'Overkill', 'Motörhead', NULL),
  ('metal', 'Balls to the Wall', 'Accept', NULL),
  ('metal', 'Metal Heart', 'Accept', NULL),
  ('metal', 'Walk', 'Pantera', NULL),
  ('metal', 'Cowboys from Hell', 'Pantera', NULL),
  ('metal', 'Cemetery Gates', 'Pantera', NULL),
  ('metal', 'Got the Time', 'Anthrax', NULL),
  ('metal', 'Antisocial', 'Anthrax', NULL),
  ('metal', 'Chop Suey!', 'System of a Down', NULL),
  ('metal', 'Toxicity', 'System of a Down', NULL),
  ('metal', 'Aerials', 'System of a Down', NULL),
  ('metal', 'B.Y.O.B.', 'System of a Down', NULL),
  ('metal', 'Du hast', 'Rammstein', NULL),
  ('metal', 'Sonne', 'Rammstein', NULL),
  ('metal', 'Wheels of Steel', 'Saxon', NULL),
  ('metal', 'Crusader', 'Saxon', NULL),
  ('metal', 'Square Hammer', 'Ghost', NULL),
  ('metal', 'Cirice', 'Ghost', NULL),
  ('metal', 'Still Counting', 'Volbeat', NULL),
  ('metal', 'Heaven''s a Lie', 'Lacuna Coil', NULL),
  ('prog metal', 'The Spirit Carries On', 'Dream Theater', '7NuiVUxZQfs'),
  ('prog metal', 'Wither', 'Dream Theater', 'kyuQeFYDTwg'),
  ('prog metal', 'Pull Me Under', 'Dream Theater', NULL),
  ('prog metal', 'Another Day', 'Dream Theater', NULL),
  ('prog metal', 'Hollow Years', 'Dream Theater', NULL),
  ('prog metal', 'The Silent Man', 'Dream Theater', NULL),
  ('prog metal', 'Forsaken', 'Dream Theater', NULL),
  ('prog metal', 'Solitary Shell', 'Dream Theater', NULL),
  ('prog metal', 'Peruvian Skies', 'Dream Theater', NULL),
  ('prog metal', 'Through Her Eyes', 'Dream Theater', NULL),
  ('prog metal', 'I Walk Beside You', 'Dream Theater', NULL),
  ('prog metal', 'As I Am', 'Dream Theater', NULL),
  ('prog metal', 'Silent Lucidity', 'Queensrÿche', 'jhat-xUQ6dw'),
  ('prog metal', 'Eyes of a Stranger', 'Queensrÿche', 'c7cs5IMo14Q'),
  ('prog metal', 'Empire', 'Queensrÿche', NULL),
  ('prog metal', 'Jet City Woman', 'Queensrÿche', NULL),
  ('prog metal', 'I Don''t Believe in Love', 'Queensrÿche', NULL),
  ('prog metal', 'Queen of the Reich', 'Queensrÿche', NULL),
  ('prog metal', 'Take Hold of the Flame', 'Queensrÿche', NULL),
  ('prog metal', 'Operation: Mindcrime', 'Queensrÿche', NULL),
  ('prog metal', 'Best I Can', 'Queensrÿche', NULL),
  ('prog metal', 'Sober', 'Tool', 'nspxAG12Cpc'),
  ('prog metal', 'Schism', 'Tool', NULL),
  ('prog metal', 'Forty Six & 2', 'Tool', NULL),
  ('prog metal', 'Prison Sex', 'Tool', NULL),
  ('prog metal', 'Stinkfist', 'Tool', NULL),
  ('prog metal', 'Ænema', 'Tool', NULL),
  ('prog metal', 'The Pot', 'Tool', NULL),
  ('prog metal', 'Parabola', 'Tool', NULL),
  ('prog metal', 'Harvest', 'Opeth', 'lf7xORUJskc'),
  ('prog metal', 'Windowpane', 'Opeth', NULL),
  ('prog metal', 'Burden', 'Opeth', NULL),
  ('prog metal', 'In My Time of Need', 'Opeth', NULL),
  ('prog metal', 'Hope Leaves', 'Opeth', NULL),
  ('prog metal', 'Coil', 'Opeth', NULL),
  ('prog metal', 'Show Yourself', 'Mastodon', NULL),
  ('prog metal', 'The Motherload', 'Mastodon', NULL),
  ('prog metal', 'Curl of the Burl', 'Mastodon', NULL),
  ('prog metal', 'Oblivion', 'Mastodon', NULL),
  ('prog metal', 'Silvera', 'Gojira', NULL),
  ('prog metal', 'Stranded', 'Gojira', NULL),
  ('prog metal', 'L''enfant sauvage', 'Gojira', NULL),
  ('prog metal', 'Another World', 'Gojira', NULL),
  ('prog metal', 'Conceiving You', 'Riverside', NULL),
  ('prog metal', 'Panic Room', 'Riverside', NULL),
  ('prog metal', 'Ashes', 'Pain of Salvation', NULL),
  ('prog metal', 'Sisters', 'Pain of Salvation', NULL),
  ('prog metal', 'From the Flame', 'Leprous', NULL),
  ('prog metal', 'Below', 'Leprous', NULL),
  ('prog metal', 'Edge of Thorns', 'Savatage', NULL),
  ('prog metal', 'Believe', 'Savatage', NULL),
  ('prog metal', 'Gutter Ballet', 'Savatage', NULL),
  ('prog metal', 'Hall of the Mountain King', 'Savatage', NULL),
  ('prog metal', 'Without You', 'Symphony X', NULL),
  ('prog metal', 'Through Different Eyes', 'Fates Warning', NULL),
  ('prog metal', 'Eye to Eye', 'Fates Warning', NULL),
  ('prog metal', 'A Touch of Blessing', 'Evergrey', NULL),
  ('prog metal', 'King of Errors', 'Evergrey', NULL),
  ('power metal', 'Hearts on Fire', 'HammerFall', 'vAtBVRFD_Zg'),
  ('power metal', 'Let the Hammer Fall', 'HammerFall', NULL),
  ('power metal', 'Renegade', 'HammerFall', NULL),
  ('power metal', 'Blood Bound', 'HammerFall', NULL),
  ('power metal', 'Last Man Standing', 'HammerFall', NULL),
  ('power metal', 'Any Means Necessary', 'HammerFall', NULL),
  ('power metal', 'Glory to the Brave', 'HammerFall', NULL),
  ('power metal', 'I Want Out', 'Helloween', 'FjV8SHjHvHk'),
  ('power metal', 'Future World', 'Helloween', NULL),
  ('power metal', 'Dr. Stein', 'Helloween', NULL),
  ('power metal', 'If I Could Fly', 'Helloween', NULL),
  ('power metal', 'Power', 'Helloween', NULL),
  ('power metal', 'Forever and One (Neverland)', 'Helloween', NULL),
  ('power metal', 'A Tale That Wasn''t Right', 'Helloween', NULL),
  ('power metal', 'Perfect Gentleman', 'Helloween', NULL),
  ('power metal', 'Hunting High and Low', 'Stratovarius', 'kG4uQ6Tk7fY'),
  ('power metal', 'Black Diamond', 'Stratovarius', NULL),
  ('power metal', 'Forever', 'Stratovarius', NULL),
  ('power metal', 'Eagleheart', 'Stratovarius', NULL),
  ('power metal', 'The Kiss of Judas', 'Stratovarius', NULL),
  ('power metal', 'Coming Home', 'Stratovarius', NULL),
  ('power metal', 'Unbreakable', 'Stratovarius', NULL),
  ('power metal', 'The Bard''s Song', 'Blind Guardian', 'n63UbX5kzAc'),
  ('power metal', 'Valhalla', 'Blind Guardian', NULL),
  ('power metal', 'Mirror Mirror', 'Blind Guardian', NULL),
  ('power metal', 'Nightfall', 'Blind Guardian', NULL),
  ('power metal', 'Bright Eyes', 'Blind Guardian', NULL),
  ('power metal', 'Primo Victoria', 'Sabaton', 'KVxTJ9Xb9Ec'),
  ('power metal', 'Ghost Division', 'Sabaton', NULL),
  ('power metal', 'Carolus Rex', 'Sabaton', NULL),
  ('power metal', 'Swedish Pagans', 'Sabaton', NULL),
  ('power metal', 'The Art of War', 'Sabaton', NULL),
  ('power metal', 'To Hell and Back', 'Sabaton', NULL),
  ('power metal', 'Bismarck', 'Sabaton', NULL),
  ('power metal', 'Resist and Bite', 'Sabaton', NULL),
  ('power metal', 'Night Witches', 'Sabaton', NULL),
  ('power metal', 'We Drink Your Blood', 'Powerwolf', 'GpxFUo7oxWM'),
  ('power metal', 'Army of the Night', 'Powerwolf', NULL),
  ('power metal', 'Amen & Attack', 'Powerwolf', NULL),
  ('power metal', 'Demons Are a Girl''s Best Friend', 'Powerwolf', NULL),
  ('power metal', 'Resurrection by Erection', 'Powerwolf', NULL),
  ('power metal', 'Sanctified with Dynamite', 'Powerwolf', NULL),
  ('power metal', 'Incense & Iron', 'Powerwolf', NULL),
  ('power metal', 'Armata Strigoi', 'Powerwolf', NULL),
  ('power metal', 'Lavatory Love Machine', 'Edguy', NULL),
  ('power metal', 'King of Fools', 'Edguy', NULL),
  ('power metal', 'Vain Glory Opera', 'Edguy', NULL),
  ('power metal', 'Superheroes', 'Edguy', NULL),
  ('power metal', 'Tears of a Mandrake', 'Edguy', NULL),
  ('power metal', 'Farewell', 'Avantasia', NULL),
  ('power metal', 'Dying for an Angel', 'Avantasia', NULL),
  ('power metal', 'Lost in Space', 'Avantasia', NULL),
  ('power metal', 'Reach Out for the Light', 'Avantasia', NULL),
  ('power metal', 'The Story Ain''t Over', 'Avantasia', NULL),
  ('power metal', 'FullMoon', 'Sonata Arctica', NULL),
  ('power metal', 'Tallulah', 'Sonata Arctica', NULL),
  ('power metal', 'Shy', 'Sonata Arctica', NULL),
  ('power metal', 'Replica', 'Sonata Arctica', NULL),
  ('power metal', 'Paid in Full', 'Sonata Arctica', NULL),
  ('power metal', 'Send Me a Sign', 'Gamma Ray', NULL),
  ('power metal', 'Rebellion in Dreamland', 'Gamma Ray', NULL),
  ('power metal', 'Heaven Can Wait', 'Gamma Ray', NULL),
  ('power metal', 'Nemo', 'Nightwish', NULL),
  ('power metal', 'Over the Hills and Far Away', 'Nightwish', NULL),
  ('power metal', 'Wish I Had an Angel', 'Nightwish', NULL),
  ('power metal', 'Sleeping Sun', 'Nightwish', NULL),
  ('power metal', 'Amaranth', 'Nightwish', NULL),
  ('power metal', 'Forever', 'Kamelot', NULL),
  ('power metal', 'Karma', 'Kamelot', NULL),
  ('power metal', 'The Haunting (Somewhere in Time)', 'Kamelot', NULL),
  ('power metal', 'Rebirth', 'Angra', NULL),
  ('power metal', 'Heroes of Sand', 'Angra', NULL),
  ('power metal', 'Make Believe', 'Angra', NULL),
  ('power metal', 'Warriors of the World United', 'Manowar', NULL),
  ('power metal', 'Heart of Steel', 'Manowar', NULL),
  ('power metal', 'Fighting the World', 'Manowar', NULL),
  ('power metal', 'Kings of Metal', 'Manowar', NULL),
  ('power metal', 'Hail and Kill', 'Manowar', NULL),
  ('power metal', 'Battle Hymn', 'Manowar', NULL),
  ('power metal', 'Master of the Wind', 'Manowar', NULL),
  ('power metal', 'Wings of Destiny', 'Rhapsody', NULL),
  ('power metal', 'Lamento eroico', 'Rhapsody', NULL),
  ('power metal', 'Metal Is Forever', 'Primal Fear', NULL),
  ('power metal', 'Rebellion (The Clans Are Marching)', 'Grave Digger', NULL),
  ('power metal', 'Heavy Metal Breakdown', 'Grave Digger', NULL),
  ('power metal', 'Warriors', 'Freedom Call', NULL),
  ('power metal', 'Land of Light', 'Freedom Call', NULL),
  ('power metal', 'Trail of Broken Hearts', 'DragonForce', NULL);
INSERT INTO mister_x_tastes (artist) SELECT DISTINCT lower(artist) FROM mister_x_repertoire ON CONFLICT DO NOTHING;

-- Il suo umore: finché non cambia, il giudizio su un brano resta lo stesso.
CREATE TABLE mister_x_mood (
  one  boolean PRIMARY KEY DEFAULT true CHECK (one),
  seed text NOT NULL
);
INSERT INTO mister_x_mood (seed) VALUES (md5(random()::text));

-- Rifà i suoi voti: dà da 10 in giù ai brani che preferisce, senza ripetere un voto, come tutti.
-- Il giudizio su un brano dipende dall'umore, da titolo e autore: un po' di gusto personale, più un aiuto ai suoi generi.
CREATE FUNCTION mister_x_votes() RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  me bigint := (SELECT id FROM users WHERE email = 'mister-x@virtuale.invalid');
BEGIN
  IF me IS NULL THEN RETURN; END IF;
  DELETE FROM votes WHERE user_id = me;
  INSERT INTO votes (user_id, song_id, value)
  SELECT me, id, 11 - place
  FROM (
    SELECT s.id, row_number() OVER (ORDER BY
      ('x' || substr(md5(m.seed || lower(s.title) || '|' || lower(s.artist)), 1, 6))::bit(24)::int / 16777216.0
        + CASE WHEN EXISTS (SELECT 1 FROM mister_x_tastes t WHERE t.artist = lower(s.artist)) THEN 0.4 ELSE 0 END
      DESC, s.id) AS place
    FROM songs s CROSS JOIN mister_x_mood m
  ) ranked
  WHERE place <= 10;
END $$;

-- Rivota ogni volta che cambia l'elenco. Il blocco preso prima mette in fila le modifiche contemporanee.
CREATE FUNCTION mister_x_wait() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(727275);
  RETURN NULL;
END $$;
CREATE FUNCTION mister_x_revote() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM mister_x_votes();
  RETURN NULL;
END $$;
CREATE TRIGGER mister_x_wait BEFORE INSERT OR DELETE ON songs FOR EACH STATEMENT EXECUTE FUNCTION mister_x_wait();
CREATE TRIGGER mister_x_revote AFTER INSERT OR DELETE ON songs FOR EACH STATEMENT EXECUTE FUNCTION mister_x_revote();

-- Ricomincia da capo: cambia umore, toglie le sue canzoni e ne pesca altre 7, un po' per genere.
-- Quelle di prima e quelle già proposte dagli altri restano fuori. I voti li rifanno i trigger.
CREATE FUNCTION mister_x_choose() RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  me bigint := (SELECT id FROM users WHERE email = 'mister-x@virtuale.invalid');
  before text[];
BEGIN
  IF me IS NULL THEN RETURN; END IF;
  PERFORM pg_advisory_xact_lock(727275);
  before := ARRAY(SELECT title || '|' || artist FROM songs WHERE added_by = me);
  UPDATE mister_x_mood SET seed = md5(random()::text);
  DELETE FROM songs WHERE added_by = me;
  INSERT INTO songs (added_by, title, artist, youtube_video_id)
  SELECT me, title, artist, youtube_video_id
  FROM (
    SELECT r.*, row_number() OVER (PARTITION BY r.genre ORDER BY random()) AS turn
    FROM mister_x_repertoire r
    WHERE r.title || '|' || r.artist <> ALL (before)
      AND NOT EXISTS (
        SELECT 1 FROM songs s
        WHERE s.youtube_video_id = r.youtube_video_id
          OR (lower(s.title) = lower(r.title) AND lower(s.artist) = lower(r.artist))
      )
  ) available
  ORDER BY turn, random()
  LIMIT 7
  ON CONFLICT DO NOTHING;
END $$;

SELECT mister_x_choose();
