/**
 * Pure, testable aviation Electronic Checklist & Dark Cockpit engine.
 * Standards referenced:
 * - Airbus ECAM / Boeing ECL / NASA Human Performance in Flight Deck Checklists (Challenge-Response, Do-Verify, Read-Do)
 * - EASA CS 25.1322 (Warning / Caution / Advisory alert hierarchy & Dark Cockpit principle)
 * - EASA Part-145 145.A.45 (Document currency & periodic review compliance)
 */

export type UiLanguage = "auto" | "en" | "fr";
export type ResolvedLanguage = "en" | "fr";

export type DocType = "CHK" | "SOP" | "DEP" | "REF" | "OTHER";
export type ExecutionMode = "do-verify" | "read-do";
export type ItemStatus = "pending" | "normal" | "caution" | "warning";

export interface ChecklistItem {
	index: number;
	section: string;
	challenge: string;
	response: string;
	rawLine: string;
}

export interface InProgressNotice {
	tag: "NOUVEAU" | "TEST" | "A_REPRENDRE" | "ALERTE" | "INFO";
	raw: string;
	testEndDate?: string; // YYYY-MM-DD when parsed from [TEST DD/MM -> DD/MM] or [TEST YYYY-MM-DD -> YYYY-MM-DD]
	isExpired?: boolean;
}

export interface QuickLink {
	label: string;
	target: string;
	isExternal: boolean;
}

export interface ParsedChecklistDoc {
	title: string;
	docType: DocType;
	mode: ExecutionMode;
	status: string;
	version: string;
	domain: string;
	lastReviewed: string | null; // YYYY-MM-DD
	reviewDaysOverride: number | null;
	depLink: string | null; // linked troubleshooting note (DEP)
	sopLink: string | null;
	refLink: string | null;
	inProgressNotices: InProgressNotice[];
	quickLinks: QuickLink[];
	items: ChecklistItem[];
}

export interface DarkCockpitAlert {
	severity: "WARNING" | "CAUTION";
	category: "REVIEW_OVERDUE" | "TEST_EXPIRED" | "RESUME_PENDING";
	filePath: string;
	fileName: string;
	docType: DocType;
	detail: string;
	daysOverdue?: number;
}

export interface ReviewCycles {
	chkDays: number;
	sopDays: number;
	depDays: number;
	refDays: number;
}

export interface UiStrings {
	runnerTitle: string;
	darkCockpitTitle: string;
	cmdRunActive: string;
	cmdOpenDarkCockpit: string;
	cmdWhatsNew: string;
	modeDoVerify: string;
	modeReadDo: string;
	statusReady: string;
	statusInProgress: string;
	statusComplete: string;
	statusAbnormal: string;
	btnCheck: string;
	btnCaution: string;
	btnWarning: string;
	btnReset: string;
	btnCompleteLog: string;
	btnOpenSource: string;
	btnOpenDep: string;
	btnOpenSop: string;
	btnRefresh: string;
	noActiveNote: string;
	noItemsFound: string;
	sectionInProgress: string;
	sectionQuickLinks: string;
	sectionChecklist: string;
	kbdHint: string;
	completeNotice: (title: string) => string;
	deferredPrompt: string;
	darkAllClear: string;
	darkAllClearSub: string;
	darkWarningGroup: string;
	darkCautionGroup: string;
	alertReviewOverdue: (days: number, limit: number) => string;
	alertReviewMissing: string;
	alertTestExpired: (date: string, snippet?: string) => string;
	alertResumePending: (snippet?: string) => string;
	setLanguageName: string;
	setLanguageDesc: string;
	setProcessFolderName: string;
	setProcessFolderDesc: string;
	setDepDaysName: string;
	setDepDaysDesc: string;
	setChkDaysName: string;
	setChkDaysDesc: string;
	setSopDaysName: string;
	setSopDaysDesc: string;
	setRefDaysName: string;
	setRefDaysDesc: string;
	setLogPathName: string;
	setLogPathDesc: string;
	setUpdateReviewName: string;
	setUpdateReviewDesc: string;
	setShowReleaseNotesName: string;
	setShowReleaseNotesDesc: string;
	modalWhatsNewTitle: (v: string) => string;
	modalBenefitsHeading: string;
	modalHowToHeading: string;
	modalSummaryHeading: string;
	modalShowAfterUpdates: string;
	modalCloseBtn: string;
	modalFeedbackLink: string;
	modalSupportLink: string;
}

