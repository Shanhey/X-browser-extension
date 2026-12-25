(() => {
  // src/shared/constants.js
  var PROFILE_PREFIX = "xla:profile:";
  var MAX_NOTE_LENGTH = 4e3;
  var MAX_NOTES = 50;
  var MAX_TAGS = 12;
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
  var PANEL_DEFAULT_WIDTH = 380;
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
  function isPlainObject(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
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

  // src/shared/storage.js
  async function listProfileRecords() {
    const everything = await chrome.storage.local.get(null);
    const records = [];
    for (const [key, value] of Object.entries(everything)) {
      if (!key.startsWith(PROFILE_PREFIX)) continue;
      const record = sanitizeProfileRecord(
        value,
        key.slice(PROFILE_PREFIX.length)
      );
      if (record) records.push(record);
    }
    records.sort((a, b) => b.updatedAt - a.updatedAt);
    return records;
  }

  // src/popup/index.js
  var refs = {
    version: document.getElementById("version"),
    profileCount: document.getElementById("profile-count"),
    tagCount: document.getElementById("tag-count"),
    noteCount: document.getElementById("note-count"),
    openPanel: document.getElementById("open-panel"),
    openOptions: document.getElementById("open-options"),
    openX: document.getElementById("open-x"),
    status: document.getElementById("popup-status")
  };
  function isXUrl(url) {
    return /^https:\/\/(x\.com|twitter\.com)\//i.test(String(url || ""));
  }
  function setStatus(text) {
    refs.status.textContent = text || "";
    refs.status.hidden = !text;
  }
  async function getActiveTab() {
    const tabs = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });
    return tabs?.[0] || null;
  }
  async function refreshOpenPanelAvailability() {
    try {
      const tab = await getActiveTab();
      const supported = Boolean(tab?.id) && isXUrl(tab.url);
      refs.openPanel.disabled = !supported;
      refs.openPanel.title = supported ? "\u5728\u5F53\u524D X \u9875\u9762\u6253\u5F00\u52A9\u624B\u9762\u677F\u6216\u5907\u6CE8\u5E93" : "\u8BF7\u5148\u6253\u5F00 X \u9875\u9762";
    } catch {
      refs.openPanel.disabled = true;
      refs.openPanel.title = "\u65E0\u6CD5\u8BFB\u53D6\u5F53\u524D\u6807\u7B7E\u9875";
    }
  }
  async function openAssistant() {
    setStatus("");
    try {
      const tab = await getActiveTab();
      if (!tab?.id) throw new Error("\u627E\u4E0D\u5230\u5F53\u524D\u6807\u7B7E\u9875");
      if (!isXUrl(tab.url)) throw new Error("\u8BF7\u5148\u6253\u5F00 X \u9875\u9762");
      const response = await chrome.tabs.sendMessage(tab.id, {
        type: "xla:showPanel"
      });
      if (!response?.ok) {
        throw new Error(
          "\u5F53\u524D\u9875\u9762\u6CA1\u6709\u53EF\u6253\u5F00\u7684\u52A9\u624B\u6216\u5907\u6CE8\u5E93\uFF0C\u8BF7\u8FDB\u5165 X \u9996\u9875\u6216\u4E2A\u4EBA\u4E3B\u9875\u540E\u91CD\u8BD5"
        );
      }
      window.close();
    } catch (error) {
      setStatus(error?.message || "\u6253\u5F00\u52A9\u624B\u5931\u8D25");
    }
  }
  async function loadStats() {
    try {
      const records = await listProfileRecords();
      refs.profileCount.textContent = String(records.length);
      refs.tagCount.textContent = String(
        records.reduce((total, record) => total + (record.tags?.length || 0), 0)
      );
      refs.noteCount.textContent = String(
        records.reduce(
          (total, record) => total + (record.notes?.length || 0),
          0
        )
      );
    } catch {
      refs.profileCount.textContent = "\u2014";
      refs.tagCount.textContent = "\u2014";
      refs.noteCount.textContent = "\u2014";
    }
  }
  function initialize() {
    refs.version.textContent = chrome.runtime.getManifest().version;
    refs.openPanel.addEventListener("click", () => {
      void openAssistant();
    });
    refs.openOptions.addEventListener("click", () => {
      chrome.runtime.openOptionsPage().catch(() => {
      });
    });
    refs.openX.addEventListener("click", () => {
      chrome.tabs.create({ url: "https://x.com" }).catch(() => {
      });
    });
    void refreshOpenPanelAvailability();
    void loadStats();
  }
  initialize();
})();
