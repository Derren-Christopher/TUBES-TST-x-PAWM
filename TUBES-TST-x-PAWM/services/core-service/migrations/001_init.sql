-- LokaCerita core-service — skema awal (mengikuti LokaCerita_ERD.md)
-- Waktu disimpan sebagai teks ISO 8601 UTC, contoh 2026-11-21T03:00:00Z.
-- Boolean disimpan sebagai INTEGER 0 atau 1.

-- ===== Konten Lokasi =====
CREATE TABLE cities (
    id                    TEXT PRIMARY KEY,
    name                  TEXT NOT NULL,
    special_tier_enabled  INTEGER NOT NULL DEFAULT 0 CHECK (special_tier_enabled IN (0, 1))
);

CREATE TABLE locations (
    id            TEXT PRIMARY KEY,
    city_id       TEXT NOT NULL REFERENCES cities(id),
    name_id       TEXT NOT NULL,
    name_en       TEXT NOT NULL,
    address       TEXT NOT NULL,
    category      TEXT NOT NULL CHECK (category IN ('history', 'culture', 'local_legend', 'culinary')),
    latitude      REAL NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude     REAL NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    is_published  INTEGER NOT NULL DEFAULT 0 CHECK (is_published IN (0, 1))
);
CREATE INDEX idx_locations_city ON locations(city_id);

CREATE TABLE stories (
    id           TEXT PRIMARY KEY,
    location_id  TEXT NOT NULL UNIQUE REFERENCES locations(id),
    label        TEXT NOT NULL CHECK (label IN ('historical_fact', 'legend'))
);

CREATE TABLE story_translations (
    story_id  TEXT NOT NULL REFERENCES stories(id),
    lang      TEXT NOT NULL CHECK (lang IN ('id', 'en')),
    title     TEXT NOT NULL,
    body      TEXT NOT NULL,
    PRIMARY KEY (story_id, lang)
);

CREATE TABLE story_sources (
    id        TEXT PRIMARY KEY,
    story_id  TEXT NOT NULL REFERENCES stories(id),
    citation  TEXT NOT NULL,
    url       TEXT
);
CREATE INDEX idx_story_sources_story ON story_sources(story_id);

CREATE TABLE story_media (
    id        TEXT PRIMARY KEY,
    story_id  TEXT NOT NULL REFERENCES stories(id),
    kind      TEXT NOT NULL CHECK (kind IN ('photo', 'audio')),
    url       TEXT NOT NULL,
    lang      TEXT CHECK (lang IS NULL OR lang IN ('id', 'en'))
);
CREATE INDEX idx_story_media_story ON story_media(story_id);

-- ===== Deteksi Area =====
CREATE TABLE geofences (
    location_id  TEXT PRIMARY KEY REFERENCES locations(id),
    radius_m     INTEGER NOT NULL DEFAULT 100 CHECK (radius_m > 0)
);

-- ===== Pembelajaran =====
CREATE TABLE missions (
    id              TEXT PRIMARY KEY,
    city_id         TEXT NOT NULL REFERENCES cities(id),
    title_id        TEXT NOT NULL,
    title_en        TEXT NOT NULL,
    description_id  TEXT NOT NULL,
    description_en  TEXT NOT NULL,
    cover_url       TEXT,
    kind            TEXT NOT NULL CHECK (kind IN ('core', 'secret')),
    is_published    INTEGER NOT NULL DEFAULT 0 CHECK (is_published IN (0, 1))
);
CREATE INDEX idx_missions_city ON missions(city_id);

CREATE TABLE mission_steps (
    id           TEXT PRIMARY KEY,
    mission_id   TEXT NOT NULL REFERENCES missions(id),
    location_id  TEXT NOT NULL REFERENCES locations(id),
    position     INTEGER NOT NULL CHECK (position >= 1),
    UNIQUE (mission_id, position),
    UNIQUE (mission_id, location_id)
);
CREATE INDEX idx_mission_steps_location ON mission_steps(location_id);

CREATE TABLE quizzes (
    id               TEXT PRIMARY KEY,
    mission_step_id  TEXT NOT NULL UNIQUE REFERENCES mission_steps(id),
    pass_percent     INTEGER NOT NULL CHECK (pass_percent BETWEEN 1 AND 100),
    xp_reward        INTEGER NOT NULL DEFAULT 0 CHECK (xp_reward >= 0)
);

