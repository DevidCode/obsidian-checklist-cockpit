import {
	App,
	ItemView,
	Menu,
	Modal,
	Notice,
	Plugin,
	PluginSettingTab,
	Setting,
	SettingDefinitionItem,
	TFile,
	WorkspaceLeaf,
	getLanguage,
	normalizePath,
	requireApiVersion,
} from "obsidian";
import {
	DarkCockpitAlert,
	ItemStatus,
	ParsedChecklistDoc,
	ResolvedLanguage,
	ReviewCycles,
	UiLanguage,
	UiStrings,
	evaluateDarkCockpitAlerts,
	formatDateYmd,
	formatTimestampLocal,
	getUiStrings,
	normalizeDocType,
	parseChecklistDocument,
	resolveLanguage,
} from "./checklist_engine";
import { getReleaseNoteForVersion } from "./release_notes";

const VIEW_TYPE_RUNNER = "checklist-cockpit-runner";
const VIEW_TYPE_DARK_COCKPIT = "checklist-cockpit-dark";

interface ChecklistCockpitSettings {
	language: UiLanguage;
	processFolder: string;
	depReviewDays: number;
	chkReviewDays: number;
	sopReviewDays: number;
	refReviewDays: number;
	executionLogPath: string;
	updateReviewDateOnClose: boolean;
	showReleaseNotes: boolean;
	lastSeenVersion: string;
}

const DEFAULT_SETTINGS: ChecklistCockpitSettings = {
	language: "auto",
	processFolder: "",
	depReviewDays: 90,
	chkReviewDays: 180,
	sopReviewDays: 365,
	refReviewDays: 365,
	executionLogPath: "",
	updateReviewDateOnClose: true,
	showReleaseNotes: true,
	lastSeenVersion: "",
};

function getObsidianLocale(): string {
	try {
		return getLanguage() || "en";
	} catch {
		return "en";
	}
}

export default class ChecklistCockpitPlugin extends Plugin {
	settings: ChecklistCockpitSettings;
	activeChecklistFile: TFile | null = null;

	getLang(): ResolvedLanguage {
		return resolveLanguage(this.settings.language, getObsidianLocale());
	}

	getStrings(): UiStrings {
		return getUiStrings(this.getLang());
	}

	async onload() {
		await this.loadSettings();

		this.registerView(VIEW_TYPE_RUNNER, (leaf) => new ChecklistRunnerView(leaf, this));
		this.registerView(VIEW_TYPE_DARK_COCKPIT, (leaf) => new DarkCockpitView(leaf, this));

		this.addRibbonIcon("check-square", "Checklist Cockpit", (evt) => {
			const s = this.getStrings();
			const menu = new Menu();
			menu.addItem((item) =>
				item
					.setTitle(s.cmdRunActive)
					.setIcon("play")
					.onClick(() => void this.runActiveNoteAsChecklist())
			);
			menu.addItem((item) =>
				item
					.setTitle(s.cmdOpenDarkCockpit)
					.setIcon("shield-alert")
					.onClick(() => void this.openDarkCockpitPanel())
			);
			menu.showAtMouseEvent(evt);
		});

		this.addCommand({
			id: "run-active-checklist",
			name: this.getStrings().cmdRunActive,
			callback: () => void this.runActiveNoteAsChecklist(),
		});

		this.addCommand({
			id: "open-dark-cockpit",
			name: this.getStrings().cmdOpenDarkCockpit,
			callback: () => void this.openDarkCockpitPanel(),
		});

		this.addCommand({
			id: "show-whats-new",
			name: this.getStrings().cmdWhatsNew,
			callback: () => this.openReleaseNotesModal(),
		});

		this.addSettingTab(new ChecklistCockpitSettingTab(this.app, this));

		this.app.workspace.onLayoutReady(() => {
			void this.maybeShowReleaseNotes();
		});
	}

