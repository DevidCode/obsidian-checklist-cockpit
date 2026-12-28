import { ResolvedLanguage } from "./checklist_engine";

export interface ReleaseNoteContent {
	benefits: string[];
	howTo: string[];
	summary: string[];
}

export const RELEASE_NOTES: Record<string, { en: ReleaseNoteContent; fr: ReleaseNoteContent }> = {
	"1.0.3": {
		en: {
			benefits: [
				"Execute reusable checklists, SOPs, and runbooks without modifying or cluttering your source Markdown checkboxes (zero conflict with Obsidian Tasks).",
				"Spot deviations immediately with aviation-style Challenge-Response alignment and jump straight to your linked troubleshooting note (DEP) without losing progress.",
				"Keep your procedures trustworthy with a quiet Dark Cockpit panel: blank when everything is current, alerting only on overdue reviews, pending items, or expired tests.",
			],
			howTo: [
				"Open any note containing checkboxes (`- [ ] Item -> Expected state`) or numbered SOP steps, then click the ribbon icon or run 'Checklist Cockpit: Run active note as Electronic Checklist'.",
				"Check off items by clicking or pressing Space/Enter; press C (Caution) to defer an item, W (Warning) to flag an anomaly and open your linked DEP note, or R to reset.",
				"Open the 'Dark Cockpit' side panel (Settings -> Procedures folder) to monitor overdue review cycles, exact [TO RESUME] items, and expired [TEST] deadlines.",
			],
			summary: [
				"Fixed What's New pop-up on fresh installs and patch updates with direct Ko-fi, YouTube, and GitHub links at the top",
				"Dark Cockpit displays the exact item text for [TO RESUME] / [À REPRENDRE] and expired [TEST] notices",
				"Electronic Checklist Runner (Challenge-Response, zero Markdown mutation, keyboard shortcuts, EASA CS 25.1322 alerts)",
				"Verified GitHub build provenance attestations and full Obsidian 2026 compliance",
			],
		},
		fr: {
			benefits: [
				"Exécutez vos checklists et procédures (CHK / SOP) sans jamais salir les cases `- [ ]` de la note source ni polluer le plugin Tasks.",
				"Repérez immédiatement tout écart grâce à l'affichage Challenge-Response (Élément -> État attendu) et basculez directement vers votre fiche DEP en cas de blocage sans perdre votre progression.",
				"Maintenez vos procédures fiables grâce au panneau Dark Cockpit : silencieux quand tout est conforme, il n'affiche que les revues échues, les points en cours et les essais [TEST] expirés.",
			],
			howTo: [
				"Ouvrez une fiche CHK ou SOP (ou toute note à cases `- [ ]`) puis cliquez sur l'icône du ruban ou lancez « Exécuter la note active en Electronic Checklist ».",
				"Validez chaque contrôle au clic ou au clavier (Espace / Entrée), appuyez sur C (Caution) pour différer, W (Warning) pour signaler une anomalie et ouvrir la DEP liée, ou R pour réinitialiser.",
				"Configurez votre dossier de procédures dans les réglages puis ouvrez le panneau latéral Dark Cockpit pour surveiller vos cycles de revue et vos points [À REPRENDRE] / [TEST].",
			],
			summary: [
				"Correction de la fenêtre Nouveautés à l'installation et après mise à jour, avec bandeau Ko-fi, YouTube et GitHub en haut",
				"Dark Cockpit affiche le texte exact de chaque point [À REPRENDRE] et [TEST] expiré",
				"Exécuteur Electronic Checklist (Challenge-Response, zéro altération Markdown, raccourcis clavier, alertes EASA CS 25.1322)",
				"Attestations cryptographiques GitHub vérifiées et conformité complète Obsidian 2026",
			],
		},
	},
	"1.0.1": {
		en: {
			benefits: [
				"Immediately distinguish multiple pending items inside the same procedure without opening the note first.",
			],
			howTo: [
				"Open the Dark Cockpit panel and click Refresh: each pending [TO RESUME] or expired [TEST] alert now displays the exact summary text from your IN PROGRESS section.",
			],
			summary: [
				"Dark Cockpit now shows the real item text for [TO RESUME] / [À REPRENDRE] and expired [TEST] notices instead of a generic label (#1)",
			],
		},
		fr: {
			benefits: [
				"Distinguez immédiatement plusieurs points en attente dans une même fiche sans avoir besoin de l'ouvrir au préalable.",
			],
			howTo: [
				"Ouvrez le panneau Dark Cockpit et cliquez sur Actualiser : chaque alerte [À REPRENDRE] ou [TEST] expiré affiche désormais le texte exact de votre ligne EN COURS.",
			],
			summary: [
				"Dark Cockpit affiche désormais le texte réel de chaque point [À REPRENDRE] et [TEST] expiré au lieu d'un libellé générique (#1)",
			],
		},
	},
	"1.0.0": {
		en: {
			benefits: [
				"Execute reusable checklists, SOPs, and runbooks without modifying or cluttering your source Markdown checkboxes (zero conflict with Obsidian Tasks).",
				"Spot deviations immediately with aviation-style Challenge-Response alignment and jump straight to your linked troubleshooting note (DEP) without losing progress.",
				"Keep your procedures trustworthy with a quiet Dark Cockpit panel: blank when everything is current, alerting only on overdue reviews or expired tests.",
			],
			howTo: [
				"Open any note containing checkboxes (`- [ ] Item -> Expected state`) or numbered SOP steps, then run 'Checklist Cockpit: Run active note as Electronic Checklist' (or click the ribbon icon).",
				"Check off items by clicking or pressing Space/Enter; press C (Caution) to defer an item, W (Warning) to flag an anomaly and open your linked DEP note, or R to reset.",
				"Open the 'Dark Cockpit' side panel (Settings -> Procedures folder, e.g. `00_Process`) to monitor review cycles (`last_reviewed` / `derniere_revue`) and temporary `[TEST]` deadlines.",
			],
			summary: [
				"Electronic Checklist Runner with Challenge-Response display (DO-VERIFY / READ-DO)",
				"Zero-mutation execution, 1-click Reset, keyboard shortcuts, and optional execution log + review date update",
				"EASA CS 25.1322 alert states (NORMAL / CAUTION / WARNING) with direct jump to linked DEP / troubleshooting note",
				"Dark Cockpit side panel monitoring document review cycles (EASA Part-145 145.A.45) and expired [TEST] items",
				"Native support for both English and French frontmatter & interface (auto-detected)",
			],
		},
		fr: {
			benefits: [
				"Exécutez vos checklists et procédures (CHK / SOP) sans jamais salir les cases `- [ ]` de la note source ni polluer le plugin Tasks.",
				"Repérez immédiatement tout écart grâce à l'affichage Challenge-Response (Élément -> État attendu) et basculez directement vers votre fiche DEP en cas de blocage sans perdre votre progression.",
				"Maintenez vos procédures fiables grâce au panneau Dark Cockpit : silencieux quand tout est conforme, il n'affiche que les revues échues et les essais [TEST] expirés.",
			],
			howTo: [
				"Ouvrez une fiche CHK ou SOP (ou toute note à cases `- [ ]`) puis cliquez sur l'icône du ruban ou lancez « Exécuter la note active en Electronic Checklist ».",
				"Validez chaque contrôle au clic ou au clavier (Espace / Entrée), appuyez sur C (Caution) pour différer, W (Warning) pour signaler une anomalie et ouvrir la DEP liée, ou R pour réinitialiser.",
				"Configurez votre dossier de procédures (ex. `00_Process`) dans les réglages puis ouvrez le panneau latéral Dark Cockpit pour surveiller vos cycles de revue (`derniere_revue`) et vos essais `[TEST]`.",
			],
			summary: [
				"Exécuteur Electronic Checklist en mode Challenge-Response (Faire puis Vérifier / Lire puis Faire)",
				"Exécution sans altération du Markdown source, Reset 1 clic, raccourcis clavier, mise à jour de `derniere_revue` et journal d'exécution optionnel",
				"États d'alerte EASA CS 25.1322 (CONFORME / CAUTION / WARNING) avec accès direct à la fiche DEP liée",
				"Panneau latéral Dark Cockpit pour les cycles de révision (EASA Part-145 145.A.45) et les essais [TEST] / [À REPRENDRE]",
				"Compatibilité native FR & EN (interface auto + propriétés Obsidian)",
			],
		},
	},
};

export function getReleaseNoteForVersion(
	version: string,
	lang: ResolvedLanguage
): ReleaseNoteContent | null {
	const entry = RELEASE_NOTES[version] ?? Object.values(RELEASE_NOTES)[0];
	if (!entry) return null;
	return lang === "fr" ? entry.fr : entry.en;
}