const STRINGS_EN: UiStrings = {
	runnerTitle: "Electronic Checklist",
	darkCockpitTitle: "Dark Cockpit",
	cmdRunActive: "Run active note as Electronic Checklist",
	cmdOpenDarkCockpit: "Open Dark Cockpit review panel",
	cmdWhatsNew: "Show What's New (release notes)",
	modeDoVerify: "DO-VERIFY",
	modeReadDo: "READ-DO",
	statusReady: "READY",
	statusInProgress: "IN PROGRESS",
	statusComplete: "CHECKLIST COMPLETE",
	statusAbnormal: "ABNORMAL / DEFERRED",
	btnCheck: "CHECK",
	btnCaution: "CAUTION",
	btnWarning: "WARNING",
	btnReset: "RESET",
	btnCompleteLog: "CLOSE & MARK REVIEWED",
	btnOpenSource: "SOURCE",
	btnOpenDep: "OPEN DEP / TROUBLESHOOT",
	btnOpenSop: "OPEN SOP",
	btnRefresh: "REFRESH",
	noActiveNote: "Open a checklist or procedure note, then run 'Checklist Cockpit: Run active note as Electronic Checklist'.",
	noItemsFound: "No checklist items (- [ ] or numbered steps) found in this note.",
	sectionInProgress: "IN PROGRESS / ACTIVE NOTICES",
	sectionQuickLinks: "QUICK ACCESS",
	sectionChecklist: "VERIFICATION",
	kbdHint: "Space / Enter: check active item · C: caution · W: warning · R: reset",
	completeNotice: (t) => `Checklist closed: ${t}`,
	deferredPrompt: "Deferred item logged.",
	darkAllClear: "DARK COCKPIT — ALL CLEAR",
	darkAllClearSub: "All monitored procedures are current and no temporary tests are overdue.",
	darkWarningGroup: "WARNING — IMMEDIATE ATTENTION",
	darkCautionGroup: "CAUTION — REVIEW / FOLLOW-UP DUE",
	alertReviewOverdue: (days, limit) => `Review overdue by ${days}d (cycle: ${limit}d)`,
	alertReviewMissing: "Missing last review date",
	alertTestExpired: (d, snippet) =>
		snippet ? `Expired [TEST] (${d}): ${snippet}` : `Temporary [TEST] expired on ${d}`,
	alertResumePending: (snippet) =>
		snippet ? `[TO RESUME] ${snippet}` : "Pending [TO RESUME] item in IN PROGRESS",
	setLanguageName: "Interface language",
	setLanguageDesc: "Auto follows Obsidian's language setting.",
	setProcessFolderName: "Procedures folder (optional)",
	setProcessFolderDesc:
		"Restrict Dark Cockpit monitoring to a folder (e.g. 00_Process). Leave empty to scan notes with type: CHK/SOP/DEP/REF.",
	setDepDaysName: "DEP / Troubleshooting review cycle (days)",
	setDepDaysDesc: "Maximum age before a DEP note triggers a Dark Cockpit alert (default: 90 days).",
	setChkDaysName: "CHK / Checklist review cycle (days)",
	setChkDaysDesc: "Maximum age before a CHK note triggers an alert (0 = disabled, default: 180 days).",
	setSopDaysName: "SOP / Procedure review cycle (days)",
	setSopDaysDesc: "Maximum age before an SOP note triggers an alert (0 = disabled, default: 365 days).",
	setRefDaysName: "REF / Reference review cycle (days)",
	setRefDaysDesc: "Maximum age before a REF note triggers an alert (0 = disabled, default: 365 days).",
	setLogPathName: "Execution log note (optional)",
	setLogPathDesc:
		"If set (e.g. 00_Process/LOG - Executions.md), closing a checklist appends a timestamped compliance entry.",
	setUpdateReviewName: "Update review date on close",
	setUpdateReviewDesc:
		"When clicking 'Close & Mark Reviewed', update derniere_revue / last_reviewed in the note's frontmatter.",
	setShowReleaseNotesName: "Show What's New after updates",
	setShowReleaseNotesDesc:
		"Display a summary modal once after updating Checklist Cockpit.",
	modalWhatsNewTitle: (v) => `Checklist Cockpit v${v} — What's New`,
	modalBenefitsHeading: "Why this plugin matters",
	modalHowToHeading: "How to set it up & use it",
	modalSummaryHeading: "Included in this release",
	modalShowAfterUpdates: "Show release notes once after future updates",
	modalCloseBtn: "Close",
	modalFeedbackLink: "Feedback & ideas (GitHub)",
	modalSupportLink: "Support on Ko-fi",
};

