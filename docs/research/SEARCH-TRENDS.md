# Search trends: how people search for Indian ghosts

Source: Google Trends (trends.google.com), web search, category All. Regions: India and Worldwide. Range: past 5 years, 12 Dec 2021 to 12 Dec 2026, weekly; pulled 13 Dec 2026.

Values are **relative interest from 0 to 100, scaled within each batch of five terms and each region**. They are not search volumes, and a number in one batch can't be compared with a number in another. A 0 means "not enough data", not zero searches.

Raw data: [`research/trends/2026-12-13-google-trends.xlsx`](../../research/trends/2026-12-13-google-trends.xlsx). It holds the weekly time series, 529 rising and 716 top related queries, and the Chudail breakdown by Indian state.

This note is the spec for per-ghost page titles (mark v1, blueprint step 7). Write each title with the "Page-title alias" below, and answer the "what is it" question in the first line, from sourced claims only.

## What the data says

- **People search names and "what is it", not categories.** "indian folklore", "indian mythology creatures", "indian folklore game" and "indian mythology dnd" show no measurable interest. The growth is in explainer queries: "shakchunni meaning in bengali" (+3,600%), "who is shakchunni" (+1,550%), "brahmarakshas kya hota hai" (+900%), "churel means" (+700%). Figures are India unless marked.
- **People search in Hindi and Bengali phrasing.** "kya hota hai", "ko english mein kya kahate hain", "meaning in bengali", "ki kahani in hindi". Pages should carry the Hindi or Bengali name and an English gloss.
- **Films and series cause the spikes.** Munjya, Saakini Daakini, Petni, Betaal (Netflix) and Bramayugam take over their names' queries. That traffic is a hook, not lore.
- **Chudail is strongest in the Hindi belt:** Bihar 100, Uttar Pradesh 79, Madhya Pradesh 78, Jharkhand 68. Worldwide: Pakistan 100, India 87, Nepal 53.

## Per-ghost search phrasing

| Ghost id | Search as | Real query wording (examples) | Page-title alias | Noise to avoid |
|---|---|---|---|---|
| `chudail` | chudail; churel | chudail ki kahani in hindi · chudail in english · chudail ko english mein kya kahate hain · churel means (+700%) · churel meaning · churel bengali meaning | Chudail (Churel) | cartoon and video queries (chudail wala video, Chota Bheem chudail); Punjabi film *Jatt Nuu Chudail Takri* |
| `shankhchunni` | shakchunni | shakchunni meaning in bengali · who is shakchunni · shakchunni ghost story · shakchunni meaning in english / hindi · shakchunni pic | Shakchunni (Shankhchunni) | little; the "dialogue" queries are from a film clip |
| `brahmarakshasa` | brahmarakshas | what is / who is brahmarakshas · brahmarakshas kya hota hai · brahmarakshas meaning · brahmarakshas real · brahmarakshas photo | Brahmarakshas (Brahmarakshasa) | TV serial and Kuku TV episodes; *Kantara*; Muktibodh's Hindi poem "Brahmarakshas" (kiski kavita hai) |
| `vetala` | betaal; vikram betaal | vikram betaal story · vikram aur betaal · betaal pachisi · vikram betaal ki rahasya gatha | Vetala (Betaal) of Vikram–Betaal | Netflix series *Betaal*; "vetala" alone is mostly the Warframe game; worldwide "betaal" is Dutch for "pay" |
| `pishachas` | pishach | pishach meaning · pishach in hindi · pishach meaning in english | Pishacha (Pishach) | Hanuman Chalisa line "bhoot pishach nikat nahi aave"; Pishach Mochan temple, Varanasi; astrology "pishach yog"; film *Mann Pishach* |
| `mohini` | mohini (no clean ghost signal) | none: almost no ghost-intent queries | Mohini, the ghost | *Mohini Ekadashi* fasting day; TV serials *Harphool Mohini*, *Krishna Mohini*; people named Mohini. Don't target this name in headline copy. |
| `munjya` | munjya | none outside the film | Munjya (Munja) | the 2024 film *Munjya*: release, OTT, cast, collection. Ride it with an "on screen" note, cited. |
| `dakini` | dakini | dakini meaning (small) · dakini devi | Dakini | film *Saakini Daakini*; *Rajmahal Dakini ka Rahasya*; Persona 3 game |
| `nishidaak` | nishi daak; nishir daak | no clean data: "nishi" alone is mostly personal names and the Japanese word for "west" | Nishi Daak (Nishir Daak) | "nishi" on its own. Re-pull with "nishi daak" and "nishir daak". |

## Not in the roster yet

Two searched-for figures have no entry in `data/index.json`:

- **yakshi**: rising in Kerala-related searches ("neeli yakshi" +900% Worldwide and +110% India, "yakshi kerala" +450% Worldwide, "what is yakshi", "yakshi meaning", "malampuzha yakshi"). In the data it appears only as the `kind` of candidate `kalliyankattu-neeli` in `data/candidates.json`, which matches the "neeli yakshi" searches. Promoting that candidate is the way in. Noise: the film *Bramayugam* and several 2022 films titled *Yakshi*.
- **petni**: searched mostly through the Bengali web series and film *Petni* ("petni pic", "petni photo" show some interest in the figure itself). It isn't a candidate. It appears only in "do not merge with" notes in `data/ghosts.json`, so it needs a candidate entry with a source first.

## Head and use-case terms

- **Strong:** "bhoot" (India 5-year average 18; last 12 weeks 17.9 vs 12.8 a year earlier), with Hindi explainer queries ("kya bhoot hote hain", "bhoot ko english mein kya kahate hain"). "indian horror story" (India average 32; last 12 weeks 43.2 vs 39.2) is the best general theme, and a good blog post (roadmap Phase 5).
- **Some interest:** "indian monsters" (Worldwide average 25), "ghost stories in india" and "real ghost stories india", "different types of ghosts" (partly the Phasmophobia game).
- **No measurable volume:** "indian ghost", "indian folklore", "indian mythology creatures", "types of ghosts" (India), "indian folklore game", "indian mythology dnd", "kutti chathan", "petni" as a plain term. Keep "Indian ghost database" and "folklore reference" in the site title anyway: they describe the site to the few who search them, and cost nothing.
- **Use cases:** game designers and TTRPG players show no search volume of their own, so they're served by the page content and the story and game kits (Phase 7), not by headline keywords.
