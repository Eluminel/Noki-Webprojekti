BEGIN IMMEDIATE;

CREATE TABLE IF NOT EXISTS saves (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE CHECK (code GLOB '[0-9][0-9][0-9][0-9][0-9]'),
    current_location TEXT NOT NULL,
    story_step TEXT,
    safe_unlocked INTEGER CHECK (safe_unlocked IN (0, 1)),
    papers_moved INTEGER CHECK (papers_moved IN (0, 1)),
    save_time TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    label TEXT NOT NULL,
    image_source TEXT NOT NULL,
    assembly_position TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS saves_items (
    save_id INTEGER NOT NULL REFERENCES saves(id) ON DELETE CASCADE,
    item_id INTEGER NOT NULL REFERENCES items(id),
    status TEXT NOT NULL DEFAULT 'inventory' CHECK (status IN ('inventory', 'installed')),
    PRIMARY KEY (save_id, item_id)
);

WITH catalog(label, image_source, assembly_position) AS (
    VALUES
    ('Iso nappi', 'images/button_slots.png', 'steering_wheel'),
    ('Nappi 1', 'images/button_slots.png', 'wheel_01'),
    ('Nappi 2', 'images/button_slots.png', 'wheel_02'),
    ('Pieni nappi 1', 'images/button_slots.png', 'wheel_03'),
    ('Pieni nappi 2', 'images/button_slots.png', 'wheel_04'),
    ('Paperiliitin', 'images/paperiliitin.png', 'axle')
)
INSERT INTO items (label, image_source, assembly_position)
SELECT label, image_source, assembly_position
FROM catalog
WHERE assembly_position NOT IN (SELECT assembly_position FROM items);

COMMIT;
