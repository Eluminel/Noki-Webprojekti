"use strict";

const safe = document.querySelector("#safe");


const buttonIconPath = "images/button_slots.png";
const clipIconPath = "images/paperiliitin.png";

const buttonsArea = document.querySelector("#buttons");
const buttonsLayer = document.querySelector("#buttons-layer");

const drawerArea = document.querySelector("#drawer");

const paperArea = document.querySelector("#paper");
const paperLayer = document.querySelector("#paper-layer");
const clipLayer = document.querySelector("#paperclip-layer");
const clipArea = document.querySelector("#paperclip");

let saving = true;

clipArea.hidden = true;

// lisätään kuva valittuun repun paikkaan
function addToInventory(slotId, imagePath, imageAlt) {
    const slot = document.getElementById(slotId);
    const image = document.createElement("img");

    image.src = imagePath;
    image.alt = imageAlt;

    slot.replaceChildren(image);
}




// palautetaan kerätyt esineet reppuun backendista saatujen id-arvojen perusteella.
// includes() tarkistaa, löytyykö tietty arvo listasta
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes

function updateStorage() {

    for (let i = 1; i <= 6; i++) {
        document.getElementById("slot" + i).replaceChildren();
    }

    if (item_ids.includes(1)) {
        addToInventory("slot1", buttonIconPath, "Iso nappi");
    }

    if (item_ids.includes(2)) {
        addToInventory("slot2", buttonIconPath, "Nappi");
    }

    if (item_ids.includes(3)) {
        addToInventory("slot3", buttonIconPath, "Nappi");
    }

    if (item_ids.includes(4)) {
        addToInventory("slot4", buttonIconPath, "Pieni nappi");
    }

    if (item_ids.includes(5)) {
        addToInventory("slot5", buttonIconPath, "Pieni nappi");
    }

    if (item_ids.includes(6)) {
        addToInventory("slot6", clipIconPath, "Paperiliitin");
    }






    const buttonsCollected = item_ids.includes(2) && item_ids.includes(3);

    buttonsLayer.hidden = buttonsCollected;
    buttonsArea.hidden = buttonsCollected;

    const paperMoved = story_step === "papers_moved" || story_step === "ready_to_return";

    paperLayer.hidden = paperMoved;
    paperArea.hidden = paperMoved;

    const clipCollected = item_ids.includes(6);

    clipLayer.hidden = clipCollected;
    clipArea.hidden = !paperMoved || clipCollected;
}





// ladataan pelin nykyinen tila ennen kuin pelaaja voi jatkaa peliä.
// async ja await:
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function

async function initStorage() {
    try {
        await loadGame();
        updateStorage();
        saving = false;
    } catch (error) {
        console.error("Pelin lataaminen epäonnistui:", error);
    }
}





// päivitetään tarinan vaihe ja kerätyt esineet.
// tallennetaan koko pelin tila api.js-tiedoston saveGame-funktion avulla.

async function updateProgress(newStep, newItems = []) {

    saving = true;

    const previousStep = story_step;
    const previousItems = item_ids.slice();

    try {

        story_step = newStep;

        for (const item of newItems) {
            if (!item_ids.includes(item)) {
                item_ids.push(item);
            }
        }

        await saveGame();

        updateStorage();

        return true;

    } catch (error) {

        // palautetaan vanhat arvot, jos tallennus epäonnistuu.
        story_step = previousStep;
        item_ids = previousItems;

        console.error("Tallennus epäonnistui:", error);

        return false;

    } finally {
        saving = false;
    }
}


// lipaston päällä olevat napit
buttonsArea.addEventListener("click", async function () {

    if (saving === true || story_step !== "search_buttons") {
        return;
    }

    await updateProgress("safe_keypad", [2, 3]);

});







// kassakaapin voi avata vain kerran.
safe.addEventListener("click", async function () {

    if (saving === true || item_ids.includes(1)) {
        return;
    }

    if (story_step === "safe_keypad") {

        const code = prompt("Anna kassakaapin koodi:");

        if (code === null) {
            return;
        }

        if (code === "4697") {

            const success = await updateProgress("safe_open");

            if (success === false) {
                return;
            }

        } else {
            alert("Väärä koodi. Yritä uudelleen.");
            return;
        }
    }

    if (story_step === "safe_open") {

        // lisätään iso nappi ensimmäiseen paikkaan.
        await updateProgress("search_drawer", [1]);
    }

});


// laatikossa olevat napit
drawerArea.addEventListener("click", async function () {

    if (saving === true || story_step !== "search_drawer") {
        return;
    }

    await updateProgress("search_papers", [4, 5]);

});


// paperit ja niiden alla oleva paperiliitin
paperArea.addEventListener("click", async function () {

    if (saving === true || story_step !== "search_papers") {
        return;
    }

    await updateProgress("papers_moved");

});


clipArea.addEventListener("click", async function () {

    if (saving === true || story_step !== "papers_moved") {
        return;
    }

    // otetaan paperiliitin reppuun
    await updateProgress("ready_to_return", [6]);

});


initStorage();