	async loadSettings() {
		const data = (await this.loadData()) as Partial<ChecklistCockpitSettings> | null;
		this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	private async maybeShowReleaseNotes() {
		const ver = this.manifest.version;
		if (!this.settings.showReleaseNotes) return;
		if (this.settings.lastSeenVersion === ver) return;
		if (!getReleaseNoteForVersion(ver, this.getLang())) return;

		this.settings.lastSeenVersion = ver;
		await this.saveSettings();
		this.openReleaseNotesModal();
	}

	openReleaseNotesModal() {
		new ChecklistReleaseNotesModal(this.app, this).open();
	}

	async runFileAsChecklist(file: TFile) {
		this.activeChecklistFile = file;
		let leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE_RUNNER)[0];
		if (!leaf) {
			leaf = this.app.workspace.getLeaf("split");
			await leaf.setViewState({ type: VIEW_TYPE_RUNNER, active: true });
		}
		await this.app.workspace.revealLeaf(leaf);
		const view = leaf.view;
		if (view instanceof ChecklistRunnerView) {
			await view.loadFile(file);
		}
	}

	async runActiveNoteAsChecklist() {
		const file = this.app.workspace.getActiveFile();
		if (!file) {
			new Notice(this.getStrings().noActiveNote);
			return;
		}
		await this.runFileAsChecklist(file);
	}

	async openDarkCockpitPanel() {
		let leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE_DARK_COCKPIT)[0];
		if (!leaf) {
			const right = this.app.workspace.getRightLeaf(false);
			if (right) {
				leaf = right;
				await leaf.setViewState({ type: VIEW_TYPE_DARK_COCKPIT, active: true });
			}
		}
		if (leaf) {
			await this.app.workspace.revealLeaf(leaf);
			if (leaf.view instanceof DarkCockpitView) {
				await leaf.view.refresh();
			}
		}
	}

	async refreshDarkCockpitViews() {
		for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_DARK_COCKPIT)) {
			if (leaf.view instanceof DarkCockpitView) {
				await leaf.view.refresh();
			}
		}
	}

	async collectDarkCockpitAlerts(): Promise<DarkCockpitAlert[]> {
		const folder = this.settings.processFolder.trim().replace(/^\/+|\/+$/g, "");
		const docs: Array<{ filePath: string; fileName: string; parsed: ParsedChecklistDoc }> = [];
		const today = new Date();

		for (const file of this.app.vault.getMarkdownFiles()) {
			// Skip template, archive, and quarantine directories
			if (
				file.path.includes("/_Modeles/") ||
				file.path.includes("/_Archives/") ||
				file.path.startsWith("_Modeles/") ||
				file.path.startsWith("_Archives/") ||
				file.path.startsWith("99_Ancien_Vault/")
			) {
				continue;
			}
			if (folder && file.path !== folder && !file.path.startsWith(folder + "/")) {
				continue;
			}

			const fm = (this.app.metadataCache.getFileCache(file)?.frontmatter ?? {}) as Record<
				string,
				unknown
			>;
			const docType = normalizeDocType(fm.type, file.basename);
			if (docType === "OTHER") continue;

			const raw = await this.app.vault.cachedRead(file);
			const parsed = parseChecklistDocument(raw, fm, file.basename, today);
			docs.push({ filePath: file.path, fileName: file.basename, parsed });
		}

		const cycles: ReviewCycles = {
			chkDays: this.settings.chkReviewDays,
			sopDays: this.settings.sopReviewDays,
			depDays: this.settings.depReviewDays,
			refDays: this.settings.refReviewDays,
		};
		return evaluateDarkCockpitAlerts(docs, cycles, this.getStrings(), today);
	}

	async closeChecklistRun(
		file: TFile,
		parsed: ParsedChecklistDoc,
		statuses: Map<number, ItemStatus>
	) {
		const now = new Date();
		const todayYmd = formatDateYmd(now);

		// 1. Update review date in frontmatter if enabled
		if (this.settings.updateReviewDateOnClose) {
			await this.app.fileManager.processFrontMatter(
				file,
				(fm: Record<string, unknown>) => {
					if ("derniere_revue" in fm || !("last_reviewed" in fm)) {
						fm.derniere_revue = todayYmd;
					} else {
						fm.last_reviewed = todayYmd;
					}
				}
			);
		}

		// 2. Append execution log entry if log path is configured
		const logPath = this.settings.executionLogPath.trim();
		if (logPath) {
			const norm = normalizePath(logPath);
			const total = parsed.items.length;
			let normal = 0;
			let caution = 0;
			let warning = 0;
			for (let i = 0; i < total; i++) {
				const st = statuses.get(i) ?? "pending";
				if (st === "normal") normal++;
				else if (st === "caution") caution++;
				else if (st === "warning") warning++;
			}
			const resultTag =
				warning > 0 ? "WARNING" : caution > 0 ? "CAUTION" : "NORMAL";
			const entry = `- ${formatTimestampLocal(now)} | [[${file.basename}]] | ${resultTag} (${normal}/${total} OK, ${caution} CAUTION, ${warning} WARNING)\n`;

			const existing = this.app.vault.getAbstractFileByPath(norm);
			if (existing instanceof TFile) {
				await this.app.vault.process(existing, (data) => {
					const sep = data.endsWith("\n") || !data.length ? "" : "\n";
					return data + sep + entry;
				});
			} else {
				await this.app.vault.create(norm, `# Execution Log\n\n${entry}`);
			}
		}

		new Notice(this.getStrings().completeNotice(parsed.title));
		await this.refreshDarkCockpitViews();
	}

	openLinkedNote(linkTarget: string, fromPath: string) {
		const dest = this.app.metadataCache.getFirstLinkpathDest(linkTarget, fromPath);
		if (dest instanceof TFile) {
			void this.app.workspace.getLeaf("split").openFile(dest);
		} else {
			new Notice(`Linked note not found: ${linkTarget}`);
		}
	}
}

