"use strict";
''
const startButton = document.querySelector("#start-button");
const saveButton = document.querySelector("#save-button");
const loadButton = document.querySelector("#load-button");
const exitButton = document.querySelector("#exit-button");
const continueButton = document.querySelector("#continue-button");
const saveCode = document.querySelector("#save-code");
const loadingBar = document.querySelector("#loading-bar");


// näytetään nykyisen pelin tunnus
saveCode.textContent = "Tallennuksen tunnus: " + (tunnus || "—");


// palataan takaisin peliin
continueButton.addEventListener("click", async function () {

    try {
        await loadGame(tunnus);
        openSavedLocation();

    } catch (error) {
        console.error(error);
    alert("Pelin jatkaminen epäonnistui.");
    }
});


// aloitetaan uusi peli
startButton.addEventListener("click", async   function () {

    if (!confirm("Haluatko aloittaa uuden pelin?")) {
        return;
    }

loadingBar.hidden = false;

    try {
        await startGame();

    } catch (error ) {
        console.error( error);
        alert("Pelin luominen epäonnistui.");

    } finally {
      
      
        loadingBar.hidden = true;
    }
});


//tallennetaan peli ja näytetään tunnus
saveButton.addEventListener("click", async function () {

    loadingBar.hidden = false;

    try {
        const saved = await confirmSave();
        saveCode.textContent = "Tallennuksen tunnus: " + saved.code;
        alert("Peli tallennettu! Tunnus: " + saved.code);

    } catch (error) {
        console.error(error);
        alert("Tallentaminen epäonnistui.");

    } finally {
        loadingBar.hidden = true;
    }
});



// tunnuksen kysyminen ja pelin lataaminen
loadButton.addEventListener("click", async function () {

    const code = prompt("Anna pelin tunnus:");

    if (code === null) {
        return;
    }

    if (!/^[0-9]{5}$/.test(code)) {
        alert("Pelin tunnuksessa pitää olla viisi numeroa.");
        return;
    }

    loadingBar.hidden = false;

    try {
        await loadGame(code);
        openSavedLocation();
    } catch (error) {
        console.error(error);
        alert("Pelin lataaminen epäonnistui.");

    } finally {
        loadingBar.hidden = true;
    }
});







// palataan aloitussivulle
exitButton.addEventListener("click", function () {

    if (confirm("Haluatko lopettaa pelin?")) {
        window.location.href = "menu.html";
    }
});