CREATE TABLE quiz_questions (
    id         TEXT PRIMARY KEY,
    quiz_id    TEXT NOT NULL REFERENCES quizzes(id),
    position   INTEGER NOT NULL CHECK (position >= 1),
    kind       TEXT NOT NULL CHECK (kind IN ('multiple_choice', 'true_false')),
    prompt_id  TEXT NOT NULL,
    prompt_en  TEXT NOT NULL,
    UNIQUE (quiz_id, position)
);

CREATE TABLE quiz_options (
    id           TEXT PRIMARY KEY,
    question_id  TEXT NOT NULL REFERENCES quiz_questions(id),
    position     INTEGER NOT NULL CHECK (position >= 1),
    label_id     TEXT NOT NULL,
    label_en     TEXT NOT NULL,
    is_correct   INTEGER NOT NULL DEFAULT 0 CHECK (is_correct IN (0, 1)),
    UNIQUE (question_id, position)
);

-- ===== Akun =====
CREATE TABLE user_accounts (
    id             TEXT PRIMARY KEY,
    name           TEXT NOT NULL,
    email          TEXT NOT NULL UNIQUE,
    password_hash  TEXT NOT NULL,
    created_at     TEXT NOT NULL
);

-- ===== Check-in, percobaan, penyelesaian =====
CREATE TABLE check_ins (
    id               TEXT PRIMARY KEY,
    user_id          TEXT NOT NULL REFERENCES user_accounts(id),
    mission_step_id  TEXT NOT NULL REFERENCES mission_steps(id),
    verified_at      TEXT NOT NULL,
    expires_at       TEXT NOT NULL
);
CREATE INDEX idx_check_ins_user ON check_ins(user_id);

CREATE TABLE quiz_attempts (
    id                 TEXT PRIMARY KEY,
    user_id            TEXT NOT NULL REFERENCES user_accounts(id),
    check_in_id        TEXT NOT NULL REFERENCES check_ins(id),
    quiz_id            TEXT NOT NULL REFERENCES quizzes(id),
    client_attempt_id  TEXT NOT NULL,
    request_hash       TEXT NOT NULL,
    correct_count      INTEGER NOT NULL,
    question_count     INTEGER NOT NULL CHECK (question_count > 0),
    score_percent      REAL NOT NULL,
    passed             INTEGER NOT NULL CHECK (passed IN (0, 1)),
    response_json      TEXT NOT NULL,
    submitted_at       TEXT NOT NULL,
    CHECK (correct_count >= 0 AND correct_count <= question_count),
    UNIQUE (user_id, client_attempt_id)
);
CREATE INDEX idx_quiz_attempts_user_quiz ON quiz_attempts(user_id, quiz_id);

CREATE TABLE step_completions (
    id               TEXT PRIMARY KEY,
    user_id          TEXT NOT NULL REFERENCES user_accounts(id),
    mission_step_id  TEXT NOT NULL REFERENCES mission_steps(id),
    quiz_attempt_id  TEXT NOT NULL UNIQUE REFERENCES quiz_attempts(id),
    completed_at     TEXT NOT NULL,
    UNIQUE (user_id, mission_step_id)
);

-- ===== Progres & Gamifikasi =====
CREATE TABLE xp_rewards (
    completion_id  TEXT PRIMARY KEY REFERENCES step_completions(id),
    amount         INTEGER NOT NULL CHECK (amount >= 0)
);

-- ===== Paspor & Koleksi =====
CREATE TABLE passports (
    id       TEXT PRIMARY KEY,
    user_id  TEXT NOT NULL REFERENCES user_accounts(id),
    city_id  TEXT NOT NULL REFERENCES cities(id),
    tier     TEXT NOT NULL DEFAULT 'none' CHECK (tier IN ('none', 'gold', 'special')),
    UNIQUE (user_id, city_id)
);

CREATE TABLE passport_stamps (
    passport_id           TEXT NOT NULL REFERENCES passports(id),
    location_id           TEXT NOT NULL REFERENCES locations(id),
    source_completion_id  TEXT NOT NULL UNIQUE REFERENCES step_completions(id),
    stamped_at            TEXT NOT NULL,
    PRIMARY KEY (passport_id, location_id)
);