// ── Electronic Checklist Runner View ─────────────────────────────────────────
class ChecklistRunnerView extends ItemView {
	private plugin: ChecklistCockpitPlugin;
	private currentFile: TFile | null = null;
	private parsed: ParsedChecklistDoc | null = null;
	private statuses = new Map<number, ItemStatus>();
	private activeIndex = 0;
	private keyHandler: (e: KeyboardEvent) => void;

	constructor(leaf: WorkspaceLeaf, plugin: ChecklistCockpitPlugin) {
		super(leaf);
		this.plugin = plugin;
		this.keyHandler = (e: KeyboardEvent) => this.handleKeydown(e);
	}

	getViewType(): string {
		return VIEW_TYPE_RUNNER;
	}

	getDisplayText(): string {
		return this.parsed ? this.parsed.title : this.plugin.getStrings().runnerTitle;
	}

	getIcon(): string {
		return "check-square";
	}

	async onOpen() {
		this.containerEl.tabIndex = 0;
		this.containerEl.addEventListener("keydown", this.keyHandler);
		if (this.plugin.activeChecklistFile) {
			await this.loadFile(this.plugin.activeChecklistFile);
		} else {
			this.render();
		}
	}

	async onClose() {
		this.containerEl.removeEventListener("keydown", this.keyHandler);
	}

	async loadFile(file: TFile) {
		this.currentFile = file;
		const raw = await this.app.vault.read(file);
		const fm = (this.app.metadataCache.getFileCache(file)?.frontmatter ?? {}) as Record<
			string,
			unknown
		>;
		this.parsed = parseChecklistDocument(raw, fm, file.basename, new Date());
		this.statuses.clear();
		this.activeIndex = 0;
		this.render();
	}

	private setItemStatus(index: number, status: ItemStatus) {
		this.statuses.set(index, status);
		if (status === "warning" && this.parsed?.depLink && this.currentFile) {
			this.plugin.openLinkedNote(this.parsed.depLink, this.currentFile.path);
		}
		this.advanceCursor(index);
		this.render();
	}

	private advanceCursor(fromIdx: number) {
		if (!this.parsed) return;
		const total = this.parsed.items.length;
		for (let i = fromIdx + 1; i < total; i++) {
			if ((this.statuses.get(i) ?? "pending") === "pending") {
				this.activeIndex = i;
				return;
			}
		}
		for (let i = 0; i < total; i++) {
			if ((this.statuses.get(i) ?? "pending") === "pending") {
				this.activeIndex = i;
				return;
			}
		}
		this.activeIndex = Math.min(fromIdx + 1, Math.max(0, total - 1));
	}

	private handleKeydown(e: KeyboardEvent) {
		if (!this.parsed || this.parsed.items.length === 0) return;
		const tag = (e.target as HTMLElement | null)?.tagName;
		if (tag === "INPUT" || tag === "TEXTAREA") return;

		if (e.key === " " || e.key === "Enter") {
			e.preventDefault();
			const cur = this.statuses.get(this.activeIndex) ?? "pending";
			this.setItemStatus(this.activeIndex, cur === "normal" ? "pending" : "normal");
		} else if (e.key === "c" || e.key === "C") {
			e.preventDefault();
			this.setItemStatus(this.activeIndex, "caution");
		} else if (e.key === "w" || e.key === "W") {
			e.preventDefault();
			this.setItemStatus(this.activeIndex, "warning");
		} else if (e.key === "r" || e.key === "R") {
			e.preventDefault();
			this.statuses.clear();
			this.activeIndex = 0;
			this.render();
		} else if (e.key === "ArrowDown") {
			e.preventDefault();
			this.activeIndex = Math.min(this.activeIndex + 1, this.parsed.items.length - 1);
			this.render();
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			this.activeIndex = Math.max(this.activeIndex - 1, 0);
			this.render();
		}
	}

