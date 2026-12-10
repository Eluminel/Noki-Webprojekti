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


// avataan pelin vaihetta vastaava sivu
function continueGame() {

    if (story_step === "finished") {
        window.location.href = "end.html";

    } else if (story_step === "assemble_wheels" ||
               story_step === "car_complete") {
        window.location.href = "assembly.html";

    } else if (current_location === "warehouse") {
        window.location.href = "storage.html";

    } else if (current_location === "workshop") {
        window.location.href = "test_index.html";
    }
}


// palataan takaisin peliin
continueButton.addEventListener("click", async function () {

    try {
        await loadGame(tunnus);
     continueGame();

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
saveButton.addEventListener(" click", async function () {

    loadingBar.hidden =  false;

    try {
        await loadGame(tunnus);
        await saveGame();

        saveCode.textContent = "Tallennuksen tunnus: " + tunnus;

        alert("Peli tallennettu! Tunnus: " + tunnus);

    } catch (error) {
        console.error( error);
        alert("Tallentaminen epäonnistui.");

    } finally {
        loadingBar.hidden =   true;
    }
});



// tunnuksen kysyminen ja pelin lataaminen
loadButton.addEventListener(" click", async  function () {

    const code = prompt("Anna pelin tunnus :");

    if (code === null) {
   
   
        return;
    }

    if (!/^[0-9 ]{5}$/.test(code)) {
        alert("Virheellinen tunnus.");
        return;
    }

    loadingBar.hidden  = false;

    try {
        await loadGame(code);
        continueGame();
    } 


    catch (error) {
        console.error(error);
        alert("Pelin lataaminen epäonnistui.");

    } 
    finally {
        loadingBar.hidden = true;
    }
});







// palataan aloitussivulle
exitButton.addEventListener("click", function () {

    if (confirm("Haluatko lopettaa pelin?")) {
        window.location.href = "menu.html";
    }
});