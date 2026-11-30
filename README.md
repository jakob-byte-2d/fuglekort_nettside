# fuglekort_nettside

Nettstedet **https://fuglekort.no**, servert med GitHub Pages fra `main`, rot (`/`).

Fuglekort er serien av kortstokker. Forsiden viser kortstokkene som esker man kan bla i. Hagefugler er ute og lenker til **https://hagefugler.no** (eget repo: hagefugler-nettside, med bestillingslisten). De andre er merket «Kommer», og der kan man be om én e-post når kortstokken kommer.

| Sti | Hva |
|---|---|
| `/` (`index.html`, `fuglekort.css`, `fuglekort.js`) | Forsiden: kortstokkene, appen og kontakt. `#bestill` sendes videre til https://hagefugler.no/#bestill, og `#sjofugler` o.l. åpner den kortstokken. |
| `kortstokker.json` | Lista over kortstokkene: `slug`, `navn`, `status` (`ute` eller `kommer`), `url` (for de som er ute), `eske`, `kort` (én linje), `om` og `eksempler`. Ny kortstokk = ny linje. Når en er klar: sett `status` til `ute` og legg inn `url`. |
| `assets/esker/` | Eskeforsidene (740 × 1024). `hagefugler.webp` er den ekte. De andre er Hagefugler-kunsten med egne farger og navnet satt i Outfit Black, i samme størrelse og plassering. Bytt dem ut når kortstokken har sin egen kunst. |
| `assets/deling-fuglekort.jpg` | Delingsbildet (1200 × 630) for `og:image`. |
| `assets/` ellers | Bilder fra den gamle forsiden. `box-front.webp` m.fl. må bli liggende: gamle bekreftelses-e-poster viser dem. |
| `/app/` | Play-versjonen av Hagefugler (Google Play, TWA med pakkenavnet `no.fuglekort.hagefugler`). **Lages av `build.py --play` i repoet fuglekort; ikke endre den her.** Stengt for søkemotorer i `robots.txt`, så det er hagefugler.no/app som dukker opp i søk. |
| `/personvern/`, `/vilkar/`, `embed.html` | Videresender til de samme sidene på hagefugler.no (med `#slett`, `#bestillingslisten` osv.). Personvernerklæringen og vilkårene vedlikeholdes **bare i hagefugler-nettside**. |
| `supabase/kortstokk_varsler.sql` | Tabellen og tilgangsreglene for «Gi meg beskjed». Kjøres i Supabase-prosjektet til appen. |
| `supabase/forhandsbestillinger.sql`, `google-apps-script/bekreftelse.gs` | Gamle kopier. Bestillingslisten og bekreftelsen vedlikeholdes i hagefugler-nettside. |
| `/.well-known/assetlinks.json` | Kobler domenet til Android-appen. Har SHA-256 for opplastingsnøkkelen fra PWABuilder og de tre fra Play Console → Appsignering → «Kopier alle sertifikatfingeravtrykk» (appsigneringsnøklene til Google). Mangler Googles nøkkel, viser appen en adresselinje øverst. Bare gyldige fingeravtrykk i lista. |
| `favicon.ico`, `icon-192.png`, `apple-touch-icon.png`, `robots.txt`, `sitemap.xml` | Ikon og søk. Forsiden har strukturerte data (`WebSite`, navn «Fuglekort») og Open Graph-tagger. |
| `CNAME` | `fuglekort.no` |
| `.nojekyll` | Uten den publiserer ikke Pages mappen `.well-known` |

## Gi meg beskjed når kortstokken kommer

- **Oppsett:** Supabase → SQL Editor → lim inn `supabase/kortstokk_varsler.sql` → Run. Før det virker ikke skjemaet (det viser en feilmelding).
- **Se lista:** Table Editor → `varsler_per_kortstokk` (antall per kortstokk) eller `kortstokk_varsler` (e-postene).
- **Når en kortstokk kommer:** send én e-post til alle som venter på den, og slett radene. Påmeldinger eldre enn 24 måneder slettes uansett (se personvernerklæringen på hagefugler.no, `#varsel-kortstokker`).
- **Nettsiden** kan bare legge inn påmeldinger. E-postene kan ikke leses derfra.

## Oppdatere appen