	private computeSummary() {
		const total = this.parsed?.items.length ?? 0;
		let normal = 0;
		let caution = 0;
		let warning = 0;
		for (let i = 0; i < total; i++) {
			const st = this.statuses.get(i) ?? "pending";
			if (st === "normal") normal++;
			else if (st === "caution") caution++;
			else if (st === "warning") warning++;
		}
		const done = normal + caution + warning;
		return { total, done, normal, caution, warning };
	}

	render() {
		const container = this.containerEl.children[1] as HTMLElement;
		container.empty();
		container.addClass("ecl-container");

		const s = this.plugin.getStrings();

		if (!this.parsed || !this.currentFile) {
			container.createDiv({ cls: "ecl-empty-state", text: s.noActiveNote });
			return;
		}

		const doc = this.parsed;
		const file = this.currentFile;
		const sum = this.computeSummary();

		// Header
		const header = container.createDiv({ cls: "ecl-header" });
		const titleRow = header.createDiv({ cls: "ecl-title-row" });
		titleRow.createSpan({ cls: `ecl-type-badge is-${doc.docType.toLowerCase()}`, text: doc.docType });
		titleRow.createSpan({ cls: "ecl-title", text: doc.title });

		const metaRow = header.createDiv({ cls: "ecl-meta-row" });
		metaRow.createSpan({
			cls: "ecl-meta-chip",
			text: doc.mode === "read-do" ? s.modeReadDo : s.modeDoVerify,
		});
		if (doc.version) {
			metaRow.createSpan({ cls: "ecl-meta-chip", text: `v${doc.version}` });
		}
		if (doc.lastReviewed) {
			metaRow.createSpan({ cls: "ecl-meta-chip", text: `REV ${doc.lastReviewed}` });
		}
		metaRow.createSpan({
			cls: "ecl-counter",
			text: `${sum.done} / ${sum.total}`,
		});

		const statusCls =
			sum.warning > 0
				? "ecl-status-pill is-warning"
				: sum.caution > 0
					? "ecl-status-pill is-caution"
					: sum.total > 0 && sum.normal === sum.total
						? "ecl-status-pill is-complete"
						: sum.done > 0
							? "ecl-status-pill is-active"
							: "ecl-status-pill";
		const statusText =
			sum.warning > 0 || sum.caution > 0
				? s.statusAbnormal
				: sum.total > 0 && sum.normal === sum.total
					? s.statusComplete
					: sum.done > 0
						? s.statusInProgress
						: s.statusReady;
		metaRow.createSpan({ cls: statusCls, text: statusText });

		// Progress bar
		const barTrack = container.createDiv({ cls: "ecl-progress-track" });
		const barFill = barTrack.createDiv({
			cls:
				sum.warning > 0
					? "ecl-progress-fill is-warning"
					: sum.caution > 0
						? "ecl-progress-fill is-caution"
						: sum.total > 0 && sum.normal === sum.total
							? "ecl-progress-fill is-complete"
							: "ecl-progress-fill",
		});
		const pct = sum.total > 0 ? Math.round((sum.done / sum.total) * 100) : 0;
		barFill.style.width = `${pct}%`;

		// EN COURS / IN PROGRESS strip
		if (doc.inProgressNotices.length > 0) {
			const box = container.createDiv({ cls: "ecl-section-box" });
			box.createDiv({ cls: "ecl-section-label", text: s.sectionInProgress });
			for (const n of doc.inProgressNotices) {
				const clsMap: Record<string, string> = {
					NOUVEAU: "is-green",
					TEST: "is-blue",
					A_REPRENDRE: "is-yellow",
					ALERTE: "is-red",
					INFO: "is-neutral",
				};
				box.createDiv({
					cls: `ecl-notice-line ${clsMap[n.tag] ?? "is-neutral"}`,
					text: n.raw,
				});
			}
		}

		// Quick Access links
		if (doc.quickLinks.length > 0) {
			const linksBox = container.createDiv({ cls: "ecl-quick-links" });
			for (const l of doc.quickLinks) {
				const a = linksBox.createEl("a", {
					cls: "ecl-quick-link",
					text: l.label,
					href: l.isExternal ? l.target : "#",
				});
				if (l.isExternal) {
					a.target = "_blank";
					a.rel = "noopener noreferrer";
				} else {
					a.addEventListener("click", (e) => {
						e.preventDefault();
						this.plugin.openLinkedNote(l.target, file.path);
					});
				}
			}
		}

		// Main Checklist items (Challenge ........ Response)
		if (doc.items.length === 0) {
			container.createDiv({ cls: "ecl-empty-state", text: s.noItemsFound });
		} else {
			const listWrap = container.createDiv({ cls: "ecl-items" });
			let lastSection = "";

			for (const item of doc.items) {
				if (item.section && item.section !== lastSection) {
					lastSection = item.section;
					listWrap.createDiv({ cls: "ecl-group-heading", text: item.section });
				}

				const st = this.statuses.get(item.index) ?? "pending";
				const isActive = item.index === this.activeIndex;
				const row = listWrap.createDiv({
					cls: `ecl-row is-${st}${isActive ? " is-active" : ""}`,
				});

				row.addEventListener("click", () => {
					this.activeIndex = item.index;
					this.setItemStatus(item.index, st === "normal" ? "pending" : "normal");
				});

				const stateTag =
					st === "normal"
						? "OK"
						: st === "caution"
							? "CAUT"
							: st === "warning"
								? "WARN"
								: "—";
				row.createSpan({ cls: `ecl-state-cell is-${st}`, text: stateTag });
				row.createSpan({ cls: "ecl-challenge", text: item.challenge });
				row.createSpan({ cls: "ecl-dots" });
				row.createSpan({ cls: "ecl-response", text: item.response });

				const rowBtns = row.createDiv({ cls: "ecl-row-actions" });
				const cautBtn = rowBtns.createEl("button", { cls: "ecl-mini-btn is-caution", text: "C" });
				cautBtn.title = s.btnCaution;
				cautBtn.addEventListener("click", (e) => {
					e.stopPropagation();
					this.setItemStatus(item.index, st === "caution" ? "pending" : "caution");
				});

				const warnBtn = rowBtns.createEl("button", { cls: "ecl-mini-btn is-warning", text: "W" });
				warnBtn.title = s.btnWarning;
				warnBtn.addEventListener("click", (e) => {
					e.stopPropagation();
					this.setItemStatus(item.index, st === "warning" ? "pending" : "warning");
				});
			}
		}

		// Footer action bar
		const footer = container.createDiv({ cls: "ecl-footer" });
		const leftBtns = footer.createDiv({ cls: "ecl-footer-group" });

		const resetBtn = leftBtns.createEl("button", { cls: "ecl-btn", text: s.btnReset });
		resetBtn.addEventListener("click", () => {
			this.statuses.clear();
			this.activeIndex = 0;
			this.render();
		});

		const closeBtn = leftBtns.createEl("button", {
			cls: "ecl-btn mod-cta",
			text: s.btnCompleteLog,
		});
		closeBtn.addEventListener("click", () => {
			void (async () => {
				await this.plugin.closeChecklistRun(file, doc, this.statuses);
				await this.loadFile(file);
			})();
		});

		const rightBtns = footer.createDiv({ cls: "ecl-footer-group" });
		if (doc.depLink) {
			const depBtn = rightBtns.createEl("button", {
				cls: "ecl-btn is-warning-outline",
				text: s.btnOpenDep,
			});
			depBtn.addEventListener("click", () => {
				if (doc.depLink) this.plugin.openLinkedNote(doc.depLink, file.path);
			});
		}
		if (doc.sopLink) {
			const sopBtn = rightBtns.createEl("button", { cls: "ecl-btn", text: s.btnOpenSop });
			sopBtn.addEventListener("click", () => {
				if (doc.sopLink) this.plugin.openLinkedNote(doc.sopLink, file.path);
			});
		}
		const srcBtn = rightBtns.createEl("button", { cls: "ecl-btn", text: s.btnOpenSource });
		srcBtn.addEventListener("click", () => {
			void this.app.workspace.getLeaf("split").openFile(file);
		});

		container.createDiv({ cls: "ecl-kbd-hint", text: s.kbdHint });
	}
}

