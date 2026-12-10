"use strict";


//haetaan elementit html-tiedostosta
const nextButton = document.querySelector("#next-button");
const storyText = document.querySelector("#story-text");


const briefingText = `Vanha hiiri: 
        Mutta meiltä puuttuu vielä muutama osa...
        Voisitko mennä varastoon ja tuoda viisi nappia ja yhden paperiliittimen? Napeista tehdään pyörät ja ratti, ja paperiliittimestä tehdään akseli.
        Ai niin! Varastossa on myös kassakaappi. Sen koodi on 4697.

        Onnea matkaan, Noki!`;



//ladataan pelin nykyinen tila backendista
async function initWorkshop() {

    // estetään painikkeen käyttö lataamisen aikana
    nextButton.disabled = true;

    try {
        await loadGame();

        // näytetään tallennettua vaihetta vastaava teksti
        if (story_step === "briefing") {
            storyText.textContent = briefingText;
        }

        nextButton.disabled = false;

    } catch (error) {
        console.error("Pelin lataaminen epäonnistui:", error);
    }
}

//kutsutaan funktiota sivun avautuessa
initWorkshop();

//käsitellään seuraava-painikkeen painallus
nextButton.addEventListener("click", async function () {

    // estetään useita painalluksia tallennuksen aikana
    nextButton.disabled = true;

    // säilytetään edellinen tila virheen varalta
    const previousStep = story_step;
    const previousLocation = current_location;

    try {

        // siirrytään tarinan toiseen vaiheeseen
        if (story_step === "intro") {

            story_step = "briefing";

            //tallennetaan pelin nykyinen tila backendille
            await saveGame();

            
            storyText.textContent = briefingText;

        } else if (story_step === "briefing") {

            //päivitetään pelin sijainti ja tarinan vaihe
            current_location = "warehouse";
            story_step = "search_buttons";

            //tallennetaan pelin tila ennen sivun vaihtamista
            await saveGame();

            //siirrytään varastoon
            window.location.href = "storage.html";
        }

    } catch (error) {

        // palautetaan edellinen tila, jos tallennus epäonnistuu
        story_step = previousStep;
        current_location = previousLocation;

        console.error("Pelin tallentaminen epäonnistui:", error);

    } finally {

        // otetaan painike takaisin käyttöön
        nextButton.disabled = false;
    }
});



//avataan pelin valikko
const homeButton = document.querySelector(".home-button");

homeButton.addEventListener("click", function () {
    window.location.href = "home.html";
});
