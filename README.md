# Checklist Cockpit

> English first · Version française plus bas -> [aller à la version française](#francais)

An **aviation-inspired Electronic Checklist & Standard Operating Procedure (SOP) runner** for Obsidian, built around real flight-deck standards (**Airbus ECAM / Boeing ECL**, **NASA** checklist human-factors research, **EASA CS 25.1322**, and **EASA Part-145 145.A.45**).

Run reusable checklists and runbooks **without modifying your Markdown checkboxes** (zero pollution, zero conflict with Obsidian Tasks), handle deviations cleanly, and keep your procedures current with a quiet **Dark Cockpit** review panel.

![Checklist Cockpit animated demo: Electronic Checklist Runner, DEP anomaly handoff, and Dark Cockpit panel](docs/demo-checklist-cockpit.gif)

**Install:** Available directly in **Obsidian -> Settings -> Community plugins -> Browse -> Checklist Cockpit** ([Obsidian Community Directory](https://community.obsidian.md/plugins/checklist-cockpit)).

## Video Walkthrough (English — 1 min 40 s)

Watch directly below or [open on YouTube](https://youtu.be/d1oDpMQwLNA) ([Version française sur YouTube](https://youtu.be/uwtIZC5ULuI)):

https://github.com/user-attachments/assets/41a502eb-fd4c-4a51-bf5e-5ef870b021e5

## Why

In Markdown, checking off items in a reusable SOP or routine checklist modifies the file itself — forcing messy workarounds (reset plugins, duplicated template files, or polluted Tasks queries). And procedures slowly go stale without anyone noticing.

**Checklist Cockpit** separates **execution** from **source notes**:
- Your Markdown note stays untouched and reusable.
- Each item renders in **Challenge-Response** format (`Item .......... EXPECTED STATE`).
- Deviations (`CAUTION` / `WARNING`) link directly to your troubleshooting note (`DEP`) without losing your place.
- A **Dark Cockpit** side panel stays completely quiet when every procedure is current, surfacing only overdue reviews and expired temporary tests.

## Features

- **Electronic Checklist Runner (zero source mutation)**:
  - Works on **any Markdown note** with checkboxes (`- [ ] Item -> Expected state` or plain `- [ ] Item`) or numbered SOP steps (`1. Step`).
  - Displays `DO-VERIFY` or `READ-DO` execution mode, version, last review date, progress bar, and optional `IN PROGRESS` notices / quick links.
  - Fast keyboard & touch execution: `Space` / `Enter` (OK), `C` (Caution / deferred), `W` (Warning + jumps to linked troubleshooting note), `R` (Reset).
  - **Close & Mark Reviewed**: optionally updates `last_reviewed` (`derniere_revue`) in frontmatter and appends a timestamped compliance entry to an execution log note.
- **Deviation & Anomaly Handling (`EASA CS 25.1322`)**:
  - Three explicit item states: **OK** (green), **CAUTION** (amber — deferred), **WARNING** (red — opens linked `dep` / `troubleshooting` note in an adjacent pane).
- **Dark Cockpit Side Panel (`EASA Part-145 145.A.45`)**:
  - Quiet `ALL CLEAR` view when everything is current.
  - Surfaces only overdue review cycles (e.g. `DEP` > 90 days, `CHK` > 180 days, `SOP`/`REF` > 365 days — all configurable), expired temporary `[TEST DD/MM -> DD/MM]` trials, and pending `[TO RESUME]` / `[À REPRENDRE]` items.
- **English & French UI (auto-detected)**, desktop & mobile, zero emojis.

## Usage

### 1. Run any checklist or procedure
Open any Markdown note with checkboxes or numbered steps, then click the **Checklist Cockpit** ribbon icon or run:
- `Checklist Cockpit: Run active note as Electronic Checklist`

Optional Challenge-Response syntax inside your note:

```markdown
---
type: CHK
mode: do-verify
version: "1.0"
last_reviewed: 2026-12-27
troubleshooting: "[[DEP - Weekly Backup]]"
---

# CHK - Weekly Server Check

## Verification
- [ ] Disk space -> > 20% FREE
- [ ] Offsite sync -> UP TO DATE
- [ ] Alert mailbox -> EMPTY
```

*(French frontmatter keys `derniere_revue`, `dep`, `mode: faire-verifier / lire-faire`, and `## EN COURS` are supported natively as well.)*

### 2. Monitor procedure currency (Dark Cockpit)
Run `Checklist Cockpit: Open Dark Cockpit review panel` (or click the ribbon icon). Optionally set your procedures folder (e.g. `00_Process`) and review cycles in **Settings -> Checklist Cockpit**.

## Feedback & Support

- Found a bug or have a feature idea? [Open an issue on GitHub](https://github.com/DevidCode/obsidian-checklist-cockpit/issues).
- Support development on [Ko-fi](https://ko-fi.com/devidcode).

## License

[MIT](LICENSE) © DevidCode

---

<a id="francais"></a>

# Checklist Cockpit — Français

> La version anglaise est en haut de ce fichier -> [go to English version](#checklist-cockpit)

Un **exécuteur de checklists et procédures (Electronic Checklist)** pour Obsidian, inspiré directement des standards de l'aviation (**Airbus ECAM / Boeing ECL**, **NASA**, **EASA CS 25.1322**, **EASA Part-145 145.A.45**).

**Installation :** Disponible dans **Obsidian -> Paramètres -> Plugins communautaires -> Parcourir -> Checklist Cockpit** ([Fiche officielle Obsidian](https://community.obsidian.md/plugins/checklist-cockpit)).

## Vidéo de présentation (Français — 1 min 31 s)

Regarder directement ci-dessous ou [ouvrir sur YouTube](https://youtu.be/uwtIZC5ULuI) ([English version on YouTube](https://youtu.be/d1oDpMQwLNA)) :

https://github.com/user-attachments/assets/f3def45f-c01f-4149-b4ac-181d09bb459a

## Pourquoi

Exécuter une checklist réutilisable dans Markdown modifie directement les cases `- [ ]` du fichier source (polluant le coffre et le plugin *Tasks*). **Checklist Cockpit** sépare l'exécution de la fiche modèle :

- **Exécution sans altérer la note source** : affichage 1 écran *Challenge-Response* (`Élément .......... ÉTAT ATTENDU`), modes *Faire puis Vérifier* / *Lire puis Faire*, raccourcis clavier (`Espace`, `C`, `W`, `R`), bouton **Reset** et clôture avec mise à jour de `derniere_revue` + journal d'exécution optionnel.
- **Gestion des anomalies (`EASA CS 25.1322`)** : états `CONFORME` (vert), `CAUTION` (ambre) et `WARNING` (rouge -> ouvre directement la fiche `DEP` liée en volet adjacent sans perdre sa progression).
- **Panneau *Dark Cockpit* (`EASA Part-145 145.A.45`)** : silencieux quand tout est conforme ; n'affiche que les fiches dépassant leur cycle de révision (ex. `DEP` > 90 j), les essais `[TEST JJ/MM -> JJ/MM]` expirés et les points `[À REPRENDRE]` dans `EN COURS`.
- **Compatible nativement** avec la structure `CHK / SOP / REF / DEP` et les fiches Markdown standards.

## Soutien

Soutenir le développement sur [Ko-fi](https://ko-fi.com/devidcode) · [Licence MIT](LICENSE) © DevidCode
