
"use strict";

const startButton = document.querySelector("#start-button");
const loadButton = document.querySelector("#load-button");
const loadingBar = document.querySelector("#loading-bar");


// uuden pelin luominen
startButton.addEventListener("click", async function () {

    loadingBar.hidden = false;
    startButton.disabled = true;
    loadButton.disabled = true;

    try {
     await startGame();

    } catch (error) {

        console.error(error);
        alert("Pelin luominen epäonnistui.");

    } finally {

        loadingBar.hidden = true;
        startButton.disabled = false;
        loadButton.disabled = false;
    }
});



// tallennetun pelin lataaminen
loadButton.addEventListener("click", async function () {

 const code = prompt("Anna pelin tunnus:");

    if (code === null) {
        return;
    }

    // tarkistetaan, että tunnuksessa on viisi numeroa
    if (!/^[0-9]{5}$/.test(code)) {
        alert("Pelin tunnuksessa pitää olla viisi numeroa.");
        return;
    }

    loadingBar.hidden = false;
    startButton.disabled = true;
    loadButton.disabled = true;

    try {

        await loadGame(code);

        openSavedLocation();
    } catch (error) {



        console.error(error);
        alert("Pelin lataaminen epäonnistui.");



    } finally {
    
        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch
        loadingBar.hidden = true;
        startButton.disabled = false;
        loadButton.disabled = false;
    }
});
