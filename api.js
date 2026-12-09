//backendin osoite
const API_URL = "http://localhost:5000";

// pelin nykyinen tila
let tunnus = localStorage.getItem("tunnus");
let current_location = "workshop";
let story_step = "intro";
let item_ids = [];
let installed_item_ids = [];




//uuden pelin luominen
async function startGame() {

    //asetetaan pelin alkuarvot
    current_location = "workshop";
    story_step = "intro";
    item_ids = [];
    installed_item_ids = [];

    //lähetetään uuden pelin tiedot backendille
    const response = await fetch(`${API_URL}/api/saves`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            current_location: current_location,
            story_step: story_step,
            item_ids: item_ids,
            installed_item_ids: installed_item_ids
        })
    });



    //tarkistetaan, onnistuiko pelin luominen
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
    }

    const data = await response.json();

    //otetaan vastaan backendin luoma tunnus
    tunnus = data.code;

    localStorage.setItem("tunnus", tunnus);
    window.location.href = "test_index.html";
}



//nykyisen tilan tallentaminen
async function saveGame() {

    //tunnus on olemassa
    if (!tunnus) {
        throw new Error("Pelin tunnus puuttuu");
    }

    //nykyinen tila backendille
    const response = await fetch(`${API_URL}/api/saves`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            code: tunnus,
            current_location: current_location,
            story_step: story_step,
            item_ids: item_ids,
            installed_item_ids: installed_item_ids
        })
    });



    //onnistuiko tallennus
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
    }

    return await response.json();
}




// tallennetun pelin lataaminen
async function loadGame(code = tunnus) {

    // tarkistetaan pelin tunnus
    if (typeof code !== "string" || !/^[0-9]{5}$/.test(code)) {
        throw new Error("Virheellinen pelin tunnus");
    }

    //aetaan tallennetun pelin tiedot backendista
    const response = await fetch(`${API_URL}/api/saves/${code}`, {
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

    //tallennetaan pelin tunnus selaimeen
    localStorage.setItem("tunnus", tunnus);

    return data;
}
