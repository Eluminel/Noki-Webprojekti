# Noki ja Nappi

Projektin käynnistämiseen tarvitaan Python 3.11 tai uudempi versio sekä `uv`.

uv luo virtuaaliympäristön ja asentaa riippuvuudet uv.lock-tiedostosta.

Avaa paikallinen palvelin selaimessa.

Suorita projektin juurihakemistossa seuraava komento:
```sh
uv run flask --app app:create_app run
```

`uv` luo virtuaaliympäristön ja asentaa riippuvuudet `uv.lock`-tiedostosta.
Avaa paikallinen palvelin selaimessa http://127.0.0.1:5000/.
