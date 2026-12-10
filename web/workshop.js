"use strict";

const nextButton = document.querySelector("#next-button");
const homeButton = document.querySelector(".home-button");
const storyText = document.querySelector("#story-text");
const errorText = document.querySelector("#workshop-error");
const inventory = document.querySelector("#workshop-inventory");
const carScene = document.querySelector("#car-scene");
const carPicture = document.querySelector("#car-picture");
const installedParts = document.querySelector("#installed-parts");

const scenes = {
    intro: {
        text: storyText.textContent,
        button: "Seuraava",
    },
    briefing: {
        text: "Vanha hiiri: Mutta meiltä puuttuu vielä muutama osa...\n\nVoisitko mennä varastoon ja tuoda viisi nappia ja yhden paperiliittimen? Napeista tehdään pyörät ja ratti, ja paperiliittimestä tehdään akseli.\n\nAi niin! Varastossa on myös kassakaappi. Sen koodi on 4697. Onnea matkaan, Noki!",
        button: "Mene varastoon",
    },
    return_dialogue: {
        text: "Vanha hiiri: Tervetuloa takaisin, Noki! Löysitkö kaikki viisi nappia ja paperiliittimen?",
        button: "Kyllä",
    },
    resume_search: {
        text: "Vanha hiiri: Oletkin jo löytänyt osan tarvikkeista! Hae vielä puuttuvat osat varastosta. Kassakaapin koodi on 4697.",
        button: "Jatka etsintää",
    },
    give_clip: {
        text: "Vanha hiiri: Hienoa! Annatko minulle paperiliittimen? Taivutan siitä autoomme akselin.",
        button: "Anna paperiliitin",
    },
    assemble_wheels: {
        text: "Vanha hiiri: Akseli on paikallaan. Neljästä napista saamme pyörät ja isosta napista ratin. Valitse osa repusta tai vedä se auton päälle.",
    },
    car_complete: {
        text: "Vanha hiiri: Katso, Noki! Auto on valmis. Kiitos avustasi! Nyt saamme tarvikkeet kulkemaan koko hiirikylään.",
        button: "Lopeta",
    },
    finished: {
        text: "Loppu. Noki ja vanha hiiri lähtevät ensimmäiselle ajelulleen.",
        button: "Palaa valikkoon",
    },
};

let loaded = false;
let pendingSave = null;

function canInstall(part) {
    if (!item_ids.includes(part.id) || installed_item_ids.includes(part.id)) return false;
    if (part.position === "axle") return story_step === "give_clip";
    return story_step === "assemble_wheels";
}

function renderInventory() {
    inventory.replaceChildren();
    for (const part of gameParts) {
        const slot = document.createElement("div");
        slot.className = "slot";
        inventory.append(slot);
        if (!item_ids.includes(part.id) || installed_item_ids.includes(part.id)) continue;

        const button = document.createElement("button");
        button.type = "button";
        button.dataset.position = part.position;
        button.disabled = !canInstall(part);
        button.draggable = !button.disabled;
        const icon = document.createElement("img");
        icon.src = part.position === "axle" ? "images/paperiliitin.png" : "images/button_slots.png";
        icon.alt = "";
        icon.draggable = false;
        button.append(icon, part.label);
        button.addEventListener("click", () => installPart(part));
        button.addEventListener("dragstart", event => {
            event.dataTransfer.setData("text/plain", part.position);
        });
        slot.append(button);
    }
}

function renderCar() {
    const assembling = story_step === "assemble_wheels";
    const finishedCar = story_step === "car_complete" || story_step === "finished";
    carScene.hidden = !assembling && !finishedCar;
    document.querySelector("#workshop-picture").hidden = !carScene.hidden;
    installedParts.replaceChildren();
    if (carScene.hidden) return;

    carScene.classList.toggle("finished-car", finishedCar);
    carPicture.src = finishedCar ? "images/workshop-finished.webp" : "images/workshop-assembly.webp";
    carPicture.alt = finishedCar ? "Valmis nappiauto ja iloinen hiiri" : "Nappiauton puinen runko";
    if (finishedCar) return;

    for (const part of gameParts) {
        if (!installed_item_ids.includes(part.id)) continue;
        const marker = document.createElement("span");
        marker.className = "car-part";
        marker.dataset.position = part.position;
        marker.setAttribute("role", "img");
        marker.setAttribute("aria-label", part.position === "axle" ? "Akseli" : part.label);
        installedParts.append(marker);
    }
}

function renderWorkshop() {
    const scene = scenes[story_step];
    if (!scene) return;
    storyText.textContent = scene.text;
    nextButton.hidden = !scene.button;
    nextButton.textContent = scene.button || "";
    nextButton.disabled = false;
    renderInventory();
    renderCar();

    updateItemCounts();
}

function showError(message) {
    errorText.textContent = message;
    errorText.hidden = false;
}

async function initWorkshop() {
    nextButton.disabled = true;
    errorText.hidden = true;
    try {
        await loadScene();
        if (current_location !== "workshop") {
            openSavedLocation();
            return;
        }
        loaded = true;
        renderWorkshop();
    } catch (error) {
        console.error(error);
        showError("Pelin lataaminen epäonnistui.");
        nextButton.textContent = "Yritä uudelleen";
        nextButton.disabled = false;
    }
}

async function saveWorkshop(step, installed = installed_item_ids, location = "workshop") {
    if (!loaded || pendingSave) return;
    errorText.hidden = true;
    nextButton.disabled = true;
    pendingSave = saveGame({ story_step: step, installed_item_ids: installed, current_location: location });
    try {
        await pendingSave;
        story_step = step;
        current_location = location;
        installed_item_ids = installed;
        if (location === "warehouse") {
            openSavedLocation();
        } else {
            renderWorkshop();
        }
    } catch (error) {
        console.error(error);
        showError("Tallennus epäonnistui. Yritä uudelleen.");
    } finally {
        pendingSave = null;
        nextButton.disabled = false;
    }
}

function installPart(part) {
    if (!canInstall(part)) return;
    const installed = [...installed_item_ids, part.id];
    const step = installed.length === gameParts.length ? "car_complete" : "assemble_wheels";
    return saveWorkshop(step, installed);
}

carScene.addEventListener("dragover", event => event.preventDefault());
carScene.addEventListener("drop", event => {
    event.preventDefault();
    const position = event.dataTransfer.getData("text/plain");
    const part = gameParts.find(part => part.position === position);
    if (part) installPart(part);
});

nextButton.addEventListener("click", function () {
    if (!loaded) return initWorkshop();
    switch (story_step) {
        case "intro": return saveWorkshop("briefing");
        case "briefing":
        case "resume_search": return saveWorkshop("explore", [], "warehouse");
        case "return_dialogue": return saveWorkshop("give_clip");
        case "give_clip": return installPart(gameParts.find(part => part.position === "axle"));
        case "car_complete": return saveWorkshop("finished");
        case "finished": window.location.href = "menu.html"; break;
    }
});

homeButton.addEventListener("click", async function () {
    try {
        await pendingSave;
        window.location.href = "home.html";
    } catch {
        // Tallennuksen virhe näkyy työpajassa ja samaa toimintoa voi yrittää uudelleen.
    }
});

initWorkshop();
