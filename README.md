# Pizzarcade Awards 2026

Pagina statica interattiva in stile **The Game Awards** per svelare dal vivo (e sul sito) i vincitori delle **19 categorie** votate dalla community di **PizzaArcade**.

## Funzionalità

- **Griglia a quadratini delle 19 categorie** estratte dal form ufficiale del contest.
- **Flip 3D + Reveal Fullscreen**: cliccando una categoria coperta, la card si gira in 3D e apre l'overlay a schermo intero con **nome del vincitore**, **immagine del gioco**, **numero di voti** (e percentuale se presente `totalVotes`) e lista dei candidati in nomination.
- **Stato persistente**: chiudendo il fullscreen la card rimane girata mostrando il vincitore; cliccandola di nuovo riapre il fullscreen.
- **Audio & Show Live (Web Audio API + tracce Pre/Post-Show)**:
  - **Pre-Show (Intro)**: schermata d'attesa animata che copre la premiazione con in loop `Pizzarcade Auòrds pre show.mp3` finché non si preme **PLAY • AVVIA LO SHOW**.
  - **Avvia lo Show**: ferma la musica intro e attiva la base musicale continua in stile The Game Awards con ducking automatico quando si apre un vincitore.
  - **Post-Show (Outro)**: dopo aver rivelato il **Gioco dell'Anno**, compare il pulsante **Concludi evento** che apre la schermata conclusiva con `Pizzarcade Auòrds post show.mp3`.
  - **Temi per categoria**: ogni categoria ha un proprio suono/fanfara dedicata all'apertura (con opzione `Riascolta tema` e possibilità di personalizzare un file `.mp3` tramite `"audio"` in `data/winners.json`).
- **Controlli live**: pulsanti `Avvia Show`, `Audio / Mute`, `Svela tutte` e `Reset` nell'header (stato salvato in `localStorage`).

---

## Come inserire i risultati reali a contest finito

Apri il file `data/winners.json`:

1. Imposta `"isDemo": false` in cima al file (così scompare il badge `MODALITÀ ANTEPRIMA`).
2. *(Opzionale)* Dentro `"event"` puoi personalizzare `"introAudio"`, `"showAudio"` e `"outroAudio"` (di default puntano ai file `Pizzarcade Auòrds pre show.mp3` e `Pizzarcade Auòrds post show.mp3` nella root).
3. Per ciascuna delle 19 categorie aggiorna:
   - `"winner"`: nome esatto del gioco vincitore
   - `"votes"`: numero di voti ricevuti
   - `"totalVotes"`: totale voti nella categoria (opzionale: se lo imposti a `0` o lo rimuovi, verrà mostrato solo il numero di voti senza percentuale)
   - `"image"`: URL diretto all'immagine/cover del gioco **oppure** percorso locale dopo aver salvato l'immagine in `assets/games/` (es. `"./assets/games/01-goty.jpg"`). Se lasciato vuoto `""`, viene generato automaticamente un badge grafico in stile TGA.
   - `"audio"` *(opzionale)*: percorso locale (es. `"./assets/audio/goty.mp3"`) o URL di una traccia personalizzata; se lasciato vuoto `""`, usa il tema musicale generato automaticamente per quella categoria.

---

## Pubblicazione su GitHub Pages

Il sito è 100% statico (nessun build step richiesto) e usa percorsi relativi (`./`), quindi funziona ovunque.

### Opzione A: Repository sul profilo `pciro`
1. Crea un repository su GitHub (es. `pizzawards` o `pizzarcade-awards-2026`).
2. Carica/pusha questa cartella sul branch `main`.
3. Su GitHub vai su **Settings → Pages → Build and deployment → Source: Deploy from a branch**, seleziona `main` / `/ (root)` e salva.
4. Il sito sarà online su `https://pciro.github.io/<nome-repo>/`.

### Opzione B: Sottodominio `awards.pizzarcade.it` (Altervista + GitHub Pages)
1. Segui prima i passaggi dell'**Opzione A**.
2. Su GitHub, in **Settings → Pages → Custom domain**, inserisci `awards.pizzarcade.it` e salva (GitHub creerà automaticamente il file `CNAME` nel repo).
3. Nel **Pannello di controllo Altervista** (sezione gestione dominio / **Gestione DNS** di `pizzarcade.it`), aggiungi un record:
   - **Tipo**: `CNAME`
   - **Host / Nome**: `awards`
   - **Destinazione / Valore**: `pciro.github.io`
4. Attendi la propagazione DNS (da pochi minuti a qualche ora) e attiva **Enforce HTTPS** nelle impostazioni Pages di GitHub.

### Opzione C: Organizzazione GitHub `pizzarcade`
Se preferisci `https://pizzarcade.github.io/` senza toccare i DNS di Altervista:
1. Crea un'organizzazione GitHub gratuita chiamata `pizzarcade`.
2. Crea al suo interno il repository chiamato esattamente `pizzarcade.github.io`.
3. Pusha questi file su `main`: sarà pubblicato direttamente su `https://pizzarcade.github.io/`.