// ── Dark Cockpit Review Panel View ───────────────────────────────────────────
class DarkCockpitView extends ItemView {
	private plugin: ChecklistCockpitPlugin;
	private alerts: DarkCockpitAlert[] = [];

	constructor(leaf: WorkspaceLeaf, plugin: ChecklistCockpitPlugin) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType(): string {
		return VIEW_TYPE_DARK_COCKPIT;
	}

	getDisplayText(): string {
		return this.plugin.getStrings().darkCockpitTitle;
	}

	getIcon(): string {
		return "shield-alert";
	}

	async onOpen() {
		await this.refresh();
	}

	async refresh() {
		this.alerts = await this.plugin.collectDarkCockpitAlerts();
		this.render();
	}

	render() {
		const container = this.containerEl.children[1] as HTMLElement;
		container.empty();
		container.addClass("dc-container");

		const s = this.plugin.getStrings();

		const header = container.createDiv({ cls: "dc-header" });
		header.createSpan({ cls: "dc-title", text: s.darkCockpitTitle.toUpperCase() });
		const refBtn = header.createEl("button", { cls: "ecl-btn", text: s.btnRefresh });
		refBtn.addEventListener("click", () => void this.refresh());

		if (this.alerts.length === 0) {
			const clear = container.createDiv({ cls: "dc-all-clear" });
			clear.createDiv({ cls: "dc-all-clear-title", text: s.darkAllClear });
			clear.createDiv({ cls: "dc-all-clear-sub", text: s.darkAllClearSub });
			return;
		}

		const warnings = this.alerts.filter((a) => a.severity === "WARNING");
		const cautions = this.alerts.filter((a) => a.severity === "CAUTION");

		if (warnings.length > 0) {
			this.renderGroup(container, s.darkWarningGroup, warnings, "is-warning");
		}
		if (cautions.length > 0) {
			this.renderGroup(container, s.darkCautionGroup, cautions, "is-caution");
		}
	}

