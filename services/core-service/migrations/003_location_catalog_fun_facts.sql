CREATE TABLE IF NOT EXISTS location_catalog_fun_facts (
    location_id TEXT PRIMARY KEY REFERENCES locations(id),
    fact_id     TEXT NOT NULL,
    fact_en     TEXT NOT NULL,
    source_url  TEXT NOT NULL
);
