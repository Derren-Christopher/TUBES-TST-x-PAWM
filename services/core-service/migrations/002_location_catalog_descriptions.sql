CREATE TABLE IF NOT EXISTS location_catalog_descriptions (
    location_id    TEXT PRIMARY KEY REFERENCES locations(id),
    description_id TEXT NOT NULL,
    description_en TEXT NOT NULL
);
