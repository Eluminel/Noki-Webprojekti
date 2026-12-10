import secrets
import sqlite3
from contextlib import closing
from pathlib import Path

from .progress import validate_progress


DATABASE_PATH = Path(__file__).with_name("saves.db")
SAVE_CODE_COUNT = 100_000


class SaveConflict(Exception):
    pass


def get_connection():
    db = sqlite3.connect(DATABASE_PATH)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db


def init_database():
    schema = Path(__file__).with_name("schema.sql").read_text(encoding="utf-8")
    with closing(get_connection()) as db:
        db.executescript(schema)


def list_items():
    with closing(get_connection()) as db:
        rows = db.execute("SELECT id, label, image_source, assembly_position FROM items ORDER BY id")
        return [dict(row) for row in rows]


def new_game():
    with closing(get_connection()) as db:
        db.execute("BEGIN IMMEDIATE")
        used_codes = {row["code"] for row in db.execute("SELECT code FROM saves")}
        if len(used_codes) >= SAVE_CODE_COUNT:
            raise SaveConflict("No unused five-digit save code is available.")

        number = secrets.randbelow(SAVE_CODE_COUNT)
        while f"{number:05d}" in used_codes:
            number = (number + 1) % SAVE_CODE_COUNT
        code = f"{number:05d}"
        db.execute(
            "INSERT INTO saves (code, current_location, story_step) VALUES (?, 'workshop', 'intro')",
            (code,),
        )
        db.commit()
        return code


def save_game(progress):
    supplied_code = progress.get("code")
    step = progress.get("story_step")
    if step is None and type(supplied_code) is int:
        progress = progress.copy()
        progress["code"] = str(supplied_code)

    with closing(get_connection()) as db:
        db.execute("BEGIN IMMEDIATE")
        catalog = dict(db.execute("SELECT id, assembly_position FROM items"))
        validate_progress(progress, catalog)

        code = progress["code"]
        details = (
            progress["current_location"], step,
            progress.get("safe_unlocked"), progress.get("papers_moved"), code,
        )
        save = db.execute("SELECT id, story_step FROM saves WHERE code = ?", (code,)).fetchone()
        if save is None:
            result = db.execute(
                """INSERT INTO saves (current_location, story_step, safe_unlocked, papers_moved, code)
                   VALUES (?, ?, ?, ?, ?)""",
                details,
            )
            save_id = result.lastrowid
        else:
            if step is None and save["story_step"] is not None:
                raise SaveConflict("This save already has a story_step. Send a complete snapshot.")
            save_id = save["id"]
            db.execute(
                """UPDATE saves SET current_location = ?, story_step = ?, safe_unlocked = ?,
                       papers_moved = ?, save_time = CURRENT_TIMESTAMP
                   WHERE code = ?""",
                details,
            )

        installed = progress.get("installed_item_ids", [])
        db.execute("DELETE FROM saves_items WHERE save_id = ?", (save_id,))
        for item_id in progress["item_ids"]:
            status = "installed" if item_id in installed else "inventory"
            db.execute(
                "INSERT INTO saves_items (save_id, item_id, status) VALUES (?, ?, ?)",
                (save_id, item_id, status),
            )
        db.commit()
    return supplied_code


def confirm_save(code):
    with closing(get_connection()) as db:
        result = db.execute("UPDATE saves SET save_time = CURRENT_TIMESTAMP WHERE code = ?", (code,))
        db.commit()
        return result.rowcount == 1


def load_game(code):
    with closing(get_connection()) as db:
        db.execute("BEGIN")
        save = db.execute("SELECT * FROM saves WHERE code = ?", (code,)).fetchone()
        if save is None:
            return None

        progress = {
            "code": save["code"],
            "current_location": save["current_location"],
            "story_step": save["story_step"],
            "save_time": save["save_time"],
            "item_ids": [],
            "installed_item_ids": [],
        }
        if save["safe_unlocked"] is not None:
            progress["safe_unlocked"] = bool(save["safe_unlocked"])
            progress["papers_moved"] = bool(save["papers_moved"])

        items = db.execute(
            "SELECT item_id, status FROM saves_items WHERE save_id = ? ORDER BY item_id",
            (save["id"],),
        )
        for item in items:
            progress["item_ids"].append(item["item_id"])
            if item["status"] == "installed":
                progress["installed_item_ids"].append(item["item_id"])
        return progress
