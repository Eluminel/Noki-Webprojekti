VISIBLE_BUTTONS = {"wheel_01", "wheel_02"}
BUTTONS_WITH_STEERING = VISIBLE_BUTTONS | {"steering_wheel"}
ALL_BUTTONS = BUTTONS_WITH_STEERING | {"wheel_03", "wheel_04"}
ALL_PARTS = ALL_BUTTONS | {"axle"}

CHECKPOINTS = {
    "intro":            ("workshop", set()),
    "briefing":         ("workshop", set()),
    "search_buttons":   ("warehouse", VISIBLE_BUTTONS),
    "safe_keypad":      ("warehouse", VISIBLE_BUTTONS),
    "safe_open":        ("warehouse", VISIBLE_BUTTONS),
    "search_drawer":    ("warehouse", BUTTONS_WITH_STEERING),
    "search_papers":    ("warehouse", ALL_BUTTONS),
    "papers_moved":     ("warehouse", ALL_BUTTONS),
    "ready_to_return":  ("warehouse", ALL_PARTS),
    "return_dialogue":  ("workshop", ALL_PARTS),
    "give_clip":        ("workshop", ALL_PARTS),
    "assemble_wheels":  ("workshop", ALL_PARTS),
    "car_complete":     ("workshop", ALL_PARTS),
    "finished":         ("workshop", ALL_PARTS),
}


class InvalidProgress(ValueError):
    pass


def valid_code(code):
    return isinstance(code, str) and len(code) == 5 and code.isascii() and code.isdigit()


def _item_set(values, field):
    if not isinstance(values, list) or any(type(value) is not int for value in values):
        raise InvalidProgress(f"{field} must be a list of integer item IDs")
    item_ids = set(values)
    if len(item_ids) != len(values):
        raise InvalidProgress(f"{field} contains a duplicate item ID")
    return item_ids


def _validate_exploration(progress, found, installed):
    step = progress.get("story_step")
    if progress["current_location"] != "warehouse" or step not in ("explore", "ready_to_return"):
        raise InvalidProgress("Exploration flags belong to explore or ready_to_return in the warehouse")
    for field in ("safe_unlocked", "papers_moved"):
        if not isinstance(progress.get(field), bool):
            raise InvalidProgress(f"{field} must be a boolean")
    if installed:
        raise InvalidProgress("No parts can be installed in the warehouse")
    if "steering_wheel" in found and not progress["safe_unlocked"]:
        raise InvalidProgress("Unlock the safe before collecting the steering wheel")
    if "axle" in found and not progress["papers_moved"]:
        raise InvalidProgress("Move the papers before collecting the paperclip")
    if step == "explore" and not found < ALL_PARTS:
        raise InvalidProgress("explore requires an incomplete set of workshop parts")
    if step == "ready_to_return" and found != ALL_PARTS:
        raise InvalidProgress("Collect all six parts before returning")


def validate_progress(progress, catalog):
    if not valid_code(progress.get("code")):
        raise InvalidProgress("code must be a five-digit string")
    location = progress.get("current_location")
    if not isinstance(location, str) or not location.strip():
        raise InvalidProgress("current_location must be a non-empty string")

    collected = _item_set(progress.get("item_ids"), "item_ids")
    installed = _item_set(progress.get("installed_item_ids", []), "installed_item_ids")
    if not collected.issubset(catalog):
        raise InvalidProgress("item_ids contains an unknown item ID")
    if not installed.issubset(collected):
        raise InvalidProgress("Installed parts must also appear in item_ids")

    step = progress.get("story_step")
    found = {catalog[item] for item in collected}
    if step == "explore" or "safe_unlocked" in progress or "papers_moved" in progress:
        _validate_exploration(progress, found, installed)
        return
    if step is None:
        if installed:
            raise InvalidProgress("story_step is required for installed parts")
        return
    if not isinstance(step, str) or step not in CHECKPOINTS:
        raise InvalidProgress("Unknown story_step")
    expected_location, expected_parts = CHECKPOINTS[step]
    if location != expected_location:
        raise InvalidProgress(f"{step} belongs to {expected_location}")

    if step == "search_buttons":
        if not found.issubset(VISIBLE_BUTTONS):
            raise InvalidProgress("Only visible buttons can be collected at this step")
    elif found != expected_parts:
        raise InvalidProgress(f"Collected parts do not match {step}")

    fitted = {catalog[item] for item in installed}
    if step in {"car_complete", "finished"}:
        if fitted != ALL_PARTS:
            raise InvalidProgress("The finished car requires all six parts to be installed")
    elif step == "assemble_wheels":
        if "axle" not in fitted or fitted == ALL_PARTS:
            raise InvalidProgress("Assembly requires the axle and at least one uninstalled part")
    elif fitted:
        raise InvalidProgress(f"No parts can be installed at {step}")