I repoet fuglekort (ved siden av dette):

    python3 build.py
    python3 build.py --play ../fuglekort_nettside/app
    python3 tests/play_test.py ../fuglekort_nettside

Så commit og push her. Den gamle nettversjonen på jakob-byte-2d.github.io/fuglekort/ publiseres fra repoet fuglekort som før.

## Domenet

Domenet ligger på dette repoet, ikke på fuglekort-repoet: får et prosjektrepo eget domene, sender GitHub den gamle github.io-adressen videre dit, og brukerne mister dataene sine (de lagres per adresse). Lag heller ikke et `jakob-byte-2d.github.io`-repo med domene; da flytter alle prosjektsidene under det domenet.

DNS hos registraren: A-poster for `@` til 185.199.108.153, 185.199.109.153, 185.199.110.153 og 185.199.111.153, AAAA-poster til 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153 og 2606:50c0:8003::153, CNAME `www` → `jakob-byte-2d.github.io.`, og TXT-posten for verifisering (`_github-pages-challenge-jakob-byte-2d`). Ingen wildcard.

## Bestillingslisten (nå på hagefugler.no)

Bestillingslisten ligger på hagefugler.no, og README-en i hagefugler-nettside er den som gjelder. Teksten under er fra da den lå her.

Folk setter seg på listen i bestillingsdialogen på forsiden uten å betale. Pris, frakt og mål står øverst i den nye delen av `app.js` (`PRICE`, `SHIPPING`, `GOAL`, `MAX`) og i vilkårene og SQL-fila (visningen `vipps_krav`). Endrer du dem, endrer du alle tre stedene.

- **Oppsett:** Supabase → SQL Editor → lim inn `supabase/forhandsbestillinger.sql` → Run. Må gjøres før endringen publiseres, ellers virker ikke skjemaet. Fila kan kjøres på nytt, og flytter påmeldinger fra den første versjonen (ett antall og én versjon) over til antall per versjon.
- **Se lista:** Supabase → Table Editor → `vipps_krav`. Viser navn, mobil, antall av hver versjon, levering, beløp per versjon (antall × 199 kr), frakt (69 kr ved post), `belop_begge` og adresse.
- **Mål:** 100 kortstokker per versjon. Én påmelding kan ha begge versjonene, opptil 20 av hver.
- **Vipps-krav:** send betalingsforespørsel fra Vipps' bedriftsportal til mobilnummeret. Blir begge versjonene trykket, bruk `belop_begge`. Blir bare én trykket, bruk beløpet for den versjonen + `frakt`.
- **Status:** endre `status` i tabellen `forhandsbestillinger` til `betalt`, `sendt` eller `trukket`. Trukne påmeldinger telles ikke med.
- **Sletting:** påmeldinger som ikke er trykket etter 12 måneder skal slettes, og alt slettes hvis det ikke blir trykk. SQL-en står nederst i fila.
- **Nettsiden** kan bare legge inn påmeldinger og hente telleren. Navn, e-post, mobil og adresse kan ikke leses derfra.

## Bekreftelse på e-post

Hver ny påmelding får en bekreftelse fra post.fuglekort@gmail.com. Supabase sender påmeldingen til et Google Apps Script i den kontoen, og skriptet sender e-posten med Gmail (høyst 100 mottakere per dag).

1. **Skriptet:** logget inn som post.fuglekort@gmail.com → script.google.com → Nytt prosjekt → lim inn `google-apps-script/bekreftelse.gs` → sett `HEMMELIG` til en lang, tilfeldig kode → lagre.
2. **Tillatelse og test:** velg `testEpost` i funksjonslisten → Kjør → gi tillatelse. En testbekreftelse kommer til post.fuglekort@gmail.com.
3. **Publiser:** Distribuer → Ny distribusjon → Nettapp → Kjør som: meg → Hvem har tilgang: Alle → Distribuer. Kopier adressen som slutter på `/exec`.
4. **Webhook i Supabase:** Database → Webhooks → ny webhook på tabellen `forhandsbestillinger`, hendelse Insert, HTTP Request, POST til `<adressen>?hemmelig=<koden>`, tidsavbrudd 5000 ms.

Endrer du skriptet senere: Distribuer → Administrer distribusjoner → rediger → Ny versjon. Da beholder du samme adresse.
