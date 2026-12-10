// pelin nykyinen tila
let tunnus = localStorage.getItem("tunnus");
let current_location = "workshop";
let story_step = "intro";
let item_ids = [];
let installed_item_ids = [];
let safeUnlocked = false;
let papersMoved = false;
let gameParts = [];

// Paikat ovat samat kaikissa peleissä, mutta tietokannan numerot voivat vaihdella.
const partNames = {
    steering_wheel: "Ratti", wheel_01: "Pyörä 1", wheel_02: "Pyörä 2",
    wheel_03: "Pyörä 3", wheel_04: "Pyörä 4", axle: "Paperiliitin",
};

function partId(position) {
    return gameParts.find(part => part.position === position).id;
}

function hasPart(position, ids = item_ids) {
    return ids.includes(partId(position));
}

function allPartsFound(ids = item_ids) {
    return gameParts.every(part => ids.includes(part.id));
}




//uuden pelin luominen
async function startGame() {
    const response = await fetch("/api/new_game", { method: "POST" });

    //tarkistetaan, onnistuiko pelin luominen
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
    }

    const data = await response.json();

    //otetaan vastaan backendin luoma tunnus
    tunnus = data.code;
    localStorage.setItem("tunnus", tunnus);
    window.location.href = "workshop.html";
}



// Valikossa vahvistetaan viimeisin palvelimella oleva tallennus.
async function confirmSave() {
    if (!tunnus) {
        throw new Error("Pelin tunnus puuttuu");
    }

    const response = await fetch(`/api/saves/${tunnus}/confirm`, { method: "POST" });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
    }
    return response.json();
}

//nykyisen tilan tallentaminen
async function saveGame(changes = {}) {

    //tunnus on olemassa
    if (!tunnus) {
        throw new Error("Pelin tunnus puuttuu");
    }

    const snapshot = { code: tunnus, current_location, story_step, item_ids, installed_item_ids, ...changes };
    if (snapshot.current_location === "warehouse") {
        snapshot.safe_unlocked = changes.safe_unlocked ?? safeUnlocked;
        snapshot.papers_moved = changes.papers_moved ?? papersMoved;
    }

    //nykyinen tila backendille
    const response = await fetch("/api/saves", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(snapshot)
    });



    //onnistuiko tallennus
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
    }

    return response.json();
}




// tallennetun pelin lataaminen
async function loadGame(code = tunnus) {

    // tarkistetaan pelin tunnus
    if (typeof code !== "string" || !/^[0-9]{5}$/.test(code)) {
        throw new Error("Virheellinen pelin tunnus");
    }

    //aetaan tallennetun pelin tiedot backendista
    const response = await fetch(`/api/saves/${code}`, {
        method: "GET"
    });

    //tarkistetan, onnistuiko lataaminen
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
    }

    const data = await response.json();

    //päivitetään pelin tila backendista saaduilla tiedoilla
    tunnus = data.code;
    current_location = data.current_location;
    story_step = data.story_step;
    item_ids = data.item_ids;
    installed_item_ids = data.installed_item_ids;
    if (story_step === null && current_location !== "workshop" && current_location !== "warehouse") {
        current_location = item_ids.length ? "warehouse" : "workshop";
    }

    //tallennetaan pelin tunnus selaimeen
    localStorage.setItem("tunnus", tunnus);

    return data;
}

function openSavedLocation() {
    if (current_location === "workshop") {
        window.location.href = "workshop.html";
    } else if (current_location === "warehouse") {
        window.location.href = "storage.html";
    }
}

async function loadScene() {
    const [response, save] = await Promise.all([fetch("/api/items"), loadGame()]);
    if (!response.ok) throw new Error("Osaluetteloa ei voitu ladata.");
    const catalog = await response.json();
    gameParts = Object.entries(partNames).map(([position, label]) => {
        const row = catalog.find(item => item.assembly_position === position);
        if (!row) throw new Error("Osaluettelosta puuttuu " + position);
        return { id: row.id, position, label };
    });

    // Vanhassa pelissä kaapin ja paperien tilan voi päätellä vaiheesta ja repusta.
    const oldSafeOpen = ["safe_open", "search_drawer", "search_papers", "papers_moved", "ready_to_return"];
    safeUnlocked = save.safe_unlocked ?? (oldSafeOpen.includes(story_step) || hasPart("steering_wheel"));
    papersMoved = save.papers_moved ?? (story_step === "papers_moved" || hasPart("axle"));

    if (story_step === null && current_location === "workshop") {
        if (item_ids.length === 0) story_step = "intro";
        else if (allPartsFound()) story_step = "return_dialogue";
        else story_step = "resume_search";
    }
}

function updateItemCounts() {
    const buttons = gameParts.filter(part => part.position !== "axle" && item_ids.includes(part.id)).length;
    const clips = hasPart("axle") ? 1 : 0;
    document.querySelector("#buttons-count").textContent = `5 nappia (${buttons}/5)`;
    document.querySelector("#paperclip-count").textContent = `1 paperiliitin (${clips}/1)`;
    document.querySelector("#buttons-check").checked = buttons === 5;
    document.querySelector("#paperclip-check").checked = clips === 1;
}
