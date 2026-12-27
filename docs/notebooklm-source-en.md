# Flight-Deck Discipline for Your Notes: Applying Aviation Standards in Obsidian with Checklist Cockpit

## 1. The Hidden Problem with Markdown Checklists
Most people use Markdown checkboxes (`- [ ]`) for two completely different things: one-off tasks ("Call the dentist") and **reusable Standard Operating Procedures (SOPs)** ("Monthly financial close", "Server backup verification", "Pre-travel packing", "Release deployment").

When you run a reusable checklist inside a normal Markdown note, three problems appear immediately:
1. **You mutate your master document**: checking off `- [x]` leaves the procedure dirty for next time and pollutes global task queries (like the Obsidian Tasks plugin).
2. **You lose your place when something goes wrong**: if step 4 fails, you leave the note to hunt for troubleshooting steps and forget where you stopped.
3. **Procedures silently go stale**: nobody notices that a critical troubleshooting guide has not been reviewed in 14 months until an actual incident hits.

Commercial aviation solved all three problems decades ago.

---

## 2. Four Real Aviation Standards That Solve This Cleanly

### Standard 1: Electronic Checklist & Challenge-Response (Airbus ECAM / Boeing ECL / NASA)
In a modern cockpit, pilots do not check boxes on paper sheets that get thrown away or overwritten. They run an **Electronic Checklist (ECL)** built on NASA human-factors research (*Human Performance in Flight Deck Checklists*, Degani & Wiener):
- **Challenge -> Expected Response**: every line pairs a single item with its exact expected state (`Disk space -> > 20% FREE`, `Offsite sync -> UP TO DATE`). You do not read vague prose; you verify a concrete state.
- **Two distinct execution modes**:
  - **Do-Verify** (*Faire puis Vérifier*) for frequent routines you know by heart: perform the flow, then verify only the critical safety items on one screen.
  - **Read-Do** (*Lire puis Faire*) for rare or complex procedures: read each step carefully, execute it, then confirm.
- **Zero document pollution**: executing the checklist tracks progress dynamically and resets cleanly with one action, leaving the master procedure intact.

### Standard 2: Alert Hierarchy & Abnormal Handling (EASA CS 25.1322)
European Aviation Safety Agency specification **CS 25.1322** defines a strict, non-ambiguous color and priority hierarchy for flight-deck alerts:
- **Normal (Green)**: verified and within limits.
- **Caution (Amber)**: abnormal condition requiring awareness or deferred follow-up (similar to a Minimum Equipment List / MEL deferral) — it does not stop the run, but it must stay visible.
- **Warning (Red)**: immediate abnormal condition requiring instant action via a dedicated troubleshooting / Quick Reference Handbook (QRH) procedure.

In practice, when a checklist item fails, you should be able to flag it as **Caution** (deferred) or **Warning** (immediately opening the linked troubleshooting sheet in an adjacent pane without losing your checklist progress).

### Standard 3: The "Dark Cockpit" Philosophy (EASA CS 25.1322 / Airbus)
In a modern airliner, when every system is operating normally, **every warning light is off**. The cockpit is literally dark. An indicator lights up *only* when something is abnormal or requires human action.

Applied to a personal or technical Obsidian vault, a **Dark Cockpit panel** stays completely quiet (`ALL CLEAR`) when all procedures are current. It surfaces **only** exceptions: overdue procedure reviews, expired temporary experiments, or unfinished improvements. Zero dashboard noise.

### Standard 4: Document Currency & Periodic Reviews (EASA Part-145 145.A.45)
Aviation maintenance organizations under **EASA Part-145 (`145.A.45`)** are legally required to ensure that every procedure and troubleshooting manual in use is **current and periodically verified**.
- Critical troubleshooting sheets (`DEP` / QRH) are reviewed on a short cycle (for example, every 90 days) so they actually work during a real outage.
- Routine checklists (`CHK`) and procedures (`SOP`) follow a defined review cycle (e.g., 180 or 365 days), tracked in YAML frontmatter (`last_reviewed` / `derniere_revue`).
- Temporary experiments (`[TEST 01/12 -> 15/12]`) carry an explicit end date so tests never turn into permanent clutter.

---

## 3. How Checklist Cockpit Brings This to Obsidian
**Checklist Cockpit** is a free, open-source Obsidian community plugin (MIT license, desktop and mobile, English and French) designed directly around these four standards:

1. **Electronic Checklist Runner (Zero Source Mutation)**:
   - Opens any Markdown note containing checkboxes (`- [ ] Item -> Expected state`) or numbered SOP steps in a clean, single-screen Challenge-Response runner.
   - Keyboard and touch friendly: `Space` or `Enter` marks an item **OK** (green) and advances; `C` marks **CAUTION** (amber); `W` marks **WARNING** (red) and automatically opens the linked troubleshooting note (`troubleshooting` / `dep`) in a split pane; `R` resets cleanly.
   - Clicking **Close & Mark Reviewed** updates `last_reviewed` in frontmatter and optionally appends a timestamped compliance entry to an execution log note — while leaving your original `- [ ]` lines completely untouched.

2. **Dark Cockpit Review Panel**:
   - Monitors your procedures folder (or all notes tagged `type: CHK / SOP / DEP / REF`).
   - Displays `DARK COCKPIT — ALL CLEAR` when everything is within its review cycle.
   - Alerts immediately in **WARNING (red)** for overdue troubleshooting sheets and **CAUTION (amber)** for overdue checklists, expired `[TEST]` deadlines, or pending `[TO RESUME]` items — showing the exact line text so you know what to fix before even opening the note.

3. **Zero Emojis, Zero Clutter**:
   - Built with restrained typography, monospaced expected states, and strict EASA color coding so your brain reads status in under one second.

---

## 4. Getting Started in 60 Seconds
1. Install **Checklist Cockpit** from Obsidian's Community Plugins directory (`community.obsidian.md/plugins/checklist-cockpit`).
2. Open any existing checklist or SOP note — no mandatory frontmatter is required to start.
3. Click the **Checklist Cockpit** ribbon icon and choose **Run active note as Electronic Checklist**.
4. Optionally add `type: CHK`, `mode: do-verify`, `last_reviewed: YYYY-MM-DD`, and `troubleshooting: "[[DEP - Your Recovery Note]]"` in frontmatter to unlock automatic Dark Cockpit monitoring and one-click anomaly handoff.

---

## Key Takeaway for Viewers
You do not need a complex task-management empire to run reliable routines. Borrow four proven rules from aviation — **Challenge-Response**, **Zero-Mutation Execution**, **Warning/Caution Triage**, and **Dark Cockpit Review Cycles** — and turn your Obsidian vault into a calm, dependable flight deck.