const STRINGS_FR: UiStrings = {
	runnerTitle: "Electronic Checklist",
	darkCockpitTitle: "Dark Cockpit",
	cmdRunActive: "Exécuter la note active en Electronic Checklist",
	cmdOpenDarkCockpit: "Ouvrir le panneau Dark Cockpit (revues)",
	cmdWhatsNew: "Afficher les nouveautés (notes de version)",
	modeDoVerify: "FAIRE PUIS VÉRIFIER",
	modeReadDo: "LIRE PUIS FAIRE",
	statusReady: "PRÊT",
	statusInProgress: "EN COURS",
	statusComplete: "CHECKLIST COMPLÈTE",
	statusAbnormal: "ANOMALIE / DIFFÉRÉ",
	btnCheck: "CONFORME",
	btnCaution: "CAUTION",
	btnWarning: "WARNING",
	btnReset: "RESET",
	btnCompleteLog: "CLÔTURER ET MARQUER REVU",
	btnOpenSource: "FICHE SOURCE",
	btnOpenDep: "OUVRIR DEP",
	btnOpenSop: "OUVRIR SOP",
	btnRefresh: "ACTUALISER",
	noActiveNote: "Ouvrez une fiche CHK ou SOP puis lancez la commande « Exécuter la note active en Electronic Checklist ».",
	noItemsFound: "Aucun élément de contrôle (- [ ] ou étape numérotée) trouvé dans cette fiche.",
	sectionInProgress: "EN COURS / CONSIGNES ACTIVES",
	sectionQuickLinks: "ACCÈS RAPIDES",
	sectionChecklist: "VÉRIFICATION",
	kbdHint: "Espace / Entrée : valider la ligne active · C : caution · W : warning · R : reset",
	completeNotice: (t) => `Checklist clôturée : ${t}`,
	deferredPrompt: "Élément différé consigné.",
	darkAllClear: "DARK COCKPIT — CONFORME",
	darkAllClearSub: "Toutes les fiches surveillées sont à jour et aucun essai temporaire n'est expiré.",
	darkWarningGroup: "WARNING — ACTION REQUISE",
	darkCautionGroup: "CAUTION — REVUE / SUIVI À TRAITER",
	alertReviewOverdue: (days, limit) => `Revue dépassée de ${days} j (cycle : ${limit} j)`,
	alertReviewMissing: "Date de dernière revue absente",
	alertTestExpired: (d, snippet) =>
		snippet ? `[TEST] expiré (${d}) : ${snippet}` : `Essai [TEST] arrivé à échéance le ${d}`,
	alertResumePending: (snippet) =>
		snippet ? `[À REPRENDRE] ${snippet}` : "Point [À REPRENDRE] en attente dans EN COURS",
	setLanguageName: "Langue de l'interface",
	setLanguageDesc: "Auto suit la langue configurée dans Obsidian.",
	setProcessFolderName: "Dossier des procédures (optionnel)",
	setProcessFolderDesc:
		"Limiter la surveillance Dark Cockpit à un dossier (ex. 00_Process). Vide = toutes les fiches portant type: CHK/SOP/DEP/REF.",
	setDepDaysName: "Cycle de revue DEP / Dépannage (jours)",
	setDepDaysDesc: "Âge maximal avant alerte Dark Cockpit sur une fiche DEP (défaut : 90 jours).",
	setChkDaysName: "Cycle de revue CHK / Checklist (jours)",
	setChkDaysDesc: "Âge maximal avant alerte sur une fiche CHK (0 = désactivé, défaut : 180 jours).",
	setSopDaysName: "Cycle de revue SOP / Procédure (jours)",
	setSopDaysDesc: "Âge maximal avant alerte sur une fiche SOP (0 = désactivé, défaut : 365 jours).",
	setRefDaysName: "Cycle de revue REF / Référence (jours)",
	setRefDaysDesc: "Âge maximal avant alerte sur une fiche REF (0 = désactivé, défaut : 365 jours).",
	setLogPathName: "Note journal d'exécution (optionnel)",
	setLogPathDesc:
		"Si renseigné (ex. 00_Process/LOG - Executions.md), la clôture ajoute une ligne horodatée.",
	setUpdateReviewName: "Mettre à jour la date de revue à la clôture",
	setUpdateReviewDesc:
		"Lors du clic sur « Clôturer et marquer revu », met à jour derniere_revue / last_reviewed dans le frontmatter.",
	setShowReleaseNotesName: "Afficher les nouveautés après mise à jour",
	setShowReleaseNotesDesc:
		"Affiche une fenêtre récapitulative une seule fois après chaque mise à jour.",
	modalWhatsNewTitle: (v) => `Checklist Cockpit v${v} — Nouveautés`,
	modalBenefitsHeading: "Ce que ce plugin vous apporte",
	modalHowToHeading: "Comment le mettre en place et l'utiliser",
	modalSummaryHeading: "Inclus dans cette version",
	modalShowAfterUpdates: "Afficher les nouveautés après les prochaines mises à jour",
	modalCloseBtn: "Fermer",
	modalFeedbackLink: "Retours & idées (GitHub)",
	modalSupportLink: "Soutenir sur Ko-fi",
};

