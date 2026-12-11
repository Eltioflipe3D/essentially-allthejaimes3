# Essentially All The Jaimes 3

Modpack (NeoForge 1.21.1) que se actualiza solo con [packwiz](https://packwiz.infra.link/).

## Jugadores (Prism Launcher)
1. Importa en Prism el zip de la instancia que te pase DuJames (solo la primera vez).
2. Abre el juego: antes de arrancar se descargan los cambios del pack automáticamente.
   La primera vez te deja elegir mods opcionales (shaders, minimapa JourneyMap...): si tu PC va justo, desmárcalos.

## Servidor
Antes de lanzar el servidor:

    java -jar packwiz-installer-bootstrap.jar -g -s server https://eltioflipe3d.github.io/essentially-allthejaimes3/pack.toml

## Actualizar el pack (DuJames)
    python tools/actualizar_pack.py
    git add -A && git commit -m "Actualizo el pack" && git push
