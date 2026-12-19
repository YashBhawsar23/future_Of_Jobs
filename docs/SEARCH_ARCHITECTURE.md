# Global Search Architecture (`⌘K` & `/search`) — FutureWork 2032

> **Stage:** Stage 3C Deliverable  
> **Engine:** Client-side `Fuse.js` over a pre-compiled build-time static index (`search-index.json`, target `<= 95 KB` gzipped), loaded asynchronously on first interaction (`⌘K` press, search button click, or `/search` navigation).

---

## 1. Indexed Corpus & Priority Weights

| Entity Group | Count | Indexed Fields | Disambiguation / Special Handling |
|---|---|---|---|
| **Occupations** | `158` (+ `2` Aviation) | Name, Job Family, Outlook (`Growing/Declining`) | Aviation crew roles (`Commercial pilots`, `Flight attendants`) badge `Aviation Profile (VL-018)` and link cleanly to `/industries/aviation`. |
| **Skills** | `34` (+ `5` groups) | Name, New Economy Category, 2032 Quadrant | High fuzzy weight on exact acronyms (`AI`, `UX`, `ESG`). |
| **Economies** | `55` covered (+ lookup aliases) | Official name, ISO alpha-2/3 (`IN`, `DE`, `US`), Region | Querying an uncovered country (e.g., `"Sri Lanka"`, `"Kenya"`, `"Norway"`) surfaces an **Uncovered Jurisdiction Notice (`VL-010`)** explaining the `>=20` response floor and suggesting the parent Region profile! |
| **Industries & Clusters** | `28` + `17` | Name, Table A1 parent/child link | Badges clearly distinguish `Industry` vs `Cluster`. |
| **Macrotrends** | `25` (+ `5` families) | Trend name, family | Links directly to `/trends/:trendId`. |
| **Stories & Concepts** | `12` + `8` | Title, plain question, keywords | Elevated boost when query matches natural questions (*"take my job"*, *"100 workers"*). |
| **Report Library & Glossary** | `10` divisions + `71` artifacts + `48+` terms | Titles, figure IDs (`Fig 2.2`, `Table 5.1`), glossary terms | Enables instant `"Fig 3.15"` or `"p. 153"` lookup for researchers. |

---

## 2. Modal (`⌘K`) & Dedicated `/search` Behavior (`GA-R.4` Updated — See [`SEARCH_VOCABULARY_AND_RANKING.md`](file:///f:/Future%20of%20Work%202032/docs/SEARCH_VOCABULARY_AND_RANKING.md))

* **Empty Modal State:** Displays 6 audience-neutral everyday chips (*"Nurses"*, *"Farmer"*, *"Retail worker"*, *"Driver"*, *"Nigeria"*, *"Will AI take my job?"*) alongside live ready modules.
* **Alias & Question Intents:** Supports verified everyday occupational terms (`searchVocabulary.ts`), multi-word token matching (`Software Developer`), controlled fuzzy checks preventing unrelated matches (`"Farmer"` never returns entertainers), and 11 live-route question guides.
* **Explicit Loading & Error States:** Tracks slice-level loading without flashing `"No verified matches"` before lazy JSONs arrive.
* **Zero-Match State:** Suggests everyday occupation queries and plain-language questions transparently without fabricating unsupported predictions.