export function resolveLanguage(pref: UiLanguage, obsidianLocale?: string | null): ResolvedLanguage {
	if (pref === "fr") return "fr";
	if (pref === "en") return "en";
	return (obsidianLocale ?? "").toLowerCase().startsWith("fr") ? "fr" : "en";
}

export function getUiStrings(lang: ResolvedLanguage): UiStrings {
	return lang === "fr" ? STRINGS_FR : STRINGS_EN;
}

export function formatDateYmd(d: Date): string {
	const y = d.getFullYear();
	const m = String(d.getMonth() + 1).padStart(2, "0");
	const day = String(d.getDate()).padStart(2, "0");
	return `${y}-${m}-${day}`;
}

export function formatTimestampLocal(d: Date): string {
	const hh = String(d.getHours()).padStart(2, "0");
	const mm = String(d.getMinutes()).padStart(2, "0");
	return `${formatDateYmd(d)} ${hh}:${mm}`;
}

function asTrimmedString(raw: unknown): string {
	return typeof raw === "string" || typeof raw === "number" || typeof raw === "boolean"
		? String(raw).trim()
		: "";
}

export function normalizeDocType(rawType: unknown, fileName = ""): DocType {
	const s = asTrimmedString(rawType).toUpperCase();
	if (s === "CHK" || s === "CHECKLIST") return "CHK";
	if (s === "SOP" || s === "PROCEDURE" || s === "RUNBOOK") return "SOP";
	if (s === "DEP" || s === "TROUBLESHOOTING" || s === "QRH") return "DEP";
	if (s === "REF" || s === "REFERENCE") return "REF";

	const upperName = fileName.trim().toUpperCase();
	if (upperName.startsWith("CHK -") || upperName.startsWith("CHK_")) return "CHK";
	if (upperName.startsWith("SOP -") || upperName.startsWith("SOP_")) return "SOP";
	if (upperName.startsWith("DEP -") || upperName.startsWith("DEP_")) return "DEP";
	if (upperName.startsWith("REF -") || upperName.startsWith("REF_")) return "REF";
	return "OTHER";
}

