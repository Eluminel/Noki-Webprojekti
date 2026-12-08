const safe = document.querySelector("#safe");
const firstSlot = document.querySelector("#slot1");

let safeOpened = false;

safe.addEventListener("click", function () {
    //kassakaapin voi avata vain kerran.
    if (safeOpened) {
        return;
    }

    const code = prompt("Anna kassakaapin koodi:");

    if (code === null) {
        return;
    }

    if (code === "4697") {
        //lisätään iso nappi ensimmäiseen paikkaan.
        const buttonImage = document.createElement("img");
        buttonImage.src = "images/button_slots.png";
        buttonImage.alt = "nappi";

        firstSlot.replaceChildren(buttonImage);
        safeOpened = true;
    } else {
        alert("Väärä koodi. Yritä uudelleen.");
    }
});


const buttonIconPath = "images/button_slots.png";
const clipIconPath = "images/paperclip_slots.png";

//lisätään kuva valittuun repun paikkaan
function addToInventory(slotId, imagePath, imageAlt) {
    const slot = document.getElementById(slotId);
    const image = document.createElement("img");

    image.src = imagePath;
    image.alt = imageAlt;

    slot.replaceChildren(image);
}


//lipaston päällä olevat napit
const buttonsArea = document.querySelector("#buttons");
const buttonsLayer = document.querySelector("#buttons-layer");

let buttonsCollected = false;

buttonsArea.addEventListener("click", function () {
    if (buttonsCollected) {
        return;
    }

    addToInventory("slot2", buttonIconPath, "nappi");
    addToInventory("slot3", buttonIconPath, " nappi");

    buttonsLayer.hidden = true;
    buttonsArea.hidden = true;
    buttonsCollected = true;
});


//laatikossa olevat napit
const drawerArea = document.querySelector("#drawer");

let drawerCollected = false;

drawerArea.addEventListener("click", function () {
    if (drawerCollected) {
        return;
    }

    addToInventory("slot4", buttonIconPath, "Pieni nappi");
    addToInventory("slot5", buttonIconPath, "Pieni nappi");

    drawerCollected = true;
});


//paperit ja niiden alla oleva paperiliitin
const paperArea = document.querySelector("#paper");
const paperLayer = document.querySelector("#paper-layer");
const clipLayer = document.querySelector("#paperclip-layer");
const clipArea = document.querySelector("#paperclip");

let paperMoved = false;
let clipCollected = false;

clipArea.hidden = true;

paperArea.addEventListener("click", function () {
    paperLayer.hidden = true;
    paperArea.hidden = true;
    paperMoved = true;
    clipArea.hidden = false;
});

clipArea.addEventListener("click", function () {
    if (!paperMoved || clipCollected) {
        return;
    }

    //otetaan paperiliitin reppuun
    addToInventory("slot6", "images/paperiliitin.png", "Paperiliitin");

    clipLayer.hidden = true;
    clipArea.hidden = true;
    clipCollected = true;
});