	private renderGroup(
		root: HTMLElement,
		heading: string,
		items: DarkCockpitAlert[],
		cls: string
	) {
		const group = root.createDiv({ cls: "dc-group" });
		group.createDiv({ cls: `dc-group-title ${cls}`, text: `${heading} (${items.length})` });

		for (const alert of items) {
			const row = group.createDiv({ cls: `dc-alert-row ${cls}` });
			const top = row.createDiv({ cls: "dc-alert-top" });
			top.createSpan({ cls: "dc-alert-type", text: alert.docType });
			top.createSpan({ cls: "dc-alert-name", text: alert.fileName });
			row.createDiv({ cls: "dc-alert-detail", text: alert.detail });

			row.addEventListener("click", () => {
				const f = this.app.vault.getAbstractFileByPath(alert.filePath);
				if (f instanceof TFile) {
					void this.app.workspace.getLeaf(false).openFile(f);
				}
			});
		}
	}
}

// ── What's New Modal ─────────────────────────────────────────────────────────
class ChecklistReleaseNotesModal extends Modal {
	constructor(app: App, private plugin: ChecklistCockpitPlugin) {
		super(app);
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.addClass("ecl-whatsnew-modal");

		const s = this.plugin.getStrings();
		const lang = this.plugin.getLang();
		const ver = this.plugin.manifest.version;
		const note = getReleaseNoteForVersion(ver, lang);

		contentEl.createEl("h2", { text: s.modalWhatsNewTitle(ver) });

		const support = contentEl.createDiv({ cls: "ecl-whatsnew-support" });
		support.createEl("p", {
			cls: "ecl-whatsnew-support-text",
			text: lang === "fr"
				? "Ce plugin est gratuit et open source. S'il vous fait gagner du temps, vous pouvez soutenir son développement :"
				: "This plugin is free and open source. If it saves you time, you can support development:",
		});
		const actions = support.createDiv({ cls: "ecl-whatsnew-support-actions" });
		const kofi = actions.createEl("a", {
			text: s.modalSupportLink,
			cls: "ecl-whatsnew-kofi-btn",
			href: "https://ko-fi.com/devidcode",
		});
		kofi.target = "_blank";
		kofi.rel = "noopener noreferrer";

		const yt = actions.createEl("a", {
			text: "YouTube @DevidCode",
			cls: "ecl-whatsnew-secondary-link",
			href: "https://www.youtube.com/@DevidCode",
		});
		yt.target = "_blank";
		yt.rel = "noopener noreferrer";

		const gh = actions.createEl("a", {
			text: s.modalFeedbackLink,
			cls: "ecl-whatsnew-secondary-link",
			href: "https://github.com/DevidCode/obsidian-checklist-cockpit/issues",
		});
		gh.target = "_blank";
		gh.rel = "noopener noreferrer";

		if (note) {
			contentEl.createEl("h3", { text: s.modalBenefitsHeading });
			const benUl = contentEl.createEl("ul");
			for (const line of note.benefits) benUl.createEl("li", { text: line });

			contentEl.createEl("h3", { text: s.modalHowToHeading });
			const howOl = contentEl.createEl("ol");
			for (const line of note.howTo) howOl.createEl("li", { text: line });

			contentEl.createEl("h3", { text: s.modalSummaryHeading });
			const sumUl = contentEl.createEl("ul");
			for (const line of note.summary) sumUl.createEl("li", { text: line });
		}

		new Setting(contentEl).setName(s.modalShowAfterUpdates).addToggle((t) =>
			t.setValue(this.plugin.settings.showReleaseNotes).onChange(async (v) => {
				this.plugin.settings.showReleaseNotes = v;
				await this.plugin.saveSettings();
			})
		);

		const footer = contentEl.createDiv({ cls: "ecl-whatsnew-footer" });
		const closeBtn = footer.createEl("button", { text: s.modalCloseBtn, cls: "mod-cta" });
		closeBtn.addEventListener("click", () => this.close());
	}