export function normalizeMode(rawMode: unknown, docType: DocType): ExecutionMode {
	const s = asTrimmedString(rawMode).toLowerCase();
	if (s.includes("lire") || s.includes("read")) return "read-do";
	if (s.includes("faire-verifier") || s.includes("do-verify")) return "do-verify";
	return docType === "SOP" || docType === "DEP" ? "read-do" : "do-verify";
}

export function parseReviewDate(raw: unknown): string | null {
	if (!raw) return null;
	if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
		return formatDateYmd(raw);
	}
	const s = asTrimmedString(raw);
	const iso = s.match(/^(\d{4}-\d{2}-\d{2})/);
	if (iso) return iso[1];
	const fr = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
	if (fr) return `${fr[3]}-${fr[2]}-${fr[1]}`;
	return null;
}

function cleanWikiTarget(raw: unknown): string | null {
	if (!raw) return null;
	const s = asTrimmedString(raw);
	if (!s || s === "(Aucune)" || s === "(None)" || s === "—") return null;
	const m = s.match(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/);
	return m ? m[1].trim() : s;
}

function stripFrontmatter(raw: string): string {
	return raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
}

/**
 * Splits a checklist item into Challenge -> Expected Response.
 * Supports `->`, `→`, `=>`, or `: ` fallback if no arrow is present.
 */
export function splitChallengeResponse(text: string): { challenge: string; response: string } {
	const arrowMatch = text.match(/^(.*?)\s*(?:->|→|=>)\s*(.+)$/);
	if (arrowMatch) {
		return {
			challenge: arrowMatch[1].trim(),
			response: arrowMatch[2].trim(),
		};
	}
	return { challenge: text.trim(), response: "CHECKED" };
}

/**
 * Parses a [TEST DD/MM -> DD/MM] or [TEST YYYY-MM-DD -> YYYY-MM-DD] end date.
 */
export function parseTestEndDate(line: string, refDate: Date): string | null {
	const iso = line.match(/\[TEST[^\]]*(?:->|→)\s*(\d{4}-\d{2}-\d{2})\s*\]/i);
	if (iso) return iso[1];
	const dm = line.match(/\[TEST[^\]]*(?:->|→)\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s*\]/i);
	if (dm) {
		const day = dm[1].padStart(2, "0");
		const month = dm[2].padStart(2, "0");
		const year = dm[3]
			? dm[3].length === 2
				? `20${dm[3]}`
				: dm[3]
			: String(refDate.getFullYear());
		return `${year}-${month}-${day}`;
	}
	return null;
}

