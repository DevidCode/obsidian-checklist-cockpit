# Piloter ses procédures dans Obsidian comme un cockpit d'avion avec Checklist Cockpit

## 1. Le problème caché des checklists en Markdown
Dans Obsidian, on utilise les mêmes cases à cocher (`- [ ]`) pour deux usages totalement différents : des tâches ponctuelles (« Appeler le dentiste ») et des **procédures réutilisables** (« Contrôle comptes hebdo », « Vérification des sauvegardes serveur », « Préparation de voyage », « Mise en production »).

Dès qu'on exécute une procédure réutilisable dans une note Markdown ordinaire, trois problèmes apparaissent immédiatement :
1. **On salit la fiche modèle** : cocher `- [x]` modifie le fichier source, oblige à tout décocher ensuite et pollue les vues du plugin *Tasks*.
2. **On perd le fil en cas de blocage** : si le contrôle n°4 échoue, on quitte la note pour chercher quoi faire, et on perd sa progression.
3. **Les procédures vieillissent en silence** : personne ne remarque qu'une fiche de dépannage n'a pas été relue depuis un an… jusqu'au jour où la panne arrive vraiment.

L'aviation civile a résolu ces trois problèmes il y a plusieurs décennies avec des standards précis.

---

## 2. Quatre vrais standards aéronautiques appliqués à Obsidian

### Standard 1 : Electronic Checklist et format Challenge-Response (Airbus ECAM / Boeing ECL / NASA)
Dans un avion de ligne moderne, les pilotes ne cochent pas une feuille volante qu'il faut effacer ensuite. Ils exécutent une **Electronic Checklist (ECL)** conçue à partir des travaux de la NASA sur les facteurs humains (*Human Performance in Flight Deck Checklists*, Degani & Wiener) :
- **Format Élément -> État attendu (*Challenge-Response*)** : chaque contrôle associe un point précis à son état exact attendu (`Espace disque -> > 20 % LIBRE`, `Synchronisation distante -> À JOUR`). On ne relit pas un paragraphe flou : on vérifie un état objectif.
- **Deux modes d'exécution distincts** :
  - **Faire puis Vérifier (*Do-Verify*)** pour les routines fréquentes maîtrisées : on réalise la routine, puis on vérifie uniquement les points critiques sur un seul écran.
  - **Lire puis Faire (*Read-Do*)** pour les procédures rares ou délicates (`SOP`) : on lit une étape, on l'exécute, puis on la valide.
- **Zéro altération de la fiche modèle** : l'exécution suit la progression en direct et se réinitialise en un clic, sans jamais modifier les `- [ ]` du fichier Markdown.

### Standard 2 : Hiérarchie des alertes et gestion d'anomalie (EASA CS 25.1322)
La spécification européenne **EASA CS 25.1322** impose un code couleur strict et universel dans le cockpit :
- **Conforme (Vert)** : point vérifié et dans les limites.
- **CAUTION (Ambre)** : anomalie non bloquante à garder en vue ou à différer proprement (logique de la Liste minimale d'équipements / MEL).
- **WARNING (Rouge)** : anomalie bloquante nécessitant une action immédiate via la fiche de dépannage dédiée (`DEP` / Quick Reference Handbook).

En cas d'écart pendant une checklist, on doit pouvoir marquer la ligne en **CAUTION** (différé) ou en **WARNING** — ce qui ouvre immédiatement la fiche `DEP` associée dans un volet à côté sans perdre son avancement.

### Standard 3 : Le principe du « Dark Cockpit » (EASA CS 25.1322 / Airbus)
Dans un cockpit moderne, lorsque tous les systèmes fonctionnent normalement, **tous les voyants sont éteints**. Un indicateur ne s'allume que lorsqu'une anomalie ou une action humaine est réellement requise.

Appliqué à Obsidian, un panneau **Dark Cockpit** reste totalement silencieux (`DARK COCKPIT — CONFORME`) tant que vos procédures sont à jour. Il n'affiche **que** les exceptions : fiches dont la date de révision est dépassée, essais temporaires arrivés à échéance, ou points en attente. Zéro bruit visuel.

### Standard 4 : Validité documentaire et revues périodiques (EASA Part-145 145.A.45)
La réglementation **EASA Part-145 (`145.A.45`)** impose que chaque procédure et fiche de dépannage utilisée soit **à jour et vérifiée périodiquement** :
- Les fiches de dépannage critiques (`DEP`) sont relues sur un cycle court (par exemple tous les 90 jours) pour être certaines de fonctionner le jour J.
- Les checklists (`CHK`) et procédures (`SOP`) suivent un cycle configuré (180 ou 365 jours), suivi via la propriété `derniere_revue`.
- Les essais temporaires (`[TEST 01/12 -> 15/12]`) dans le bloc `EN COURS` ont une date de fin explicite : passé cette date, le *Dark Cockpit* signale qu'il faut trancher (`ADOPTÉ` ou `ABANDONNÉ`).

---

## 3. Comment le plugin Checklist Cockpit met tout cela en pratique
**Checklist Cockpit** est un plugin communautaire Obsidian gratuit et open source (licence MIT, ordinateur et mobile, français et anglais) construit directement sur ces quatre standards :

1. **Exécuteur Electronic Checklist (sans modifier la note source)** :
   - Ouvre n'importe quelle note contenant des cases `- [ ] Élément -> État attendu` ou des étapes numérotées dans une vue 1 écran ultra-lisible, sans aucun emoji.
   - Pilotage fluide au clic, au tactile ou au clavier : `Espace` / `Entrée` valide en vert (`OK`), `C` marque en ambre (`CAUTION`), `W` marque en rouge (`WARNING`) et ouvre directement la fiche `DEP` liée dans un volet adjacent, `R` réinitialise.
   - Le bouton **Clôturer et marquer revu** met à jour `derniere_revue` dans les propriétés et ajoute optionnellement une ligne horodatée dans un journal d'exécution — sans toucher aux `- [ ]` de la fiche.

2. **Panneau latéral Dark Cockpit** :
   - Surveille votre dossier de procédures (par exemple `00_Process`) ou toutes les fiches portant `type: CHK / SOP / DEP / REF`.
   - Affiche `DARK COCKPIT — CONFORME` quand tout est à jour.
   - Remonte en **WARNING (rouge)** les fiches `DEP` dépassant leur cycle de revue et en **CAUTION (ambre)** les autres revues échues, les essais `[TEST]` expirés et les points `[À REPRENDRE]` — avec le texte exact de chaque point en attente.

---

## 4. Démarrer en 60 secondes dans Obsidian
1. Installez **Checklist Cockpit** depuis le catalogue officiel des plugins communautaires d'Obsidian (`community.obsidian.md/plugins/checklist-cockpit`).
2. Ouvrez n'importe quelle checklist ou procédure existante (aucun frontmatter obligatoire pour commencer).
3. Cliquez sur l'icône **Checklist Cockpit** dans le ruban à gauche -> **Exécuter la note active en Electronic Checklist**.
4. Ajoutez si vous le souhaitez `type: CHK`, `mode: faire-verifier`, `derniere_revue: AAAA-MM-JJ` et `dep: "[[DEP - Nom]]"` dans les propriétés pour activer le suivi *Dark Cockpit* et l'ouverture directe du dépannage.

---

## Message clé à retenir
Pas besoin d'une usine à gaz de productivité pour avoir des routines fiables : quatre règles éprouvées de l'aviation — **Challenge-Response**, **exécution sans altération**, **triage Warning/Caution** et **Dark Cockpit** — suffisent pour transformer Obsidian en poste de pilotage calme et fiable.