	onClose() {
		this.contentEl.empty();
	}
}

// ── Settings Tab ─────────────────────────────────────────────────────────────
class ChecklistCockpitSettingTab extends PluginSettingTab {
	constructor(app: App, private plugin: ChecklistCockpitPlugin) {
		super(app, plugin);
	}

	getControlValue(key: string): unknown {
		return this.plugin.settings[key as keyof ChecklistCockpitSettings];
	}

	async setControlValue(key: string, value: unknown): Promise<void> {
		if (key === "processFolder" || key === "executionLogPath") {
			this.plugin.settings[key] = typeof value === "string" ? value.trim() : "";
		} else {
			(this.plugin.settings as unknown as Record<string, unknown>)[key] = value;
		}
		await this.plugin.saveSettings();
		if (key === "language") {
			await this.plugin.refreshDarkCockpitViews();
			if (requireApiVersion("1.13.0")) {
				this.update();
			}
		}
	}

	getSettingDefinitions(): SettingDefinitionItem[] {
		const s = this.plugin.getStrings();
		return [
			{
				name: s.setLanguageName,
				desc: s.setLanguageDesc,
				control: {
					type: "dropdown",
					key: "language",
					options: {
						auto: "Auto (Obsidian)",
						en: "English",
						fr: "Français",
					},
				},
			},
			{
				name: s.setProcessFolderName,
				desc: s.setProcessFolderDesc,
				control: {
					type: "text",
					key: "processFolder",
					placeholder: "00_Process",
				},
			},
			{
				name: s.setDepDaysName,
				desc: s.setDepDaysDesc,
				control: {
					type: "number",
					key: "depReviewDays",
					min: 0,
					defaultValue: DEFAULT_SETTINGS.depReviewDays,
				},
			},
			{
				name: s.setChkDaysName,
				desc: s.setChkDaysDesc,
				control: {
					type: "number",
					key: "chkReviewDays",
					min: 0,
					defaultValue: DEFAULT_SETTINGS.chkReviewDays,
				},
			},
			{
				name: s.setSopDaysName,
				desc: s.setSopDaysDesc,
				control: {
					type: "number",
					key: "sopReviewDays",
					min: 0,
					defaultValue: DEFAULT_SETTINGS.sopReviewDays,
				},
			},
			{
				name: s.setRefDaysName,
				desc: s.setRefDaysDesc,
				control: {
					type: "number",
					key: "refReviewDays",
					min: 0,
					defaultValue: DEFAULT_SETTINGS.refReviewDays,
				},
			},
			{
				name: s.setUpdateReviewName,
				desc: s.setUpdateReviewDesc,
				control: {
					type: "toggle",
					key: "updateReviewDateOnClose",
				},
			},
			{
				name: s.setLogPathName,
				desc: s.setLogPathDesc,
				control: {
					type: "text",
					key: "executionLogPath",
					placeholder: "00_Process/LOG - Executions.md",
				},
			},
			{
				name: s.setShowReleaseNotesName,
				desc: s.setShowReleaseNotesDesc,
				control: {
					type: "toggle",
					key: "showReleaseNotes",
				},
			},
		];
	}