export function parseChecklistDocument(
	rawContent: string,
	frontmatter: Record<string, unknown>,
	fileBasename: string,
	today: Date = new Date()
): ParsedChecklistDoc {
	const docType = normalizeDocType(frontmatter.type, fileBasename);
	const mode = normalizeMode(frontmatter.mode, docType);
	const status = (asTrimmedString(frontmatter.statut ?? frontmatter.status) || "actif").toLowerCase();
	const version = asTrimmedString(frontmatter.version);
	const domain = asTrimmedString(frontmatter.domaine ?? frontmatter.domain);
	const lastReviewed = parseReviewDate(frontmatter.derniere_revue ?? frontmatter.last_reviewed);

	const rawCycle = frontmatter.review_days ?? frontmatter.cycle_revue;
	const reviewDaysOverride =
		rawCycle !== undefined && rawCycle !== null && Number(rawCycle) > 0
			? Number(rawCycle)
			: null;

	const depLink = cleanWikiTarget(frontmatter.dep ?? frontmatter.troubleshooting);
	const sopLink = cleanWikiTarget(frontmatter.sop);
	const refLink = cleanWikiTarget(frontmatter.ref);

	const body = stripFrontmatter(rawContent).replace(/\r\n/g, "\n");
	const lines = body.split("\n");

	let title = fileBasename;
	let currentHeading = "";
	const inProgressNotices: InProgressNotice[] = [];
	const quickLinks: QuickLink[] = [];
	const checkboxItems: ChecklistItem[] = [];
	const numberedItems: ChecklistItem[] = [];

	const todayYmd = formatDateYmd(today);

	for (const line of lines) {
		const trimmed = line.trim();
		if (!trimmed) continue;

		const h1 = trimmed.match(/^#\s+(.+)$/);
		if (h1 && title === fileBasename) {
			title = h1[1].trim();
			continue;
		}

		const heading = trimmed.match(/^#{2,4}\s+(.+)$/);
		if (heading) {
			currentHeading = heading[1].trim();
			continue;
		}

		const lowerHeading = currentHeading.toLowerCase();

		// Parse EN COURS / IN PROGRESS block
		if (lowerHeading.includes("en cours") || lowerHeading.includes("in progress")) {
			const bullet = trimmed.replace(/^[-*+]\s+/, "").trim();
			if (!bullet || bullet === "—" || bullet === "-") continue;
			const upper = bullet.toUpperCase();
			let tag: InProgressNotice["tag"] = "INFO";
			let testEndDate: string | undefined;
			let isExpired = false;
			if (upper.includes("[TEST")) {
				tag = "TEST";
				const end = parseTestEndDate(bullet, today);
				if (end) {
					testEndDate = end;
					isExpired = end < todayYmd;
				}
			} else if (upper.includes("[À REPRENDRE]") || upper.includes("[A REPRENDRE]") || upper.includes("[TO RESUME]")) {
				tag = "A_REPRENDRE";
			} else if (upper.includes("[ALERTE") || upper.includes("[WARNING")) {
				tag = "ALERTE";
			} else if (upper.includes("[NOUVEAU") || upper.includes("[NEW")) {
				tag = "NOUVEAU";
			}
			inProgressNotices.push({ tag, raw: bullet.replace(/==/g, ""), testEndDate, isExpired });
			continue;
		}

		// Parse Accès rapides / Quick access links
		if (lowerHeading.includes("accès rapide") || lowerHeading.includes("quick access") || lowerHeading.includes("quick links")) {
			const mdLink = trimmed.match(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/);
			if (mdLink) {
				quickLinks.push({ label: mdLink[1], target: mdLink[2], isExternal: true });
				continue;
			}
			const wikiLink = trimmed.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
			if (wikiLink) {
				quickLinks.push({
					label: wikiLink[2] || wikiLink[1],
					target: wikiLink[1],
					isExternal: false,
				});
				continue;
			}
		}

		// Skip revision history table or notes
		if (lowerHeading.includes("historique") || lowerHeading.includes("revision history")) {
			continue;
		}

		// Checklist checkbox items (- [ ] or - [x])
		const cb = trimmed.match(/^[-*+]\s+\[([ xX])\]\s+(.+)$/);
		if (cb) {
			const { challenge, response } = splitChallengeResponse(cb[2]);
			checkboxItems.push({
				index: checkboxItems.length,
				section: currentHeading || "CHECKLIST",
				challenge,
				response,
				rawLine: trimmed,
			});
			continue;
		}

		// Numbered steps (for SOP / DEP notes that use 1. 2. 3. instead of - [ ])
		const num = trimmed.match(/^\d+\.\s+(.+)$/);
		if (num) {
			const { challenge, response } = splitChallengeResponse(num[1]);
			numberedItems.push({
				index: numberedItems.length,
				section: currentHeading || "STEPS",
				challenge,
				response,
				rawLine: trimmed,
			});
		}
	}

	// Prefer checkbox items if any exist; otherwise use numbered steps (ideal for SOPs & DEPs).
	const items = checkboxItems.length > 0 ? checkboxItems : numberedItems;

	return {
		title,
		docType,
		mode,
		status,
		version,
		domain,
		lastReviewed,
		reviewDaysOverride,
		depLink,
		sopLink,
		refLink,
		inProgressNotices,
		quickLinks,
		items,
	};
}

export function evaluateDarkCockpitAlerts(
	docs: Array<{ filePath: string; fileName: string; parsed: ParsedChecklistDoc }>,
	cycles: ReviewCycles,
	strings: UiStrings,
	today: Date = new Date()
): DarkCockpitAlert[] {
	const alerts: DarkCockpitAlert[] = [];
	const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());

	for (const { filePath, fileName, parsed } of docs) {
		// Ignore archived or draft templates
		if (
			parsed.status === "archive" ||
			parsed.status === "archivé" ||
			parsed.status === "archived"
		) {
			continue;
		}

		// 1. Check review cycle compliance (EASA Part-145 145.A.45)
		const defaultLimit =
			parsed.docType === "DEP"
				? cycles.depDays
				: parsed.docType === "CHK"
					? cycles.chkDays
					: parsed.docType === "SOP"
						? cycles.sopDays
						: parsed.docType === "REF"
							? cycles.refDays
							: 0;
		const limit = parsed.reviewDaysOverride ?? defaultLimit;

		if (limit > 0 && parsed.docType !== "OTHER") {
			if (!parsed.lastReviewed) {
				alerts.push({
					severity: parsed.docType === "DEP" ? "WARNING" : "CAUTION",
					category: "REVIEW_OVERDUE",
					filePath,
					fileName,
					docType: parsed.docType,
					detail: strings.alertReviewMissing,
				});
			} else {
				const revDate = new Date(parsed.lastReviewed + "T00:00:00");
				const ageDays = Math.round(
					(todayMidnight.getTime() - revDate.getTime()) / 86400000
				);
				if (ageDays > limit) {
					const overdue = ageDays - limit;
					alerts.push({
						severity: parsed.docType === "DEP" ? "WARNING" : "CAUTION",
						category: "REVIEW_OVERDUE",
						filePath,
						fileName,
						docType: parsed.docType,
						detail: strings.alertReviewOverdue(overdue, limit),
						daysOverdue: overdue,
					});
				}
			}
		}

		// 2. Check expired [TEST] and pending [À REPRENDRE] in EN COURS
		for (const notice of parsed.inProgressNotices) {
			const cleanSnippet = notice.raw
				.replace(/\[(?:TEST[^\]]*|À REPRENDRE|A REPRENDRE|TO RESUME)\]/gi, "")
				.replace(/^[\s:–—-]+/, "")
				.replace(/\s+/g, " ")
				.trim();
			const snippet =
				cleanSnippet.length > 110 ? cleanSnippet.slice(0, 107) + "..." : cleanSnippet;

			if (notice.tag === "TEST" && notice.isExpired && notice.testEndDate) {
				alerts.push({
					severity: "CAUTION",
					category: "TEST_EXPIRED",
					filePath,
					fileName,
					docType: parsed.docType,
					detail: strings.alertTestExpired(notice.testEndDate, snippet || undefined),
				});
			} else if (notice.tag === "A_REPRENDRE") {
				alerts.push({
					severity: "CAUTION",
					category: "RESUME_PENDING",
					filePath,
					fileName,
					docType: parsed.docType,
					detail: strings.alertResumePending(snippet || undefined),
				});
			}
		}
	}

	// Sort: WARNING first, then most overdue first
	return alerts.sort((a, b) => {
		if (a.severity !== b.severity) return a.severity === "WARNING" ? -1 : 1;
		return (b.daysOverdue ?? 0) - (a.daysOverdue ?? 0);
	});
}
