(() => {
  // src/shared/constants.js
  var SETTINGS_KEY = "xla:settings";
  var PROFILE_PREFIX = "xla:profile:";
  var EXPORT_FORMAT = "x-local-assistant";
  var EXPORT_VERSION = 3;
  var MAX_NOTE_LENGTH = 4e3;
  var MAX_NOTES = 50;
  var MAX_TAGS = 12;
  var MAX_COMMON_TAGS = 29;
  var MAX_NOTES_GROUP_STATE = 200;
  var MAX_TAG_LENGTH = 24;
  var COMMON_TAGS_VERSION = 1;
  var DEFAULT_COMMON_TAGS = Object.freeze([
    "\u91CF\u5316\u5957\u5229",
    "\u5927\u79D1\u5B66\u5BB6",
    "\u9ED1\u5BA2\u5927\u4F6C",
    "AI\u535A\u4E3B",
    "\u5927\u4F6C",
    "OG",
    "\u6B63\u6D3EKOL",
    "\u6D3D\u7C73KOL",
    "\u64B8\u6BDB"
  ]);
  var PANEL_MIN_WIDTH = 240;
  var PANEL_MAX_WIDTH = 440;
  var PANEL_DEFAULT_WIDTH = 380;
  var PANEL_MIN_HEIGHT = 260;
  var PANEL_MAX_HEIGHT = 1200;
  var PANEL_DEFAULT_HEIGHT = 0;
  var DEFAULT_SETTINGS = Object.freeze({
    autoOpen: true,
    panelWidth: PANEL_DEFAULT_WIDTH,
    panelHeight: PANEL_DEFAULT_HEIGHT,
    panelRight: null,
    panelTop: null,
    geometryShared: true,
    commonTags: [...DEFAULT_COMMON_TAGS],
    commonTagsVersion: COMMON_TAGS_VERSION,
    notesExpandedTags: [],
    notesTagOrder: []
  });

  // src/shared/x.js
  function isValidHandle(handle) {
    return /^[a-z0-9_]{1,15}$/.test(String(handle || "").toLowerCase());
  }
  function normalizeHandle(handle) {
    return String(handle ?? "").trim().replace(/^@+/, "").toLowerCase();
  }
  function displayHandle(handle) {
    return String(handle ?? "").trim().replace(/^@+/, "");
  }
  function isProfileImageUrl(value) {
    if (!value) return false;
    try {
      const url = new URL(value, "https://x.com");
      return url.protocol === "https:" && /(^|\.)twimg\.com$/i.test(url.hostname) && url.pathname.includes("/profile_images/");
    } catch {
      return false;
    }
  }
  function normalizeProfileImageUrl(value) {
    if (!isProfileImageUrl(value)) return "";
    return new URL(value, "https://x.com").href;
  }

  // src/shared/util.js
  function debounce(fn, wait = 300) {
    let timer = null;
    function debounced(...args) {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        fn.apply(this, args);
      }, wait);
    }
    debounced.cancel = () => {
      if (timer) clearTimeout(timer);
      timer = null;
    };
    debounced.flush = (...args) => {
      debounced.cancel();
      fn.apply(null, args);
    };
    return debounced;
  }
  function isoDateTime(timestamp) {
    const date = new Date(timestamp || 0);
    return Number.isFinite(date.getTime()) ? date.toISOString() : "";
  }
  function formatDateTime(timestamp, options) {
    const value = Number(timestamp);
    if (!Number.isFinite(value) || value <= 0) return "";
    try {
      return new Intl.DateTimeFormat("zh-CN", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        ...options
      }).format(new Date(value));
    } catch {
      return new Date(value).toLocaleString();
    }
  }
  function isPlainObject(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
  }
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  // src/shared/records.js
  function parseTimestamp(value, fallback = Date.now()) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim()) {
      const parsed = Date.parse(value);
      if (Number.isFinite(parsed)) return parsed;
    }
    return fallback;
  }
  function normalizeTag(tag) {
    return String(tag ?? "").replace(/[\u0000-\u001F\u007F]/g, " ").trim().replace(/^#+/, "").replace(/\s+/g, " ").slice(0, MAX_TAG_LENGTH);
  }
  function sanitizeTags(input, maxTags = MAX_TAGS) {
    let raw;
    if (Array.isArray(input)) {
      raw = input;
    } else if (typeof input === "string") {
      raw = input.split(/[,，]/);
    } else {
      raw = [];
    }
    const seen = /* @__PURE__ */ new Set();
    const tags = [];
    for (const item of raw) {
      const tag = normalizeTag(item);
      if (!tag) continue;
      const key = tag.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      tags.push(tag);
      if (tags.length >= maxTags) break;
    }
    return tags;
  }
  function mergeTagsWithInput(existingTags, rawInput, maxTags = MAX_TAGS) {
    const tags = sanitizeTags(existingTags, maxTags);
    const pieces = String(rawInput ?? "").split(/[,，]/);
    let added = 0;
    let duplicate = false;
    let maxReached = false;
    let tooLong = false;
    for (const piece of pieces) {
      const untrimmed = piece.trim().replace(/^#+/, "");
      if (!untrimmed) continue;
      if (untrimmed.length > MAX_TAG_LENGTH) {
        tooLong = true;
        continue;
      }
      const tag = normalizeTag(piece);
      if (!tag) continue;
      const lower = tag.toLowerCase();
      if (tags.some((item) => item.toLowerCase() === lower)) {
        duplicate = true;
        continue;
      }
      if (tags.length >= maxTags) {
        maxReached = true;
        break;
      }
      tags.push(tag);
      added += 1;
    }
    return { tags, added, duplicate, maxReached, tooLong };
  }
  function sanitizeRating(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return 0;
    const rounded = Math.round(number);
    if (rounded < 1) return 0;
    if (rounded > 5) return 5;
    return rounded;
  }
  function normalizeNoteText(value) {
    return String(value ?? "").replace(/\r\n?/g, "\n").slice(0, MAX_NOTE_LENGTH);
  }
  function sanitizeNotes(input, fallbackTime = Date.now()) {
    if (!Array.isArray(input)) return [];
    const seen = /* @__PURE__ */ new Set();
    const notes = [];
    for (const [index, item] of input.entries()) {
      if (!isPlainObject(item)) continue;
      const text = normalizeNoteText(item.text);
      if (!text.trim()) continue;
      const createdAt = parseTimestamp(item.createdAt, fallbackTime);
      const updatedAt = parseTimestamp(item.updatedAt, createdAt);
      let id = String(item.id ?? "").trim().slice(0, 128);
      if (!id) id = `note-${createdAt}-${index}`;
      let uniqueId = id;
      let suffix = 1;
      while (seen.has(uniqueId)) {
        uniqueId = `${id}-${suffix}`;
        suffix += 1;
      }
      seen.add(uniqueId);
      notes.push({
        id: uniqueId,
        text,
        createdAt,
        updatedAt
      });
      if (notes.length >= MAX_NOTES) break;
    }
    return notes;
  }
  function legacyNote(input) {
    const text = normalizeNoteText(input.note);
    if (!text.trim()) return [];
    const createdAt = parseTimestamp(
      input.updatedAt,
      parseTimestamp(input.createdAt, 0)
    );
    return [
      {
        id: `legacy-${createdAt}`,
        text,
        createdAt,
        updatedAt: createdAt
      }
    ];
  }
  function sanitizeProfileRecord(input, fallbackHandle = "") {
    if (!isPlainObject(input)) return null;
    const rawHandle = input.handle || fallbackHandle;
    const key = normalizeHandle(rawHandle);
    if (!isValidHandle(key)) return null;
    let handleDisplay = displayHandle(input.handleDisplay || rawHandle);
    if (!isValidHandle(handleDisplay)) handleDisplay = key;
    const now = Date.now();
    const updatedAt = parseTimestamp(input.updatedAt, now);
    const notes = sanitizeNotes(input.notes, updatedAt);
    if (!notes.length) notes.push(...legacyNote(input));
    return {
      handle: key,
      handleDisplay,
      displayName: String(input.displayName ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 100),
      avatarUrl: normalizeProfileImageUrl(input.avatarUrl),
      notes: notes.slice(0, MAX_NOTES),
      tags: sanitizeTags(input.tags),
      rating: sanitizeRating(input.rating),
      credibility: sanitizeRating(input.credibility),
      createdAt: parseTimestamp(input.createdAt, now),
      updatedAt
    };
  }
  function sanitizeSettings(input) {
    const raw = isPlainObject(input) ? input : {};
    const hasOwn = (key) => Object.prototype.hasOwnProperty.call(raw, key);
    const parsePosition = (value) => {
      if (value === null || value === void 0 || value === "") return null;
      const number = Number(value);
      if (!Number.isFinite(number) || number < 0) return null;
      return Math.round(number);
    };
    const shared = raw.geometryShared === true;
    let width = NaN;
    let height = NaN;
    let right = null;
    let top = null;
    if (shared) {
      width = Number(raw.panelWidth);
      height = Number(raw.panelHeight);
      right = parsePosition(raw.panelRight);
      top = parsePosition(raw.panelTop);
    } else {
      if (hasOwn("notesWidth")) {
        width = Number(raw.notesWidth);
      } else if (hasOwn("panelWidth")) {
        width = Number(raw.panelWidth);
      }
      if (hasOwn("notesHeight")) {
        height = Number(raw.notesHeight);
      } else if (hasOwn("panelHeight")) {
        height = Number(raw.panelHeight);
      }
      right = hasOwn("notesRight") ? parsePosition(raw.notesRight) : parsePosition(raw.panelRight);
      top = hasOwn("notesTop") ? parsePosition(raw.notesTop) : parsePosition(raw.panelTop);
    }
    const panelWidth = clamp(
      Number.isFinite(width) ? Math.round(width) : PANEL_DEFAULT_WIDTH,
      PANEL_MIN_WIDTH,
      PANEL_MAX_WIDTH
    );
    const panelHeight = Number.isFinite(height) && height > 0 ? clamp(
      Math.round(height),
      PANEL_MIN_HEIGHT,
      PANEL_MAX_HEIGHT
    ) : PANEL_DEFAULT_HEIGHT;
    const sanitizeGroupState = (input2) => sanitizeTags(input2, MAX_NOTES_GROUP_STATE).map(
      (tag) => tag.toLowerCase()
    );
    let commonTags2 = sanitizeTags(raw.commonTags, MAX_COMMON_TAGS);
    const commonTagsVersion = Number(raw.commonTagsVersion) || 0;
    if (commonTagsVersion < COMMON_TAGS_VERSION) {
      const defaultKeys = new Set(
        DEFAULT_COMMON_TAGS.map((tag) => tag.toLowerCase())
      );
      const existingByKey = new Map(
        commonTags2.map((tag) => [tag.toLowerCase(), tag])
      );
      const orderedDefaults = DEFAULT_COMMON_TAGS.map(
        (tag) => existingByKey.get(tag.toLowerCase()) || tag
      );
      const customTags = commonTags2.filter(
        (tag) => !defaultKeys.has(tag.toLowerCase())
      );
      if (orderedDefaults.length + customTags.length <= MAX_COMMON_TAGS) {
        commonTags2 = [...orderedDefaults, ...customTags];
      } else {
        const seen = new Set(commonTags2.map((tag) => tag.toLowerCase()));
        for (const tag of DEFAULT_COMMON_TAGS) {
          if (commonTags2.length >= MAX_COMMON_TAGS) break;
          const key = tag.toLowerCase();
          if (seen.has(key)) continue;
          commonTags2.push(tag);
          seen.add(key);
        }
      }
    }
    return {
      autoOpen: typeof raw.autoOpen === "boolean" ? raw.autoOpen : DEFAULT_SETTINGS.autoOpen,
      panelWidth,
      panelHeight,
      panelRight: right,
      panelTop: top,
      geometryShared: true,
      commonTags: commonTags2,
      commonTagsVersion: COMMON_TAGS_VERSION,
      notesExpandedTags: sanitizeGroupState(raw.notesExpandedTags),
      notesTagOrder: sanitizeGroupState(raw.notesTagOrder)
    };
  }
  function buildExportPayload(records2) {
    return {
      format: EXPORT_FORMAT,
      version: EXPORT_VERSION,
      exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
      profiles: records2
    };
  }
  function parseImportPayload(payload) {
    let source;
    if (Array.isArray(payload)) {
      source = payload;
    } else if (isPlainObject(payload)) {
      source = payload.profiles;
    } else {
      return [];
    }
    let entries;
    if (Array.isArray(source)) {
      entries = source.map((record) => [record?.handle, record]);
    } else if (isPlainObject(source)) {
      entries = Object.entries(source).map(([key, record]) => {
        const fallback = key.replace(/^xla:profile:/, "");
        return [fallback, record];
      });
    } else {
      return [];
    }
    const byHandle = /* @__PURE__ */ new Map();
    for (const [fallback, record] of entries) {
      const sanitized = sanitizeProfileRecord(record, fallback);
      if (!sanitized) continue;
      const previous = byHandle.get(sanitized.handle);
      if (!previous || sanitized.updatedAt > previous.updatedAt) {
        byHandle.set(sanitized.handle, sanitized);
      }
    }
    return Array.from(byHandle.values());
  }
  function planImport(existingRecords, incomingRecords) {
    const existing = new Map(
      (existingRecords || []).map((record) => [record.handle, record])
    );
    const toWrite = [];
    let added = 0;
    let updated = 0;
    let skipped = 0;
    for (const incoming of incomingRecords) {
      const current = existing.get(incoming.handle);
      if (!current) {
        toWrite.push(incoming);
        added += 1;
        continue;
      }
      if (incoming.updatedAt > current.updatedAt) {
        toWrite.push(incoming);
        updated += 1;
      } else {
        skipped += 1;
      }
    }
    return { toWrite, added, updated, skipped };
  }

  // src/shared/storage.js
  function profileStorageKey(handle) {
    return `${PROFILE_PREFIX}${normalizeHandle(handle)}`;
  }
  async function getSettings() {
    const raw = await chrome.storage.local.get(SETTINGS_KEY);
    return sanitizeSettings(raw[SETTINGS_KEY]);
  }
  async function saveSettings(patch) {
    const current = await getSettings();
    const next = sanitizeSettings({ ...current, ...patch });
    await chrome.storage.local.set({ [SETTINGS_KEY]: next });
    return next;
  }
  async function deleteProfileRecord(handle) {
    await chrome.storage.local.remove(profileStorageKey(handle));
  }
  async function listProfileRecords() {
    const everything = await chrome.storage.local.get(null);
    const records2 = [];
    for (const [key, value] of Object.entries(everything)) {
      if (!key.startsWith(PROFILE_PREFIX)) continue;
      const record = sanitizeProfileRecord(
        value,
        key.slice(PROFILE_PREFIX.length)
      );
      if (record) records2.push(record);
    }
    records2.sort((a, b) => b.updatedAt - a.updatedAt);
    return records2;
  }
  async function exportProfiles() {
    return buildExportPayload(await listProfileRecords());
  }
  async function importProfiles(payload) {
    const incoming = parseImportPayload(payload);
    const existing = await listProfileRecords();
    const plan = planImport(existing, incoming);
    if (plan.toWrite.length) {
      const toSet = {};
      for (const record of plan.toWrite) {
        toSet[profileStorageKey(record.handle)] = record;
      }
      await chrome.storage.local.set(toSet);
    }
    return {
      total: incoming.length,
      added: plan.added,
      updated: plan.updated,
      skipped: plan.skipped
    };
  }
  async function clearProfileRecords() {
    const everything = await chrome.storage.local.get(null);
    const keys = Object.keys(everything).filter(
      (key) => key.startsWith(PROFILE_PREFIX)
    );
    if (keys.length) await chrome.storage.local.remove(keys);
    return keys.length;
  }

  // src/shared/common-tags.js
  function mergeCommonTags(commonTags2, rawInput) {
    return mergeTagsWithInput(commonTags2, rawInput, MAX_COMMON_TAGS);
  }
  function commonTagLimitMessage(result) {
    if (result.maxReached) return `\u6700\u591A\u6DFB\u52A0 ${MAX_COMMON_TAGS} \u4E2A\u5E38\u7528\u6807\u7B7E`;
    if (result.tooLong) return `\u6807\u7B7E\u6700\u957F ${MAX_TAG_LENGTH} \u4E2A\u5B57\u7B26`;
    return "";
  }
  function commonTagMessage(result) {
    return commonTagLimitMessage(result) || (result.duplicate ? "\u5E38\u7528\u6807\u7B7E\u5DF2\u5B58\u5728" : "");
  }

  // src/options/index.js
  var refs = {
    version: document.getElementById("version"),
    panelWidth: document.getElementById("panel-width"),
    panelHeight: document.getElementById("panel-height"),
    autoOpen: document.getElementById("auto-open"),
    saveSettings: document.getElementById("save-settings"),
    saveStatus: document.getElementById("save-status"),
    commonTagsCount: document.getElementById("common-tags-count"),
    commonTagsList: document.getElementById("common-tags-list"),
    commonTagInput: document.getElementById("common-tag-input"),
    addCommonTag: document.getElementById("add-common-tag"),
    commonTagsStatus: document.getElementById("common-tags-status"),
    notesCount: document.getElementById("notes-count"),
    refreshNotes: document.getElementById("refresh-notes"),
    notesSearch: document.getElementById("notes-search"),
    notesList: document.getElementById("notes-list"),
    dataSize: document.getElementById("data-size"),
    exportData: document.getElementById("export-data"),
    importFile: document.getElementById("import-file"),
    clearData: document.getElementById("clear-data"),
    dataStatus: document.getElementById("data-status")
  };
  var records = [];
  var notesQuery = "";
  var settingsDirty = false;
  var initializing = true;
  var commonTags = [];
  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== void 0) element.textContent = text;
    return element;
  }
  function setStatus(element, text, kind = "") {
    element.textContent = text || "";
    element.className = `status-text${kind ? ` is-${kind}` : ""}`;
  }
  function setSettingsDirty() {
    if (initializing) return;
    settingsDirty = true;
    setStatus(refs.saveStatus, "\u6709\u672A\u4FDD\u5B58\u66F4\u6539");
  }
  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  function renderCommonTags() {
    refs.commonTagsList.textContent = "";
    refs.commonTagsCount.textContent = `${commonTags.length} / ${MAX_COMMON_TAGS}`;
    if (!commonTags.length) {
      refs.commonTagsList.appendChild(
        el("span", "common-tag-empty", "\u8FD8\u6CA1\u6709\u5E38\u7528\u6807\u7B7E")
      );
      return;
    }
    commonTags.forEach((tag) => {
      const chip = el("span", "common-tag-chip");
      chip.appendChild(el("span", "", tag));
      const remove = el("button", "", "\xD7");
      remove.type = "button";
      remove.setAttribute("aria-label", `\u79FB\u9664\u5E38\u7528\u6807\u7B7E ${tag}`);
      remove.title = "\u79FB\u9664\u5E38\u7528\u6807\u7B7E";
      remove.addEventListener("click", () => {
        void removeCommonTag(tag);
      });
      chip.appendChild(remove);
      refs.commonTagsList.appendChild(chip);
    });
  }
  async function refreshCommonTags() {
    const settings = await getSettings();
    commonTags = settings.commonTags;
    renderCommonTags();
  }
  async function saveCommonTags(next) {
    const saved = await saveSettings({ commonTags: next });
    commonTags = saved.commonTags;
    renderCommonTags();
    return saved;
  }
  async function addCommonFromInput() {
    const raw = refs.commonTagInput.value;
    if (!raw.trim()) return;
    const result = mergeCommonTags(commonTags, raw);
    try {
      if (result.added > 0) {
        if (!result.maxReached) refs.commonTagInput.value = "";
        await saveCommonTags(result.tags);
        const limitMessage = commonTagLimitMessage(result);
        setStatus(
          refs.commonTagsStatus,
          limitMessage || "\u5DF2\u6DFB\u52A0",
          limitMessage ? "error" : "success"
        );
        return;
      }
      const message = commonTagMessage(result);
      if (message) {
        setStatus(refs.commonTagsStatus, message, "error");
      } else {
        setStatus(refs.commonTagsStatus, "");
      }
      if (result.duplicate || !message) refs.commonTagInput.value = "";
    } catch (error) {
      setStatus(
        refs.commonTagsStatus,
        `\u4FDD\u5B58\u5931\u8D25\uFF1A${error?.message || error}`,
        "error"
      );
    }
  }
  async function removeCommonTag(tag) {
    const next = commonTags.filter((item) => item !== tag);
    try {
      await saveCommonTags(next);
      setStatus(refs.commonTagsStatus, "\u5DF2\u79FB\u9664", "success");
    } catch (error) {
      setStatus(
        refs.commonTagsStatus,
        `\u4FDD\u5B58\u5931\u8D25\uFF1A${error?.message || error}`,
        "error"
      );
    }
  }
  async function refreshNotes() {
    records = await listProfileRecords();
    renderNotes();
  }
  function renderNotes() {
    refs.notesList.textContent = "";
    const query = notesQuery.trim().toLowerCase();
    const filtered = records.filter((record) => {
      if (!query) return true;
      const haystack = [
        record.handle,
        record.handleDisplay,
        record.displayName,
        ...(record.notes || []).map((note) => note.text),
        ...record.tags || []
      ].join(" ").toLowerCase();
      return haystack.includes(query);
    });
    const notesTotal = records.reduce(
      (total, record) => total + (record.notes?.length || 0),
      0
    );
    refs.notesCount.textContent = query ? `${filtered.length} / ${records.length} \u4E2A\u8D26\u53F7` : `${records.length} \u4E2A\u8D26\u53F7 \xB7 ${notesTotal} \u6761\u5907\u6CE8`;
    if (!records.length) {
      const empty = el("div", "empty-state");
      empty.appendChild(el("strong", "", "\u8FD8\u6CA1\u6709\u672C\u5730\u8BB0\u5F55"));
      empty.appendChild(
        el(
          "span",
          "",
          "\u6253\u5F00\u4EFB\u610F X \u9875\u9762\uFF0C\u70B9\u51FB\u7528\u6237\u540D\u540E\u7684 + \u6807\u7B7E\uFF1B\u591A\u6761\u5907\u6CE8\u3001\u8BC4\u5206\u548C\u53EF\u4FE1\u5EA6\u5728\u4E2A\u4EBA\u4E3B\u9875\u53F3\u4FA7\u9762\u677F\u91CC\u6DFB\u52A0\u3002"
        )
      );
      refs.notesList.appendChild(empty);
      return;
    }
    if (!filtered.length) {
      const empty = el("div", "empty-state");
      empty.appendChild(el("strong", "", "\u6CA1\u6709\u5339\u914D\u7684\u8BB0\u5F55"));
      empty.appendChild(el("span", "", "\u6362\u4E00\u4E2A\u5173\u952E\u8BCD\u8BD5\u8BD5\u3002"));
      refs.notesList.appendChild(empty);
      return;
    }
    for (const record of filtered) {
      refs.notesList.appendChild(renderNoteCard(record));
    }
  }
  function renderNoteCard(record) {
    const handleDisplay = record.handleDisplay || record.handle;
    const storedName = String(record.displayName || "").trim();
    const usableName = storedName && normalizeHandle(storedName) !== normalizeHandle(handleDisplay);
    const card = el("article", "note-card");
    const head = el("div", "note-card-head");
    const identity = el("div");
    identity.appendChild(
      el("h3", "note-name", usableName ? storedName : `@${handleDisplay}`)
    );
    if (usableName) {
      identity.appendChild(el("div", "note-handle", `@${handleDisplay}`));
    }
    head.appendChild(identity);
    const scores = el("div", "note-scores");
    if (record.rating > 0) {
      const stars = el(
        "span",
        "rating-stars",
        `\u6211\u7684\u8BC4\u5206 ${"\u2605".repeat(record.rating)}${"\u2606".repeat(5 - record.rating)}`
      );
      stars.setAttribute("aria-label", `\u6211\u7684\u8BC4\u5206 ${record.rating} \u661F`);
      scores.appendChild(stars);
    }
    if (record.credibility > 0) {
      const stars = el(
        "span",
        "credibility-stars",
        `\u53EF\u4FE1\u5EA6 ${"\u2605".repeat(record.credibility)}${"\u2606".repeat(5 - record.credibility)}`
      );
      stars.setAttribute("aria-label", `\u53EF\u4FE1\u5EA6 ${record.credibility} \u661F`);
      scores.appendChild(stars);
    }
    if (scores.childNodes.length) head.appendChild(scores);
    card.appendChild(head);
    if (record.tags?.length) {
      const tags = el("div", "note-tags");
      for (const tag of record.tags) {
        tags.appendChild(el("span", "tag", tag));
      }
      card.appendChild(tags);
    }
    const notes = Array.isArray(record.notes) ? [...record.notes] : [];
    if (notes.length) {
      notes.sort(
        (a, b) => (b.createdAt || 0) - (a.createdAt || 0) || (b.updatedAt || 0) - (a.updatedAt || 0)
      );
      const entries = el("div", "note-entries");
      for (const note of notes) {
        const entry = el("div", "note-entry");
        const text = el("p", "note-entry-text", note.text);
        const time = el("time", "note-entry-time");
        time.dateTime = isoDateTime(note.createdAt);
        const edited = note.updatedAt && note.createdAt && Math.abs(note.updatedAt - note.createdAt) > 1e3;
        time.textContent = `${formatDateTime(note.createdAt, {
          year: "numeric"
        }) || "\u672A\u77E5\u65F6\u95F4"}${edited ? ` \xB7 \u4FEE\u6539\u4E8E ${formatDateTime(note.updatedAt, { year: "numeric" })}` : ""}`;
        entry.appendChild(text);
        entry.appendChild(time);
        entries.appendChild(entry);
      }
      card.appendChild(entries);
    } else {
      card.appendChild(
        el("p", "note-text is-empty", "\uFF08\u6CA1\u6709\u6587\u5B57\u5907\u6CE8\uFF09")
      );
    }
    const footer = el("div", "note-footer");
    const meta = el("div", "note-meta");
    meta.appendChild(
      el("span", "", `\u66F4\u65B0\u4E8E ${formatDateTime(record.updatedAt)}`)
    );
    footer.appendChild(meta);
    const actions = el("div", "note-actions");
    const open = el("a", "link-btn", "\u6253\u5F00 X");
    open.href = `https://x.com/${encodeURIComponent(record.handle)}`;
    open.target = "_blank";
    open.rel = "noopener noreferrer";
    actions.appendChild(open);
    const remove = el("button", "btn btn-ghost btn-small danger-text", "\u5220\u9664");
    remove.type = "button";
    remove.addEventListener("click", async () => {
      if (!window.confirm(
        `\u5220\u9664 @${handleDisplay} \u7684\u672C\u5730\u8BB0\u5F55\uFF1F
\u8FD9\u4F1A\u540C\u65F6\u5220\u9664\u6807\u7B7E\u3001\u591A\u6761\u5907\u6CE8\u3001\u8BC4\u5206\u548C\u53EF\u4FE1\u5EA6\u3002`
      )) {
        return;
      }
      try {
        await deleteProfileRecord(record.handle);
        await refreshNotes();
        await updateDataSize();
      } catch (error) {
        window.alert(`\u5220\u9664\u5931\u8D25\uFF1A${error?.message || error}`);
      }
    });
    actions.appendChild(remove);
    footer.appendChild(actions);
    card.appendChild(footer);
    return card;
  }
  async function updateDataSize() {
    try {
      const payload = await exportProfiles();
      const count = payload.profiles?.length || 0;
      if (!count) {
        refs.dataSize.textContent = "\u6CA1\u6709\u8BB0\u5F55";
        return;
      }
      const bytes = new Blob([JSON.stringify(payload)]).size;
      refs.dataSize.textContent = `${count} \u6761 \xB7 \u7EA6 ${formatBytes(bytes)}`;
    } catch {
      refs.dataSize.textContent = "";
    }
  }
  async function saveAllSettings() {
    try {
      const width = Number(refs.panelWidth.value);
      if (!Number.isFinite(width) || width < PANEL_MIN_WIDTH || width > PANEL_MAX_WIDTH) {
        setStatus(
          refs.saveStatus,
          `\u5BBD\u5EA6\u9700\u8981\u5728 ${PANEL_MIN_WIDTH}\u2013${PANEL_MAX_WIDTH} \u4E4B\u95F4`,
          "error"
        );
        return;
      }
      const heightRaw = refs.panelHeight.value.trim();
      let panelHeight = 0;
      if (heightRaw !== "") {
        const height = Number(heightRaw);
        if (!Number.isFinite(height) || height < 0) {
          setStatus(
            refs.saveStatus,
            `\u9AD8\u5EA6\u9700\u4E3A 0\uFF0C\u6216 ${PANEL_MIN_HEIGHT}\u2013${PANEL_MAX_HEIGHT} \u4E4B\u95F4\u7684\u6570\u5B57`,
            "error"
          );
          return;
        }
        if (height > 0 && (height < PANEL_MIN_HEIGHT || height > PANEL_MAX_HEIGHT)) {
          setStatus(
            refs.saveStatus,
            `\u9AD8\u5EA6\u9700\u8981\u5728 ${PANEL_MIN_HEIGHT}\u2013${PANEL_MAX_HEIGHT} \u4E4B\u95F4\uFF0C\u6216\u7559\u7A7A\u6309\u5F53\u524D\u9AD8\u5EA6\u9501\u5B9A`,
            "error"
          );
          return;
        }
        panelHeight = height;
      }
      const saved = await saveSettings({
        autoOpen: refs.autoOpen.checked,
        panelWidth: width,
        panelHeight
      });
      refs.panelWidth.value = saved.panelWidth;
      refs.panelHeight.value = saved.panelHeight ? String(saved.panelHeight) : "";
      settingsDirty = false;
      setStatus(refs.saveStatus, "\u5DF2\u4FDD\u5B58", "success");
    } catch (error) {
      setStatus(refs.saveStatus, `\u4FDD\u5B58\u5931\u8D25\uFF1A${error?.message || error}`, "error");
    }
  }
  async function exportAllData() {
    try {
      const payload = await exportProfiles();
      if (!payload.profiles?.length) {
        setStatus(refs.dataStatus, "\u8FD8\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u8BB0\u5F55\u3002", "error");
        return;
      }
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      const date = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10).replace(/-/g, "");
      anchor.href = url;
      anchor.download = `x-local-assistant-${date}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
      setStatus(
        refs.dataStatus,
        `\u5DF2\u5BFC\u51FA ${payload.profiles.length} \u6761\u8BB0\u5F55\u3002`,
        "success"
      );
    } catch (error) {
      setStatus(refs.dataStatus, `\u5BFC\u51FA\u5931\u8D25\uFF1A${error?.message || error}`, "error");
    }
  }
  async function importAllData() {
    const file = refs.importFile.files?.[0];
    if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024) {
        throw new Error("\u6587\u4EF6\u8D85\u8FC7 5MB\uFF0C\u65E0\u6CD5\u5BFC\u5165\u3002");
      }
      const text = await file.text();
      let payload;
      try {
        payload = JSON.parse(text);
      } catch {
        throw new Error("\u4E0D\u662F\u6709\u6548\u7684 JSON \u6587\u4EF6\u3002");
      }
      const hasProfiles = Array.isArray(payload) || payload && (Array.isArray(payload.profiles) || payload.profiles && typeof payload.profiles === "object");
      if (!hasProfiles) {
        throw new Error("\u6587\u4EF6\u7ED3\u6784\u4E0D\u7B26\u5408\u5BFC\u51FA\u683C\u5F0F\u3002");
      }
      if (!window.confirm(
        "\u5C06\u5408\u5E76\u5BFC\u5165\u6807\u7B7E\u3001\u591A\u6761\u5907\u6CE8\u3001\u6211\u7684\u8BC4\u5206\u548C\u53EF\u4FE1\u5EA6\u3002\u76F8\u540C\u8D26\u53F7\u4F1A\u4FDD\u7559\u66F4\u65B0\u65F6\u95F4\u8F83\u65B0\u7684\u8BB0\u5F55\u3002\u7EE7\u7EED\uFF1F"
      )) {
        return;
      }
      const result = await importProfiles(payload);
      if (!result.total) {
        throw new Error("\u6587\u4EF6\u91CC\u6CA1\u6709\u627E\u5230\u6709\u6548\u7684\u8D26\u53F7\u8BB0\u5F55\u3002");
      }
      setStatus(
        refs.dataStatus,
        `\u5BFC\u5165\u5B8C\u6210\uFF1A\u65B0\u589E ${result.added} \u6761\uFF0C\u66F4\u65B0 ${result.updated} \u6761\uFF0C\u8DF3\u8FC7 ${result.skipped} \u6761\u3002`,
        "success"
      );
      await refreshNotes();
      await updateDataSize();
    } catch (error) {
      setStatus(refs.dataStatus, `\u5BFC\u5165\u5931\u8D25\uFF1A${error?.message || error}`, "error");
    } finally {
      refs.importFile.value = "";
    }
  }
  async function clearAllData() {
    try {
      const current = await listProfileRecords();
      if (!current.length) {
        setStatus(refs.dataStatus, "\u6CA1\u6709\u53EF\u6E05\u9664\u7684\u8BB0\u5F55\u3002", "error");
        return;
      }
      if (!window.confirm(
        `\u786E\u5B9A\u6E05\u9664\u6240\u6709 ${current.length} \u6761\u672C\u5730\u8D26\u53F7\u8BB0\u5F55\uFF1F
\u6807\u7B7E\u3001\u591A\u6761\u5907\u6CE8\u3001\u6211\u7684\u8BC4\u5206\u548C\u53EF\u4FE1\u5EA6\u90FD\u4F1A\u88AB\u5220\u9664\uFF0C\u4E14\u65E0\u6CD5\u64A4\u9500\u3002\u8BBE\u7F6E\u4E0D\u4F1A\u53D7\u5F71\u54CD\u3002`
      )) {
        return;
      }
      const count = await clearProfileRecords();
      setStatus(refs.dataStatus, `\u5DF2\u6E05\u9664 ${count} \u6761\u8BB0\u5F55\u3002`, "success");
      await refreshNotes();
      await updateDataSize();
    } catch (error) {
      setStatus(
        refs.dataStatus,
        `\u6E05\u9664\u5931\u8D25\uFF1A${error?.message || error}`,
        "error"
      );
    }
  }
  function activateTab(name) {
    for (const tab of document.querySelectorAll(".tab")) {
      const active = tab.getAttribute("data-tab") === name;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    }
    for (const panel of document.querySelectorAll("[data-panel]")) {
      panel.hidden = panel.getAttribute("data-panel") !== name;
    }
    if (name === "notes") void refreshNotes();
    if (name === "data") void updateDataSize();
  }
  async function loadSettingsIntoForm() {
    const settings = await getSettings();
    refs.panelWidth.value = settings.panelWidth;
    refs.panelHeight.value = settings.panelHeight ? String(settings.panelHeight) : "";
    refs.autoOpen.checked = settings.autoOpen;
    commonTags = settings.commonTags;
    renderCommonTags();
  }
  async function initialize() {
    refs.version.textContent = chrome.runtime.getManifest().version;
    for (const tab of document.querySelectorAll(".tab")) {
      tab.addEventListener(
        "click",
        () => activateTab(tab.getAttribute("data-tab"))
      );
    }
    for (const element of [
      refs.panelWidth,
      refs.panelHeight,
      refs.autoOpen
    ]) {
      element.addEventListener("input", setSettingsDirty);
      element.addEventListener("change", setSettingsDirty);
    }
    refs.saveSettings.addEventListener("click", () => {
      void saveAllSettings();
    });
    refs.addCommonTag.addEventListener("click", () => {
      void addCommonFromInput();
    });
    refs.commonTagInput.addEventListener("keydown", (event) => {
      if (event.isComposing) return;
      if (event.key === "Enter" || event.key === "," || event.key === "\uFF0C") {
        event.preventDefault();
        void addCommonFromInput();
      }
    });
    refs.refreshNotes.addEventListener("click", () => {
      void refreshNotes();
    });
    refs.notesSearch.addEventListener("input", () => {
      notesQuery = refs.notesSearch.value;
      renderNotes();
    });
    refs.exportData.addEventListener("click", () => {
      void exportAllData();
    });
    refs.importFile.addEventListener("change", () => {
      void importAllData();
    });
    refs.clearData.addEventListener("click", () => {
      void clearAllData();
    });
    const refreshFromStorage = debounce(() => {
      void refreshNotes();
      void updateDataSize();
    }, 250);
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local") return;
      const profileChanged = Object.keys(changes).some(
        (key) => key.startsWith("xla:profile:")
      );
      if (profileChanged) refreshFromStorage();
      if (changes[SETTINGS_KEY]) {
        if (!settingsDirty) {
          void loadSettingsIntoForm();
        } else {
          void refreshCommonTags();
        }
      }
    });
    await loadSettingsIntoForm();
    await refreshNotes();
    await updateDataSize();
    initializing = false;
  }
  void initialize();
})();
