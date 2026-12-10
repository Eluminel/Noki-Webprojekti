"use strict";

const homeButton = document.querySelector(".home-button");
const returnButton = document.querySelector("#next-button");
const retryButton = document.querySelector("#retry-load");
const keypad = document.querySelector("#safe-keypad");
const safeButton = document.querySelector("#safe");
const codeInput = document.querySelector("#safe-code");
const errorText = document.querySelector("#storage-error");

let loaded = false;
let pendingAction = null;

function renderStorage() {
    const complete = allPartsFound();
    document.querySelector("#storage-story").textContent = complete
        ? "Noki: Kaikki osat ovat repussa. Palaan työpajaan!"
        : "Noki: Tarvitsen viisi nappia ja paperiliittimen. Mitä tutkisin seuraavaksi?";
    returnButton.disabled = !complete;

    document.querySelector("#wheel-01").hidden = hasPart("wheel_01");
    document.querySelector("#wheel-02").hidden = hasPart("wheel_02");
    safeButton.hidden = safeUnlocked;
    if (safeUnlocked) keypad.hidden = true;
    safeButton.setAttribute("aria-expanded", String(!keypad.hidden));
    document.querySelector("#safe-interior").hidden = !safeUnlocked;
    document.querySelector("#safe-layer").hidden = !safeUnlocked;
    document.querySelector("#steering-wheel").hidden = !safeUnlocked || hasPart("steering_wheel");

    const drawerOpen = hasPart("wheel_03") && hasPart("wheel_04");
    document.querySelector("#drawer-interior").hidden = !drawerOpen;
    document.querySelector("#drawer-layer").hidden = !drawerOpen;
    document.querySelector("#drawer").hidden = drawerOpen;

    document.querySelector("#paper-layer").classList.toggle("shifted", papersMoved);
    document.querySelector("#paper").hidden = papersMoved;
    const clipVisible = papersMoved && !hasPart("axle");
    document.querySelector("#paperclip-layer").hidden = !clipVisible;
    document.querySelector("#paperclip").hidden = !clipVisible;

    gameParts.forEach((part, index) => {
        const slot = document.getElementById("slot" + (index + 1));
        slot.replaceChildren();
        if (!item_ids.includes(part.id)) return;
        const icon = document.createElement("img");
        icon.src = part.position === "axle" ? "images/paperiliitin.png" : "images/button_slots.png";
        icon.alt = part.label;
        icon.dataset.position = part.position;
        slot.append(icon);
    });
    updateItemCounts();
}

function showError(message) {
    errorText.textContent = message;
    errorText.hidden = false;
}

async function initStorage() {
    retryButton.hidden = true;
    errorText.hidden = true;
    try {
        await loadScene();
        if (current_location !== "warehouse") {
            openSavedLocation();
            return;
        }
        keypad.hidden = story_step !== "safe_keypad";
        renderStorage();
        loaded = true;
    } catch (error) {
        console.error(error);
        showError("Pelin lataaminen epäonnistui.");
        retryButton.hidden = false;
    }
}

async function updateWarehouse({ ids = item_ids, unlockSafe = safeUnlocked, movePapers = papersMoved } = {}) {
    const step = allPartsFound(ids) ? "ready_to_return" : "explore";
    await saveGame({ story_step: step, item_ids: ids, safe_unlocked: unlockSafe, papers_moved: movePapers });
    story_step = step;
    item_ids = ids;
    safeUnlocked = unlockSafe;
    papersMoved = movePapers;
    renderStorage();
}

function collect(...positions) {
    const found = new Set(item_ids);
    for (const position of positions) found.add(partId(position));
    return updateWarehouse({ ids: [...found] });
}

// Lukitaan yksi toiminto kerrallaan, jotta valikko voi odottaa sen tallennusta.
function onStorageAction(element, action, eventName = "click") {
    element.addEventListener(eventName, async event => {
        event.preventDefault();
        if (!loaded || pendingAction) return;
        errorText.hidden = true;
        pendingAction = action();
        try {
            await pendingAction;
        } catch (error) {
            console.error(error);
            showError("Tallennus epäonnistui. Yritä uudelleen.");
        } finally {
            pendingAction = null;
        }
    });
}

for (const button of document.querySelectorAll(".scene-button")) {
    onStorageAction(button, () => collect(button.dataset.position));
}

safeButton.addEventListener("click", () => {
    keypad.hidden = false;
    safeButton.setAttribute("aria-expanded", "true");
    codeInput.focus();
});
onStorageAction(keypad, async () => {
    if (codeInput.value !== "4697") {
        showError("Väärä koodi. Yritä uudelleen.");
        codeInput.select();
        return;
    }
    await updateWarehouse({ unlockSafe: true });
    codeInput.value = "";
}, "submit");

onStorageAction(document.querySelector("#drawer"), () => collect("wheel_03", "wheel_04"));
onStorageAction(document.querySelector("#paper"), () => updateWarehouse({ movePapers: true }));
onStorageAction(document.querySelector("#paperclip"), () => collect("axle"));

onStorageAction(returnButton, async () => {
    if (!allPartsFound()) return;
    returnButton.disabled = true;
    homeButton.disabled = true;
    try {
        await saveGame({ current_location: "workshop", story_step: "return_dialogue" });
        window.location.href = "workshop.html";
    } finally {
        homeButton.disabled = false;
        returnButton.disabled = !allPartsFound();
    }
});

homeButton.addEventListener("click", async () => {
    try {
        await pendingAction;
        window.location.href = "home.html";
    } catch {
        // Virhe näkyy varastossa. Pelaaja voi yrittää samaa toimintoa uudelleen.
    }
});

retryButton.addEventListener("click", initStorage);
initStorage();
