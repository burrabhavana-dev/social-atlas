# Social & Political World Atlas — Project Specification (`SPEC.md`)

## 1. Core Vision & Strict Scope
An interactive educational **Social & Political World Atlas** web platform spanning **Kindergarten to Class 8** and scaling up to **UPSC / State PSC / Competitive Exams**.

### Strict Scope Rule (Social-Only Angle)
- **Included:** Sovereign countries, Indian States & Union Territories (all 28 States & 8 UTs), global states/provinces, capital cities, independence dates & colonial histories, UTC/IST time zones, United Nations (UNO) & international organizations, how international rules/treaties bind nations, and printable A4 quiz/flashcard sheets.
- **Strictly Excluded:** All physical geography (mountains, rivers, deserts, soil types, elevation shading, tectonics, climatology). Map styling must hide natural terrain and show only political borders, administrative lines, capital pins, and vertical UTC bands.

---

## 2. Entry Doors & Phased Launch Strategy

### Phase 1 (MVP Wedge — Current Focus)
Launch **`/school` (Class 4–8 Navigator Mode)** + **Printable A4 Flashcard Studio** + **UN & Global Rules Hub**:
- `/` — Clean role-based lobby with active **`/school` (Navigator Mode)** and "Coming Soon" preview cards for **`/upsc`** and **`/kids`**.
- `/school` — Full-viewport (`h-screen`) political map explorer with layer toggles, search, and collapsible 4-tab Country/State Drawer (*Overview & States*, *Independence Story*, *Live Time Zone*, *UN & Global Rules*).
- `/school/quiz` — Seterra-style timed click-on-map drills.
- `/school/print` — Teacher/Parent A4 Flashcard & Blank Worksheet Studio (`@media print` 8 cards/page duplex-ready + PDF export).
- `/school/un-hub` — UN formation (1945), 6 main organs, specialized agencies (UNESCO, UNICEF, WHO, FAO), and how member nations follow shared rules.

### Phase 2
- `/upsc` — Diplomat Mode (enclaves, chokepoints, Indian political evolution, UN Charter Chapters VI/VII, ICJ vs. ICC, QUAD/BRICS/SCO/BIMSTEC/G20, Prelims MCQs, Mains cards).

### Phase 3
- `/kids` — Explorer Mode (KG–Class 3, 7 continents, ~30–40 countries, flags, national animals, audio pronunciation, day/night slider, A4 coloring sheets).

---

## 3. Tech Stack & Architecture
- **Frontend:** React + Vite + TypeScript + Tailwind CSS (static-first, zero-cost CDN hosting on Cloudflare Pages / Vercel).
- **Map Engine:** MapLibre GL JS (`maplibre-gl`) with political-only vector/GeoJSON layers (no terrain/rivers/elevation).
- **Live Time:** Native `Intl.DateTimeFormat` computed client-side (zero external API cost).
- **Print Engine:** Native `@media print` CSS grid (8 cards/A4 page, front + mirrored back) + `jspdf` / `html2canvas` when PDF export is added.
- **GeoJSON Data:** Stored in `public/data/` (`world_sample.geojson`, `india_states.geojson`) and excluded from git/agent indexing via `.gitignore` and `.antigravityignore`.
- **Boundary Compliance:** Structured so Indian traffic (`CF-IPCountry === "IN"`) can be served Survey of India aligned boundaries (28 States & 8 UTs) while international traffic uses UN/Natural Earth boundaries.

---

## 4. Data Schema (`CountrySocialProfile`)
Seeded in `src/data/sampleCountries.ts` starting with 15 diverse countries (including India with all 28 States & 8 UTs):
- `iso3`: string
- `name`: string
- `capital`: string
- `continent`: string
- `flagCode`: string
- `timezones`: string[] (IANA timezone identifiers)
- `utcOffset`: string
- `standardMeridian?`: string
- `navigator`:
  - `independenceDate`: string
  - `formerRule`: string
  - `independenceSummary`: string
  - `adminDivisionsTitle`: string
  - `adminDivisions`: `{ name: string; capital: string; type?: string }[]`
  - `languages`: string[]
  - `currency`: string
  - `unJoinedYear`: number
  - `globalRulesNote`: string
