# VoteTheSong

Il sito con cui il gruppo sceglie la prossima canzone da suonare.

- Entrano solo i membri del gruppo, con il loro account Google.
- Ognuno propone fino a 10 canzoni, scegliendole tra i suggerimenti di YouTube.
- Ognuno vota le canzoni da 1 a 30, usando ogni voto una volta sola. Se si sceglie un voto già usato, le due canzoni se lo scambiano.
- "Genera classifica" somma i voti ed evidenzia le prime due posizioni. A parità di punti la posizione è la stessa.
- Mister X è il membro virtuale: propone 7 canzoni prog e metal da un elenco di almeno 200 brani, che si può vedere e rigenerare da un archivio più grande, e dà voti da 10 in giù alle 10 che preferisce. Rivota da solo quando cambia l'elenco e tutti possono vedere i suoi voti, senza cambiarli. In "I miei voti" un pulsante gli fa rifare scelte e voti.
- Ognuno sceglie dal menu "Stile" fra steampunk, fantasy, sci-fi e anime. La scelta resta sul dispositivo per un anno.

## Pubblicare il sito (Vercel e Neon)

1. **Database.** Su [Neon](https://console.neon.tech) crea un progetto e copia la stringa di connessione (`DATABASE_URL`).
2. **Google.** Nella [console Google Cloud](https://console.cloud.google.com) crea un progetto, poi:
   - in "API e servizi" abilita **YouTube Data API v3** e crea una **chiave API**, limitata a quella API (`YOUTUBE_API_KEY`);
   - in "Google Auth Platform" configura l'app con pubblico **Esterno** (può restare in stato di test);
   - crea un client OAuth di tipo **Applicazione web** (`GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`).
3. **Vercel.** [Importa questo repository](https://vercel.com/new) e, prima di pubblicare, inserisci le variabili della tabella. Le tabelle del database si creano da sole durante la pubblicazione.
4. **Ultimo collegamento.** Nel client OAuth aggiungi l'URI di reindirizzamento `https://<indirizzo-del-sito>/api/auth/callback/google`.

| Variabile | Valore |
| --- | --- |
| `DATABASE_URL` | stringa di connessione di Neon |
| `NEXTAUTH_SECRET` | testo casuale lungo, per esempio da `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | client OAuth di Google |
| `BAND_EMAILS` | email Google dei membri, separate da virgola |
| `YOUTUBE_API_KEY` | chiave API di YouTube |

`NEXTAUTH_URL` serve solo fuori da Vercel. Su Vercel, nelle impostazioni del progetto, tieni attiva l'esposizione delle variabili di sistema ("Automatically expose System Environment Variables"). Dopo aver cambiato una variabile bisogna ripubblicare il sito.
Queste variabili non vanno mai scritte nel repository, che è pubblico.

YouTube concede 100 ricerche al giorno. Quelle ripetute entro 7 giorni si leggono dal database e non contano.

## Lavorare in locale

Servono Node 22 e Postgres.

```sh
npm install
cp .env.example .env   # e compila i valori
npm run migrate
npm run dev
```

Le prove usano un database a parte, che viene svuotato:

```sh
TEST_DATABASE_URL=postgres://localhost:5432/votethesong_test npm test
```
