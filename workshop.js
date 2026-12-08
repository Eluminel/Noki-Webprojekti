let storyStep = 1;
const nextButton = document.querySelector("#next-button");
const storyText = document.querySelector("#story-text");



nextButton.addEventListener("click", function () {

    if (storyStep === 1) {

        storyText.textContent = `Vanha hiiri: 
        Mutta meiltä puuttuu vielä muutama osa...
        Voisitko mennä varastoon ja tuoda viisi nappia ja yhden paperiliittimen? Napeista tehdään pyörät ja ratti, ja paperiliittimestä tehdään akseli.
        Ai niin! Varastossa on myös kassakaappi. Sen koodi on 4697.

        Onnea matkaan, Noki!`;

        storyStep = 2;

    } else {
        window.location.href = "storage.html";
    }
});