	display(): void {
		this.renderLegacy();
	}

	private renderLegacy(): void {
		const { containerEl } = this;
		containerEl.empty();
		const s = this.plugin.getStrings();

		new Setting(containerEl)
			.setName(s.setLanguageName)
			.setDesc(s.setLanguageDesc)
			.addDropdown((d) =>
				d
					.addOption("auto", "Auto (Obsidian)")
					.addOption("en", "English")
					.addOption("fr", "Français")
					.setValue(this.plugin.settings.language)
					.onChange(async (v) => {
						this.plugin.settings.language = v as UiLanguage;
						await this.plugin.saveSettings();
						await this.plugin.refreshDarkCockpitViews();
						this.renderLegacy();
					})
			);

		new Setting(containerEl)
			.setName(s.setProcessFolderName)
			.setDesc(s.setProcessFolderDesc)
			.addText((t) =>
				t
					.setPlaceholder("00_Process")
					.setValue(this.plugin.settings.processFolder)
					.onChange(async (v) => {
						this.plugin.settings.processFolder = v.trim();
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(s.setDepDaysName)
			.setDesc(s.setDepDaysDesc)
			.addText((t) =>
				t.setValue(String(this.plugin.settings.depReviewDays)).onChange(async (v) => {
					const n = parseInt(v, 10);
					if (!Number.isNaN(n) && n >= 0) {
						this.plugin.settings.depReviewDays = n;
						await this.plugin.saveSettings();
					}
				})
			);

		new Setting(containerEl)
			.setName(s.setChkDaysName)
			.setDesc(s.setChkDaysDesc)
			.addText((t) =>
				t.setValue(String(this.plugin.settings.chkReviewDays)).onChange(async (v) => {
					const n = parseInt(v, 10);
					if (!Number.isNaN(n) && n >= 0) {
						this.plugin.settings.chkReviewDays = n;
						await this.plugin.saveSettings();
					}
				})
			);

		new Setting(containerEl)
			.setName(s.setSopDaysName)
			.setDesc(s.setSopDaysDesc)
			.addText((t) =>
				t.setValue(String(this.plugin.settings.sopReviewDays)).onChange(async (v) => {
					const n = parseInt(v, 10);
					if (!Number.isNaN(n) && n >= 0) {
						this.plugin.settings.sopReviewDays = n;
						await this.plugin.saveSettings();
					}
				})
			);

		new Setting(containerEl)
			.setName(s.setRefDaysName)
			.setDesc(s.setRefDaysDesc)
			.addText((t) =>
				t.setValue(String(this.plugin.settings.refReviewDays)).onChange(async (v) => {
					const n = parseInt(v, 10);
					if (!Number.isNaN(n) && n >= 0) {
						this.plugin.settings.refReviewDays = n;
						await this.plugin.saveSettings();
					}
				})
			);

		new Setting(containerEl)
			.setName(s.setUpdateReviewName)
			.setDesc(s.setUpdateReviewDesc)
			.addToggle((t) =>
				t.setValue(this.plugin.settings.updateReviewDateOnClose).onChange(async (v) => {
					this.plugin.settings.updateReviewDateOnClose = v;
					await this.plugin.saveSettings();
				})
			);

		new Setting(containerEl)
			.setName(s.setLogPathName)
			.setDesc(s.setLogPathDesc)
			.addText((t) =>
				t
					.setPlaceholder("00_Process/LOG - Executions.md")
					.setValue(this.plugin.settings.executionLogPath)
					.onChange(async (v) => {
						this.plugin.settings.executionLogPath = v.trim();
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(s.setShowReleaseNotesName)
			.setDesc(s.setShowReleaseNotesDesc)
			.addToggle((t) =>
				t.setValue(this.plugin.settings.showReleaseNotes).onChange(async (v) => {
					this.plugin.settings.showReleaseNotes = v;
					await this.plugin.saveSettings();
				})
			);
	}
}
