# Search Vocabulary, Intent Mapping & Ranking Specification — FutureWork 2032

> **Stage:** `Stage 8A-GA-R` (`GA-R.4`)  
> **Engine Implementation:** [`src/lib/search/searchVocabulary.ts`](file:///f:/Future%20of%20Work%202032/src/lib/search/searchVocabulary.ts) & [`src/lib/search/searchEngine.ts`](file:///f:/Future%20of%20Work%202032/src/lib/search/searchEngine.ts)  
> **UI Surface:** [`src/components/navigation/SearchModal.tsx`](file:///f:/Future%20of%20Work%202032/src/components/navigation/SearchModal.tsx)

---

## 1. Architecture Disclosure (Deterministic + Controlled Fuzzy Search)

FutureWork 2032 client-side search runs **100% locally in the browser** using deterministic alias matching, multi-word token rules, educational question intent rules, and controlled `Fuse.js` fuzzy matching (`threshold: 0.28`, guarded by per-word Levenshtein edit limits). It does **not** use generative AI or external search APIs.

---

## 2. Tiered Ranking Priority (`rankSearchResults`)

| Priority Tier | Score Range | Matching Logic | Transparency Label |
|---|---|---|---|
| **1. Exact Canonical Title** | `96–100` | Normalized query equals entity title | `Exact canonical match` |
| **2. Exact Verified Alias** | `92` | Matches vetted synonym (`Farmer`, `US`, `UK`, `Retail worker`, etc.) | Shows mapped WEF explanation (`relatedNote`) |
| **3. Educational Question Intent** | `78–94` | Matches everyday visitor question patterns & keywords | `Question Guide` + scope caveat (`No job safety guarantee`) |
| **4. Multi-Word Token Match** | `76–86` | All non-stop-word query tokens appear across title + exact aliases (`Software Developer` -> `Software and applications developers`) | `Matches title words` / alias |
| **5. Prefix / Substring Match** | `68–76` | Starts with or contains query | `Starts with query` / title part |
| **6. Controlled Fuzzy Match** | `56–62` | `Fuse <= 0.25` **AND** first-letter + bounded edit similarity (`<=1–2` edits per token) | `Close spelling match` (prevents `"Farmer"` -> `"Entertainers and performers"`) |
| **7. Broader Related Concepts** | `52` | Related industries/skills (`Electrician` -> `Electricity`, `Construction trades workers`, `Electrical engineers`) | Explicitly badged with scope disclaimer |

---

## 3. Verified Everyday Alias Registry (`ENTITY_ALIAS_RULES`)

* **Agriculture:** `farmer`, `farming`, `farm worker`, `farmhand` -> Exact: `occ-agricultural-workers`, `occ-gardeners-horticultural-and-nursery-workers`; Related: `occ-food-processing-workers`, `ind-agriculture-food-and-beverage`.
* **Retail:** `retail worker`, `shop worker`, `store clerk`, `checkout` -> Exact: `occ-shop-salespersons`, `occ-cashiers`; Related: `ind-consumer-goods-retail-and-wholesale`.
* **Technology:** `software developer`, `software engineer`, `programmer`, `coder` -> Exact: `occ-software-and-applications-developers`, `occ-web-developers`, `occ-software-testers`; Related: `skill-programming`, `ind-information-and-technology-services`.
* **Healthcare:** `nurse`, `nursing`, `registered nurse`, `healthcare worker` -> Exact: `occ-nurses`; Related: `ind-healthcare`, `ind-care-personal-and-social-services`, `skill-assisting-and-caring`.
* **Education:** `teacher`, `school teacher`, `educator`, `professor` -> Exact: all 5 canonical teaching roles (`primary`, `secondary`, `special-education`, `vocational`, `university`).
* **Transport / Logistics:** `driver`, `truck driver`, `delivery driver`, `bus driver`, `courier` -> Exact: `heavy-truck-and-bus-drivers`, `light-truck-or-delivery-services-drivers`, `car-van-and-motorcycle-drivers`.
* **Manufacturing:** `factory worker`, `manufacturing worker`, `assembler` -> Exact: `occ-assembly-and-factory-workers`, `occ-food-processing-workers`; Related: `ind-industrial-solutions-and-manufacturing`, `skill-operating-equipment-and-machinery`.
* **Electrical / Trades:** `electrician` -> Exact: `occ-electrical-engineers`; Related (with explicit coverage explanation): `occ-construction-trades-workers`, `ind-electricity`, `clust-electric-power`, `skill-constructing-and-installing`.
* **Construction / Hospitality / Customer / Finance / Regions:** `construction worker`, `waiter`, `customer support`, `accountant`, `admin assistant`, `mechanic`, `africa`, `latam`, `mena`.

---

## 4. Question Intent Rules & Loading State Machine

All `11` everyday educational question intents (`Will AI take my job?`, `Which jobs are growing?`, `Which jobs are disappearing?`, `Which jobs are safest?`, `How can I prepare for the future?`, `What skills should I learn?`, `What is reskilling?`, `What is automation?`, `How is AI changing work?`, `How can I change careers?`, `What jobs are available in my country?`) route exclusively to **live implemented explorers** (`/ai`, `/jobs`, `/overview`, `/skills`, `/economies`) and never point visitors to unimplemented placeholder routes as complete answers.

`SearchModal.tsx` separates `'idle'`, `'loading'`, `'ready'`, `'partial'`, and `'error'` states per async dataset slice (`geo`, `sector`, `part1`), preserves input focus, re-evaluates the current query automatically when lazy chunks arrive, and suppresses false `"No verified matches found"` flashes while loading.
