(() => {
  // src/shared/x.js
  var RESERVED_X_PATHS = /* @__PURE__ */ new Set([
    "about",
    "account",
    "bookmarks",
    "communities",
    "compose",
    "download",
    "explore",
    "followers",
    "following",
    "grok",
    "hashtag",
    "help",
    "home",
    "i",
    "intent",
    "jobs",
    "lists",
    "login",
    "logout",
    "messages",
    "notifications",
    "premium",
    "privacy",
    "search",
    "settings",
    "share",
    "signup",
    "tos",
    "who_to_follow",
    "x"
  ]);
  var PROFILE_TABS = /* @__PURE__ */ new Set([
    "articles",
    "highlights",
    "likes",
    "lists",
    "media",
    "reposts",
    "with_replies"
  ]);
  function isXHost(hostname) {
    return /(^|\.)x\.com$/i.test(hostname || "") || /(^|\.)twitter\.com$/i.test(hostname || "");
  }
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
  function getUserLinkHandle(urlLike) {
    let url;
    try {
      url = new URL(String(urlLike), "https://x.com");
    } catch {
      return null;
    }
    if (!isXHost(url.hostname)) return null;
    let parts;
    try {
      parts = url.pathname.split("/").filter(Boolean).map((part) => decodeURIComponent(part));
    } catch {
      return null;
    }
    if (parts.length !== 1) return null;
    const handle = parts[0];
    if (RESERVED_X_PATHS.has(handle.toLowerCase())) return null;
    if (!/^[A-Za-z0-9_]{1,15}$/.test(handle)) return null;
    return handle;
  }
  function getProfileHandleFromUrl(urlLike) {
    let url;
    try {
      url = new URL(String(urlLike), "https://x.com");
    } catch {
      return null;
    }
    if (!isXHost(url.hostname)) return null;
    let parts;
    try {
      parts = url.pathname.split("/").filter(Boolean).map((part) => decodeURIComponent(part));
    } catch {
      return null;
    }
    if (!parts.length) return null;
    const first = parts[0];
    if (RESERVED_X_PATHS.has(first.toLowerCase())) return null;
    if (!/^[A-Za-z0-9_]{1,15}$/.test(first)) return null;
    if (parts.length === 1) return first;
    if (parts.length === 2 && PROFILE_TABS.has(parts[1].toLowerCase())) {
      return first;
    }
    return null;
  }

  // src/shared/constants.js
  var SETTINGS_KEY = "xla:settings";
  var PROFILE_PREFIX = "xla:profile:";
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
  var PANEL_EDGE_MARGIN = 16;
  var PANEL_MIN_EDGE = 8;
  var INLINE_TAG_DISPLAY_LIMIT = 3;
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
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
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
  function hashHue(value) {
    const text = String(value ?? "");
    let hash = 0;
    for (let i = 0; i < text.length; i += 1) {
      hash = hash * 31 + text.charCodeAt(i) >>> 0;
    }
    return hash % 360;
  }
  function firstVisibleCharacter(...values) {
    for (const value of values) {
      const text = String(value ?? "").trim();
      if (!text) continue;
      const first = Array.from(text)[0];
      if (first) return first.toUpperCase();
    }
    return "?";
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
  function createNoteId() {
    if (globalThis.crypto?.randomUUID) {
      return globalThis.crypto.randomUUID();
    }
    return `note-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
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
  function emptyProfileRecord(handle, displayName = "") {
    const key = normalizeHandle(handle);
    const now = Date.now();
    return {
      handle: key,
      handleDisplay: displayHandle(handle) || key,
      displayName: String(displayName ?? "").slice(0, 100),
      avatarUrl: "",
      notes: [],
      tags: [],
      rating: 0,
      credibility: 0,
      createdAt: now,
      updatedAt: now
    };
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
  function isMeaningfulProfile(record) {
    if (!record) return false;
    return Boolean(
      Array.isArray(record.notes) && record.notes.some((note) => String(note?.text ?? "").trim()) || Array.isArray(record.tags) && record.tags.length > 0 || Number(record.rating) > 0 || Number(record.credibility) > 0
    );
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
    let commonTags = sanitizeTags(raw.commonTags, MAX_COMMON_TAGS);
    const commonTagsVersion = Number(raw.commonTagsVersion) || 0;
    if (commonTagsVersion < COMMON_TAGS_VERSION) {
      const defaultKeys = new Set(
        DEFAULT_COMMON_TAGS.map((tag) => tag.toLowerCase())
      );
      const existingByKey = new Map(
        commonTags.map((tag) => [tag.toLowerCase(), tag])
      );
      const orderedDefaults = DEFAULT_COMMON_TAGS.map(
        (tag) => existingByKey.get(tag.toLowerCase()) || tag
      );
      const customTags = commonTags.filter(
        (tag) => !defaultKeys.has(tag.toLowerCase())
      );
      if (orderedDefaults.length + customTags.length <= MAX_COMMON_TAGS) {
        commonTags = [...orderedDefaults, ...customTags];
      } else {
        const seen = new Set(commonTags.map((tag) => tag.toLowerCase()));
        for (const tag of DEFAULT_COMMON_TAGS) {
          if (commonTags.length >= MAX_COMMON_TAGS) break;
          const key = tag.toLowerCase();
          if (seen.has(key)) continue;
          commonTags.push(tag);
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
      commonTags,
      commonTagsVersion: COMMON_TAGS_VERSION,
      notesExpandedTags: sanitizeGroupState(raw.notesExpandedTags),
      notesTagOrder: sanitizeGroupState(raw.notesTagOrder)
    };
  }

  // src/shared/storage.js
  var profileWriteQueues = /* @__PURE__ */ new Map();
  function profileStorageKey(handle) {
    return `${PROFILE_PREFIX}${normalizeHandle(handle)}`;
  }
  function enqueueProfileTask(handle, task) {
    const key = normalizeHandle(handle);
    const previous = profileWriteQueues.get(key) || Promise.resolve();
    const next = previous.catch(() => {
    }).then(task);
    const stored = next.catch(() => {
    });
    profileWriteQueues.set(key, stored);
    stored.finally(() => {
      if (profileWriteQueues.get(key) === stored) {
        profileWriteQueues.delete(key);
      }
    });
    return next;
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
  async function getProfileRecord(handle) {
    const key = profileStorageKey(handle);
    const raw = await chrome.storage.local.get(key);
    return sanitizeProfileRecord(raw[key], normalizeHandle(handle));
  }
  async function updateProfileFields(handle, fields = {}, meta = {}) {
    const key = normalizeHandle(handle);
    if (!isValidHandle(key)) {
      throw new Error("\u65E0\u6CD5\u4FDD\u5B58\uFF1A\u8D26\u53F7\u540D\u65E0\u6548");
    }
    return enqueueProfileTask(key, async () => {
      const existing = await getProfileRecord(key);
      const merged = existing ? { ...existing } : emptyProfileRecord(key, meta.displayName || "");
      if ("notes" in fields) merged.notes = fields.notes;
      if ("rating" in fields) merged.rating = fields.rating;
      if ("credibility" in fields) merged.credibility = fields.credibility;
      if ("tags" in fields) merged.tags = fields.tags;
      if ("avatarUrl" in fields) merged.avatarUrl = fields.avatarUrl;
      if (meta.handleDisplay) merged.handleDisplay = meta.handleDisplay;
      if (meta.displayName) merged.displayName = meta.displayName;
      if (meta.avatarUrl) merged.avatarUrl = meta.avatarUrl;
      merged.handle = key;
      const sanitized = sanitizeProfileRecord(merged, key);
      if (!sanitized) throw new Error("\u65E0\u6CD5\u4FDD\u5B58\uFF1A\u8D26\u53F7\u8BB0\u5F55\u65E0\u6548");
      const storageKey = profileStorageKey(key);
      if (!isMeaningfulProfile(sanitized)) {
        await chrome.storage.local.remove(storageKey);
        return null;
      }
      sanitized.updatedAt = Date.now();
      await chrome.storage.local.set({ [storageKey]: sanitized });
      return sanitized;
    });
  }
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
  async function purgeLegacyData() {
    const everything = await chrome.storage.local.get(null);
    const updates = {};
    const removals = [];
    for (const [key, value] of Object.entries(everything)) {
      if (!key.startsWith(PROFILE_PREFIX)) continue;
      if (!isPlainObject(value) || !("ai" in value)) continue;
      const fallback = key.slice(PROFILE_PREFIX.length);
      const record = sanitizeProfileRecord(value, fallback);
      if (record && isMeaningfulProfile(record)) {
        updates[key] = record;
      } else {
        removals.push(key);
      }
    }
    const storedSettings = everything[SETTINGS_KEY];
    if (isPlainObject(storedSettings)) {
      const cleanSettings = sanitizeSettings(storedSettings);
      if (JSON.stringify(cleanSettings) !== JSON.stringify(storedSettings)) {
        updates[SETTINGS_KEY] = cleanSettings;
      }
    }
    if (Object.keys(updates).length) {
      await chrome.storage.local.set(updates);
    }
    if (removals.length) {
      await chrome.storage.local.remove(removals);
    }
    return Object.keys(updates).length + removals.length;
  }

  // src/content/scrape.js
  function readText(element) {
    if (!element) return "";
    const value = typeof element.innerText === "string" ? element.innerText : element.textContent;
    return String(value ?? "");
  }
  function readTextWithoutExtensions(element) {
    if (!element) return "";
    if (!element.querySelector("xla-tag-strip, xla-tag-editor")) {
      return readText(element);
    }
    const clone = element.cloneNode(true);
    clone.querySelectorAll("xla-tag-strip, xla-tag-editor").forEach((node) => node.remove());
    return readText(clone);
  }
  function normalizeMultilineText(value) {
    return String(value ?? "").replace(/\r\n?/g, "\n").split("\n").map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
  }
  function cleanSingleLine(value) {
    return normalizeMultilineText(value).replace(/\n+/g, " ").trim();
  }
  var HANDLE_CHAR_RE = /[A-Za-z0-9_]/;
  var FOLLOW_BADGE_SUFFIX_RE = /^(?:follows you\b|关注了你|回关了你|フォローされています)/i;
  var FOLLOW_BADGE_TRAIL_RE = /\s*(?:follows you|关注了你|回关了你|フォローされています)\s*$/i;
  function stripFollowBadge(value) {
    return String(value ?? "").replace(FOLLOW_BADGE_TRAIL_RE, "").trim();
  }
  function readDirectText(element) {
    let value = "";
    for (const node of element.childNodes) {
      if (node.nodeType === 3) value += node.nodeValue ?? "";
    }
    return value;
  }
  function isAllowedHandleRest(rest) {
    if (!rest) return true;
    if (!HANDLE_CHAR_RE.test(rest.charAt(0))) return true;
    return FOLLOW_BADGE_SUFFIX_RE.test(rest);
  }
  function getScope(doc) {
    return doc.querySelector('[data-testid="primaryColumn"]') || doc.querySelector("main") || doc;
  }
  function findHandleSpan(root, handle) {
    const normalized = normalizeHandle(handle);
    if (!root || !normalized) return null;
    const wanted = `@${normalized}`;
    const spans = Array.from(root.querySelectorAll("span"));
    const exactMatches = [];
    const candidates = [];
    for (const span of spans) {
      if (!String(span.textContent ?? "").toLowerCase().includes(wanted)) {
        continue;
      }
      const fullText = cleanSingleLine(readTextWithoutExtensions(span));
      if (!fullText) continue;
      const lower = fullText.toLowerCase();
      if (!lower.startsWith(wanted)) continue;
      if (lower === wanted) {
        exactMatches.push(span);
        continue;
      }
      const fullRest = fullText.slice(wanted.length);
      const directText = cleanSingleLine(readDirectText(span));
      const directLower = directText.toLowerCase();
      const directStarts = directLower.startsWith(wanted);
      const directRest = directStarts ? directText.slice(wanted.length) : "";
      if (!isAllowedHandleRest(fullRest) && !(directStarts && isAllowedHandleRest(directRest))) {
        continue;
      }
      candidates.push({
        element: span,
        // Use the expected handle length so badge text can never become part
        // of the displayed handle.
        handle: fullText.slice(1, 1 + normalized.length),
        length: fullText.length,
        depth: domDepth(span, root)
      });
    }
    if (exactMatches.length) {
      const innermost = exactMatches.find(
        (span) => !exactMatches.some((other) => other !== span && span.contains(other))
      );
      const element = innermost || exactMatches[0];
      return {
        element,
        handle: cleanSingleLine(readTextWithoutExtensions(element)).slice(1)
      };
    }
    if (!candidates.length) return null;
    candidates.sort((a, b) => a.length - b.length || b.depth - a.depth);
    const best = candidates[0];
    return { element: best.element, handle: best.handle };
  }
  function domDepth(element, root) {
    let depth = 0;
    let current = element;
    while (current && current !== root) {
      depth += 1;
      current = current.parentElement;
    }
    return depth;
  }
  function findProfileHeader(doc, handle) {
    const scope = getScope(doc);
    const classHook = scope.querySelector(
      '[class*="--profile-avatar-size"]'
    );
    if (classHook) {
      if (findHandleSpan(classHook, handle)) return classHook;
      if (classHook.querySelector("h1")) return classHook;
    }
    const handleSpan = findHandleSpan(scope, handle);
    if (handleSpan) {
      let current = handleSpan.element.parentElement;
      for (let depth = 0; current && depth < 10; depth += 1) {
        if (current === scope) break;
        const hasName = Boolean(current.querySelector("h1"));
        const hasMeta = Boolean(
          current.querySelector('a[href$="/about"]') || current.querySelector('a[href$="/following"]') || current.querySelector('a[href$="/followers"]') || current.querySelector('a[href$="/verified_followers"]')
        );
        if (hasName && hasMeta) return current;
        current = current.parentElement;
      }
    }
    return null;
  }
  function parseUserNameBlock(root, expectedHandle = "") {
    const userNameEl = root.querySelector('[data-testid="UserName"]');
    if (!userNameEl) return { displayName: "", handle: "" };
    const expected = normalizeHandle(expectedHandle);
    const handleSpan = expected ? findHandleSpan(userNameEl, expected) : null;
    const raw = normalizeMultilineText(readTextWithoutExtensions(userNameEl));
    let handle = handleSpan?.handle || "";
    const heading = userNameEl.querySelector("h1");
    if (heading) {
      const displayName2 = stripFollowBadge(
        cleanSingleLine(readTextWithoutExtensions(heading))
      );
      if (!handle && expected) {
        const needle = `@${expected}`;
        const index = raw.toLowerCase().indexOf(needle);
        if (index >= 0) {
          handle = raw.slice(index + 1, index + 1 + expected.length);
        }
      }
      return { displayName: displayName2, handle };
    }
    let before = raw;
    let after = "";
    if (expected) {
      const needle = `@${expected}`;
      const index = raw.toLowerCase().indexOf(needle);
      if (index >= 0) {
        before = raw.slice(0, index);
        after = raw.slice(index + needle.length);
        if (!handle) {
          handle = raw.slice(index + 1, index + 1 + expected.length);
        }
      }
    }
    if (!handle) {
      const match = raw.match(/@([A-Za-z0-9_]{1,15})/);
      if (match) {
        const index = raw.indexOf(match[0]);
        before = raw.slice(0, index);
        after = raw.slice(index + match[0].length);
        handle = match[1];
      }
    }
    const displayName = stripFollowBadge(
      cleanSingleLine(before) || cleanSingleLine(after)
    );
    return { displayName, handle };
  }
  function readAvatarImageUrl(image) {
    const candidates = [
      image.currentSrc,
      image.getAttribute("src"),
      image.src
    ];
    for (const candidate of candidates) {
      if (isProfileImageUrl(candidate)) return candidate;
    }
    const srcset = image.getAttribute("srcset");
    if (srcset) {
      for (const entry of srcset.split(",")) {
        const url = entry.trim().split(/\s+/)[0];
        if (isProfileImageUrl(url)) return url;
      }
    }
    return "";
  }
  var AVATAR_IMAGE_SELECTOR = [
    '[data-testid="UserAvatar"] img',
    'a[href$="/photo"] img',
    '[data-testid="UserAvatar-Container"] img',
    '[data-testid^="UserAvatar-Container-"]:not([data-testid="UserAvatar-Container-affiliate"]) img'
  ].join(", ");
  var AFFILIATE_BADGE_SELECTOR = '[data-testid="UserAvatar-Container-affiliate"], [data-testid$="-affiliates-label"]';
  function isSafeAvatarImage(image) {
    if (!image) return false;
    if (image.closest(AFFILIATE_BADGE_SELECTOR)) return false;
    if (image.closest('h1, [data-testid="UserName"]')) return false;
    if (image.closest('a[href$="/header_photo"]')) return false;
    const link = image.closest("a[href]");
    if (link && link.querySelector('h1, [data-testid="UserName"]')) {
      return false;
    }
    return true;
  }
  function findProfileAvatarUrl(header, scope, handle) {
    const roots = [header, scope].filter(Boolean);
    for (const root of roots) {
      for (const image of root.querySelectorAll(AVATAR_IMAGE_SELECTOR)) {
        if (!isSafeAvatarImage(image)) continue;
        const url = readAvatarImageUrl(image);
        if (url) return url;
      }
    }
    for (const root of roots) {
      for (const image of root.querySelectorAll("img")) {
        if (!isSafeAvatarImage(image)) continue;
        const url = readAvatarImageUrl(image);
        if (!url) continue;
        const link = image.closest("a[href]");
        const linkHandle = link ? getUserLinkHandle(link.getAttribute("href")) : null;
        if (linkHandle && normalizeHandle(linkHandle) === handle) return url;
      }
    }
    for (const root of roots) {
      for (const image of root.querySelectorAll("img")) {
        if (!isSafeAvatarImage(image)) continue;
        const url = readAvatarImageUrl(image);
        if (url) return url;
      }
    }
    return "";
  }
  function scrapeProfileFromDocument(doc, urlLike) {
    const rawHandle = getProfileHandleFromUrl(urlLike);
    if (!rawHandle) return null;
    const handle = normalizeHandle(rawHandle);
    const scope = getScope(doc);
    const header = findProfileHeader(doc, handle);
    const headerHandle = header ? findHandleSpan(header, handle) : null;
    const oldUserName = parseUserNameBlock(scope, handle);
    const oldHandleMatches = Boolean(oldUserName.handle) && normalizeHandle(oldUserName.handle) === handle;
    const headerHasName = Boolean(header?.querySelector("h1"));
    const hasIdentity = Boolean(
      headerHandle || oldHandleMatches || headerHasName
    );
    if (!hasIdentity) {
      return {
        handle,
        handleDisplay: rawHandle,
        displayName: rawHandle,
        avatarUrl: "",
        hasProfileData: false
      };
    }
    let handleDisplay = headerHandle?.handle || oldUserName.handle || rawHandle;
    let displayName = "";
    if (header) {
      const heading = header.querySelector("h1");
      if (heading) {
        displayName = stripFollowBadge(
          cleanSingleLine(readTextWithoutExtensions(heading))
        );
      }
    }
    if (!displayName) displayName = stripFollowBadge(oldUserName.displayName);
    if (!displayName) displayName = handleDisplay;
    return {
      handle,
      handleDisplay,
      displayName,
      avatarUrl: findProfileAvatarUrl(header, scope, handle),
      hasProfileData: Boolean(header || oldHandleMatches)
    };
  }

  // src/shared/common-tags.js
  function mergeCommonTags(commonTags, rawInput) {
    return mergeTagsWithInput(commonTags, rawInput, MAX_COMMON_TAGS);
  }
  function availableCommonTags(commonTags, accountTags) {
    const accountKeys = new Set(
      (accountTags || []).map((tag) => tag.toLowerCase())
    );
    return (commonTags || []).filter(
      (tag) => !accountKeys.has(tag.toLowerCase())
    );
  }
  function commonTagLimitMessage(result) {
    if (result.maxReached) return `\u6700\u591A\u6DFB\u52A0 ${MAX_COMMON_TAGS} \u4E2A\u5E38\u7528\u6807\u7B7E`;
    if (result.tooLong) return `\u6807\u7B7E\u6700\u957F ${MAX_TAG_LENGTH} \u4E2A\u5B57\u7B26`;
    return "";
  }
  function commonTagMessage(result) {
    return commonTagLimitMessage(result) || (result.duplicate ? "\u5E38\u7528\u6807\u7B7E\u5DF2\u5B58\u5728" : "");
  }

  // src/shared/dom.js
  function createElement(doc, tag, className, text) {
    const element = doc.createElement(tag);
    if (className) element.className = className;
    if (text !== void 0) element.textContent = text;
    return element;
  }
  function focusElement(element) {
    if (!element) return;
    try {
      element.focus({ preventScroll: true });
    } catch {
      element.focus();
    }
  }

  // src/shared/runtime.js
  async function openSettingsPage() {
    try {
      await chrome.runtime.sendMessage({ type: "xla:openOptions" });
    } catch {
    }
  }
  async function requestProfileSync(handle) {
    const response = await chrome.runtime.sendMessage({
      type: "xla:syncProfile",
      handle
    });
    if (!response?.ok || !response.profile) {
      throw new Error(response?.error || "\u540C\u6B65\u8D44\u6599\u5931\u8D25");
    }
    return response.profile;
  }

  // src/content/avatar.js
  function renderAvatar(doc, container, { displayName, handleDisplay, handle, avatarUrl }) {
    const initial = firstVisibleCharacter(displayName, handleDisplay);
    const hue = hashHue(handle);
    const gradient = `linear-gradient(135deg, hsl(${hue} 68% 46%), hsl(${(hue + 40) % 360} 68% 34%))`;
    const showFallback = () => {
      container.textContent = initial;
      container.style.background = gradient;
      container.classList.remove("has-image");
    };
    if (!avatarUrl) {
      showFallback();
      return;
    }
    container.textContent = "";
    container.style.background = gradient;
    const image = doc.createElement("img");
    image.className = "xla-avatar-img";
    image.alt = "";
    image.decoding = "async";
    image.referrerPolicy = "no-referrer";
    image.addEventListener(
      "error",
      () => {
        image.remove();
        showFallback();
      },
      { once: true }
    );
    image.src = avatarUrl;
    container.classList.add("has-image");
    container.appendChild(image);
  }

  // src/content/notes-view.js
  var UNTAGGED_KEY = "__untagged__";
  function noteTimeText(note) {
    const created = formatDateTime(note.createdAt, { year: "numeric" });
    const edited = note.updatedAt && note.createdAt && Math.abs(note.updatedAt - note.createdAt) > 1e3;
    return `${created || "\u672A\u77E5\u65F6\u95F4"}${edited ? ` \xB7 \u4FEE\u6539\u4E8E ${formatDateTime(note.updatedAt, { year: "numeric" })}` : ""}`;
  }
  function stars(value) {
    const count = Math.max(0, Math.min(5, Number(value) || 0));
    return `${"\u2605".repeat(count)}${"\u2606".repeat(5 - count)}`;
  }
  function sortUsers(a, b) {
    return (b.updatedAt || 0) - (a.updatedAt || 0) || String(a.displayName || a.handle).localeCompare(
      String(b.displayName || b.handle),
      "zh-CN"
    );
  }
  var NotesLibraryView = class {
    constructor({ document: doc, container, settings, onReady }) {
      this.doc = doc;
      this.window = doc.defaultView;
      this.container = container;
      this.settings = sanitizeSettings(settings);
      this.onReady = typeof onReady === "function" ? onReady : null;
      this.records = [];
      this.query = "";
      this.expandedTags = new Set(this.settings.notesExpandedTags || []);
      this.tagOrder = [...this.settings.notesTagOrder || []];
      this.searchCollapsedTags = /* @__PURE__ */ new Set();
      this.groupDrag = null;
      this.ready = false;
      this.destroyed = false;
      this.syncing = false;
      this.syncState = null;
      this.boundGroupDragMove = (event) => this.handleGroupDragMove(event);
      this.boundGroupDragEnd = (event) => this.handleGroupDragEnd(event);
      this.scheduleRefresh = debounce(() => {
        void this.refreshRecords();
      }, 120);
      this.createDom();
      this.bindEvents();
      void this.loadRecords();
    }
    createDom() {
      this.container.textContent = "";
      const template = this.doc.createElement("template");
      template.innerHTML = `
      <div class="xla-notes-tools">
        <input class="xla-input xla-notes-search" data-ref="search" type="search" maxlength="100" autocomplete="off" placeholder="\u641C\u7D22\u7528\u6237\u540D\u3001\u663E\u793A\u540D\u3001\u5907\u6CE8\u6216\u6807\u7B7E\u2026" aria-label="\u641C\u7D22\u5907\u6CE8\u5E93">
        <div class="xla-notes-meta">
          <span class="xla-notes-summary" data-ref="summary"></span>
          <div class="xla-notes-actions">
            <button class="xla-text-btn xla-notes-sync" type="button" data-ref="sync" disabled aria-label="\u4ECE X \u516C\u5F00\u8D44\u6599\u8865\u5168\u7F3A\u5931\u7684\u663E\u793A\u540D\u548C\u5934\u50CF" title="\u53EA\u8865\u5168\u7F3A\u5931\u7684\u663E\u793A\u540D\u548C\u5934\u50CF">\u540C\u6B65\u8D44\u6599</button>
            <button class="xla-text-btn xla-notes-refresh" type="button" data-ref="refresh-avatars" disabled aria-label="\u4ECE X \u516C\u5F00\u8D44\u6599\u5237\u65B0\u5DF2\u6709\u5934\u50CF\uFF0C\u4E0D\u4FEE\u6539\u663E\u793A\u540D" title="\u53EA\u5237\u65B0\u5DF2\u6709\u5934\u50CF\uFF0C\u4E0D\u4FEE\u6539\u663E\u793A\u540D">\u5237\u65B0\u5934\u50CF</button>
          </div>
        </div>
        <div class="xla-notes-sync-status" data-ref="sync-status" role="status" hidden></div>
      </div>
      <div class="xla-body xla-notes-body" data-ref="body"></div>`;
      const fragment = template.content.cloneNode(true);
      this.container.appendChild(fragment);
      this.refs = {};
      for (const element of this.container.querySelectorAll("[data-ref]")) {
        this.refs[element.getAttribute("data-ref")] = element;
      }
    }
    bindEvents() {
      this.refs.search.addEventListener("input", () => {
        this.query = this.refs.search.value || "";
        this.searchCollapsedTags = /* @__PURE__ */ new Set();
        this.render();
      });
      this.refs.sync.addEventListener("click", () => {
        void this.syncMissingProfiles();
      });
      this.refs["refresh-avatars"].addEventListener("click", () => {
        void this.refreshAvatars();
      });
      this.refs.body.addEventListener("pointerdown", (event) => {
        const handle = event.target.closest?.(".xla-group-drag");
        if (handle) this.handleGroupDragStart(event, handle);
      });
      this.refs.body.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        const handle = event.target.closest?.(".xla-group-drag");
        if (handle) this.handleGroupDragKeydown(event, handle);
      });
      this.onStorageChanged = (changes, areaName) => {
        if (areaName !== "local") return;
        if (Object.keys(changes).some((key) => key.startsWith(PROFILE_PREFIX))) {
          this.scheduleRefresh();
        }
      };
      this.hasStorageListener = Boolean(
        globalThis.chrome?.storage?.onChanged
      );
      if (this.hasStorageListener) {
        globalThis.chrome.storage.onChanged.addListener(
          this.onStorageChanged
        );
      }
    }
    async loadRecords() {
      let records = [];
      try {
        records = await listProfileRecords();
      } catch {
      }
      if (this.destroyed) return;
      this.records = Array.isArray(records) ? records : [];
      this.ready = true;
      this.render();
      this.onReady?.();
    }
    async refreshRecords() {
      if (this.destroyed || !this.ready) return;
      try {
        const records = await listProfileRecords();
        if (this.destroyed) return;
        this.records = records;
        this.render();
      } catch {
      }
    }
    async refresh() {
      await this.refreshRecords();
    }
    applySettings(settings) {
      const next = sanitizeSettings(settings);
      const nextExpanded = new Set(next.notesExpandedTags || []);
      const expandedChanged = nextExpanded.size !== this.expandedTags.size || Array.from(nextExpanded).some((key) => !this.expandedTags.has(key));
      const nextOrder = next.notesTagOrder || [];
      const orderChanged = nextOrder.length !== this.tagOrder.length || nextOrder.some((key, index) => key !== this.tagOrder[index]);
      this.settings = next;
      if (expandedChanged) this.expandedTags = nextExpanded;
      if (orderChanged) this.tagOrder = [...nextOrder];
      if ((expandedChanged || orderChanged) && this.ready && !this.query.trim()) {
        this.renderGroups();
      }
    }
    hasUsableDisplayName(record) {
      const displayName = String(record.displayName || "").trim();
      if (!displayName) return false;
      return normalizeHandle(displayName) !== normalizeHandle(record.handleDisplay || record.handle);
    }
    getMissingRecords() {
      return this.records.filter(
        (record) => !this.hasUsableDisplayName(record) || !record.avatarUrl
      );
    }
    getAvatarRecords() {
      return this.records.filter((record) => Boolean(record.avatarUrl));
    }
    async syncMissingProfiles() {
      await this.runProfileUpdates(
        "missing",
        this.getMissingRecords(),
        async (record, profile, latest) => {
          if (!latest) return "success";
          const meta = {};
          if (!this.hasUsableDisplayName(latest) && profile.displayName) {
            meta.displayName = profile.displayName;
          }
          if (!latest.handleDisplay && profile.handleDisplay) {
            meta.handleDisplay = profile.handleDisplay;
          }
          if (!latest.avatarUrl && profile.avatarUrl) {
            meta.avatarUrl = profile.avatarUrl;
          }
          if (!Object.keys(meta).length) return "success";
          const saved = await updateProfileFields(record.handle, {}, meta);
          return saved ? "success" : "failed";
        }
      );
    }
    async refreshAvatars() {
      await this.runProfileUpdates(
        "avatars",
        this.getAvatarRecords(),
        async (record, profile, latest) => {
          if (!latest || !profile.avatarUrl) return "failed";
          if (latest.avatarUrl === profile.avatarUrl) return "success";
          const saved = await updateProfileFields(
            record.handle,
            {},
            { avatarUrl: profile.avatarUrl }
          );
          return saved ? "success" : "failed";
        }
      );
    }
    async runProfileUpdates(mode, records, applyRecord) {
      if (this.syncing || this.destroyed) return;
      if (!records.length) {
        this.syncState = null;
        this.renderSyncControls();
        return;
      }
      this.syncing = true;
      this.syncState = {
        mode,
        total: records.length,
        completed: 0,
        success: 0,
        failed: 0,
        current: ""
      };
      this.renderSyncControls();
      for (const record of records) {
        if (this.destroyed) return;
        this.syncState.current = record.handle;
        this.renderSyncControls();
        try {
          const profile = await requestProfileSync(record.handle);
          if (this.destroyed) return;
          const latest = await getProfileRecord(record.handle);
          const outcome = await applyRecord(record, profile, latest);
          if (outcome === "success") this.syncState.success += 1;
          else this.syncState.failed += 1;
        } catch (error) {
          this.syncState.failed += 1;
          console.warn(
            `[XLA] failed to ${mode === "avatars" ? "refresh avatar for" : "sync"} @${record.handle}:`,
            error?.message || error
          );
        }
        this.syncState.completed += 1;
        this.syncState.current = "";
        this.renderSyncControls();
        await sleep(150);
      }
      this.syncing = false;
      this.syncState.current = "";
      await this.refreshRecords();
      if (!this.destroyed) this.renderSyncControls();
    }
    toggleGroup(key) {
      const searchActive = Boolean(this.query.trim());
      let collapsed;
      if (searchActive) {
        if (this.searchCollapsedTags.has(key)) {
          this.searchCollapsedTags.delete(key);
          collapsed = false;
        } else {
          this.searchCollapsedTags.add(key);
          collapsed = true;
        }
      } else if (this.expandedTags.has(key)) {
        this.expandedTags.delete(key);
        collapsed = true;
      } else {
        this.expandedTags.add(key);
        collapsed = false;
      }
      const section = Array.from(
        this.refs.body.querySelectorAll(".xla-notes-group")
      ).find((element) => element.dataset.groupKey === key);
      if (section) {
        const header = section.querySelector(".xla-group-header");
        const groupBody = section.querySelector(".xla-group-body");
        if (header) {
          header.setAttribute("aria-expanded", String(!collapsed));
          header.setAttribute(
            "aria-label",
            `${header.querySelector(".xla-group-name")?.textContent || ""}\uFF0C${header.querySelector(".xla-group-count")?.textContent || "0"} \u4E2A\u7528\u6237\uFF0C\u70B9\u51FB${collapsed ? "\u5C55\u5F00" : "\u6298\u53E0"}`
          );
        }
        if (groupBody) groupBody.hidden = collapsed;
      } else {
        this.renderGroups();
      }
      if (!searchActive) this.persistExpandedTags();
    }
    persistExpandedTags() {
      const tags = Array.from(this.expandedTags);
      this.settings = sanitizeSettings({
        ...this.settings,
        notesExpandedTags: tags
      });
      void saveSettings({ notesExpandedTags: tags }).catch(() => {
      });
    }
    persistTagOrder(order) {
      this.tagOrder = [...order];
      this.settings = sanitizeSettings({
        ...this.settings,
        notesTagOrder: order
      });
      void saveSettings({ notesTagOrder: order }).catch(() => {
      });
    }
    getFilteredRecords() {
      const query = this.query.trim().toLowerCase();
      if (!query) return this.records;
      return this.records.filter((record) => {
        const haystack = [
          record.handle,
          record.handleDisplay,
          record.displayName,
          ...(record.notes || []).map((note) => note.text),
          ...record.tags || []
        ].join("\n").toLowerCase();
        return haystack.includes(query);
      });
    }
    buildGroups(records) {
      const groups = /* @__PURE__ */ new Map();
      const untagged = {
        key: UNTAGGED_KEY,
        label: "\u672A\u5206\u7C7B",
        records: /* @__PURE__ */ new Map()
      };
      for (const record of records) {
        const tags = Array.isArray(record.tags) ? record.tags : [];
        if (!tags.length) {
          untagged.records.set(record.handle, record);
          continue;
        }
        for (const tag of tags) {
          const key = tag.toLowerCase();
          let group = groups.get(key);
          if (!group) {
            group = { key, label: tag, records: /* @__PURE__ */ new Map() };
            groups.set(key, group);
          }
          group.records.set(record.handle, record);
        }
      }
      const result = Array.from(groups.values());
      if (untagged.records.size) result.push(untagged);
      result.sort((a, b) => {
        if (a.key === UNTAGGED_KEY) return 1;
        if (b.key === UNTAGGED_KEY) return -1;
        return b.records.size - a.records.size || a.label.localeCompare(b.label, "zh-CN");
      });
      let ordered = result;
      if (this.tagOrder.length) {
        const byKey = new Map(result.map((group) => [group.key, group]));
        ordered = [];
        for (const key of this.tagOrder) {
          const group = byKey.get(key);
          if (!group) continue;
          ordered.push(group);
          byKey.delete(key);
        }
        for (const group of result) {
          if (byKey.has(group.key)) ordered.push(group);
        }
      }
      return ordered.map((group) => ({
        ...group,
        users: Array.from(group.records.values()).sort(sortUsers)
      }));
    }
    render() {
      this.renderSummary();
      this.renderGroups();
      this.renderSyncControls();
    }
    renderSummary() {
      const filtered = this.getFilteredRecords();
      const notesCount = filtered.reduce(
        (total, record) => total + (record.notes?.length || 0),
        0
      );
      const summary = `${filtered.length} \u4E2A\u8D26\u53F7 \xB7 ${notesCount} \u6761\u5907\u6CE8`;
      this.refs.summary.textContent = this.query.trim() ? `\u5339\u914D ${summary}` : summary;
    }
    renderSyncControls() {
      const sync = this.refs?.sync;
      const refreshAvatars = this.refs?.["refresh-avatars"];
      const status = this.refs?.["sync-status"];
      if (!sync || !refreshAvatars || !status) return;
      const missingCount = this.getMissingRecords().length;
      const avatarCount = this.getAvatarRecords().length;
      const mode = this.syncing ? this.syncState?.mode : null;
      sync.disabled = this.syncing || !this.records.length || !missingCount;
      sync.textContent = mode === "missing" ? "\u540C\u6B65\u4E2D\u2026" : !missingCount && this.records.length ? "\u8D44\u6599\u5DF2\u5B8C\u6574" : "\u540C\u6B65\u8D44\u6599";
      refreshAvatars.disabled = this.syncing || !avatarCount;
      refreshAvatars.textContent = mode === "avatars" ? "\u5237\u65B0\u4E2D\u2026" : "\u5237\u65B0\u5934\u50CF";
      if (this.syncing && this.syncState) {
        const { total, completed, success, failed, current } = this.syncState;
        const parts = [
          `${mode === "avatars" ? "\u5237\u65B0\u5934\u50CF\u4E2D" : "\u540C\u6B65\u4E2D"} ${completed}/${total}`,
          `\u6210\u529F ${success}`,
          `\u5931\u8D25 ${failed}`
        ];
        if (current) parts.push(`@${current}`);
        status.textContent = parts.join(" \xB7 ");
        status.classList.remove("is-error");
        status.hidden = false;
        return;
      }
      if (this.syncState) {
        const { success, failed } = this.syncState;
        if (this.syncState.mode === "avatars") {
          status.textContent = failed ? `\u5934\u50CF\u5237\u65B0\u5B8C\u6210\uFF1A\u6210\u529F ${success} \u9879\uFF0C\u5931\u8D25 ${failed} \u9879` : `\u5934\u50CF\u5237\u65B0\u5B8C\u6210\uFF1A\u6210\u529F ${success} \u9879`;
        } else {
          status.textContent = failed ? `\u540C\u6B65\u5B8C\u6210\uFF1A\u6210\u529F ${success} \u9879\uFF0C\u5931\u8D25 ${failed} \u9879` : `\u540C\u6B65\u5B8C\u6210\uFF1A\u6210\u529F\u8865\u5168 ${success} \u9879`;
        }
        status.classList.toggle("is-error", failed > 0);
        status.hidden = false;
        return;
      }
      status.hidden = true;
      status.textContent = "";
      status.classList.remove("is-error");
    }
    renderGroups() {
      const body = this.refs.body;
      body.textContent = "";
      if (!this.records.length) {
        body.appendChild(
          createElement(
            this.doc,
            "div",
            "xla-notes-empty",
            "\u8FD8\u6CA1\u6709\u672C\u5730\u8BB0\u5F55\u3002\u5728 X \u9875\u9762\u7ED9\u7528\u6237\u6DFB\u52A0\u6807\u7B7E\u6216\u5907\u6CE8\u540E\uFF0C\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002"
          )
        );
        return;
      }
      const filtered = this.getFilteredRecords();
      if (!filtered.length) {
        body.appendChild(
          createElement(
            this.doc,
            "div",
            "xla-notes-empty",
            "\u6CA1\u6709\u5339\u914D\u7684\u8BB0\u5F55"
          )
        );
        return;
      }
      const groups = this.buildGroups(filtered);
      const list = createElement(this.doc, "div", "xla-notes-groups");
      groups.forEach((group, index) => {
        list.appendChild(this.renderGroup(group, index));
      });
      body.appendChild(list);
    }
    renderGroup(group, index) {
      const queryActive = Boolean(this.query.trim());
      const collapsed = queryActive ? this.searchCollapsedTags.has(group.key) : !this.expandedTags.has(group.key);
      const section = createElement(this.doc, "section", "xla-notes-group");
      section.dataset.groupKey = group.key;
      const bodyId = `xla-notes-group-${index}`;
      const headerRow = createElement(
        this.doc,
        "div",
        "xla-group-head-row"
      );
      const dragHandle = createElement(
        this.doc,
        "span",
        "xla-group-drag",
        "\u22EE\u22EE"
      );
      dragHandle.setAttribute("role", "button");
      dragHandle.setAttribute("aria-label", `\u62D6\u52A8\u6392\u5E8F\uFF1A${group.label}`);
      dragHandle.setAttribute(
        "title",
        queryActive ? "\u641C\u7D22\u65F6\u4E0D\u80FD\u62D6\u52A8\u6392\u5E8F" : "\u62D6\u52A8\u6392\u5E8F\uFF0C\u4E5F\u53EF\u7528\u4E0A\u4E0B\u65B9\u5411\u952E"
      );
      dragHandle.tabIndex = queryActive ? -1 : 0;
      dragHandle.setAttribute("aria-disabled", String(queryActive));
      if (queryActive) dragHandle.classList.add("is-disabled");
      const header = createElement(
        this.doc,
        "button",
        "xla-group-header"
      );
      header.type = "button";
      header.setAttribute("aria-expanded", String(!collapsed));
      header.setAttribute("aria-controls", bodyId);
      header.setAttribute(
        "aria-label",
        `${group.label}\uFF0C${group.users.length} \u4E2A\u7528\u6237\uFF0C\u70B9\u51FB${collapsed ? "\u5C55\u5F00" : "\u6298\u53E0"}`
      );
      header.appendChild(
        createElement(this.doc, "span", "xla-group-chevron", "\u25BE")
      );
      header.appendChild(
        createElement(this.doc, "span", "xla-group-name", group.label)
      );
      const count = createElement(
        this.doc,
        "span",
        "xla-group-count",
        String(group.users.length)
      );
      count.title = `${group.users.length} \u4E2A\u7528\u6237`;
      header.appendChild(count);
      header.addEventListener("click", () => this.toggleGroup(group.key));
      headerRow.appendChild(dragHandle);
      headerRow.appendChild(header);
      const groupBody = createElement(this.doc, "div", "xla-group-body");
      groupBody.id = bodyId;
      groupBody.hidden = collapsed;
      for (const record of group.users) {
        groupBody.appendChild(this.renderUserCard(record));
      }
      section.appendChild(headerRow);
      section.appendChild(groupBody);
      return section;
    }
    renderUserCard(record) {
      const handleDisplay = record.handleDisplay || record.handle;
      const storedName = String(record.displayName || "").trim();
      const usableName = this.hasUsableDisplayName(record);
      const nameLine = usableName ? storedName : `@${handleDisplay}`;
      const showHandleLine = usableName;
      const card = createElement(this.doc, "a", "xla-library-user");
      card.href = `https://x.com/${encodeURIComponent(record.handle)}`;
      card.target = "_blank";
      card.rel = "noopener noreferrer";
      card.title = `\u6253\u5F00 @${handleDisplay} \u7684 X \u4E3B\u9875`;
      const head = createElement(this.doc, "div", "xla-library-user-head");
      const avatar = createElement(this.doc, "div", "xla-library-avatar");
      renderAvatar(this.doc, avatar, {
        displayName: usableName ? storedName : handleDisplay,
        handleDisplay,
        handle: record.handle,
        avatarUrl: record.avatarUrl
      });
      head.appendChild(avatar);
      const identity = createElement(
        this.doc,
        "div",
        "xla-library-identity"
      );
      identity.appendChild(
        createElement(this.doc, "div", "xla-library-name", nameLine)
      );
      if (showHandleLine) {
        identity.appendChild(
          createElement(
            this.doc,
            "div",
            "xla-library-handle",
            `@${handleDisplay}`
          )
        );
      }
      head.appendChild(identity);
      const scoreParts = [];
      if (record.rating > 0) {
        scoreParts.push(`\u8BC4\u5206 ${stars(record.rating)}`);
      }
      if (record.credibility > 0) {
        scoreParts.push(`\u53EF\u4FE1\u5EA6 ${stars(record.credibility)}`);
      }
      if (scoreParts.length) {
        const scores = createElement(
          this.doc,
          "div",
          "xla-library-scores"
        );
        for (const text of scoreParts) {
          scores.appendChild(
            createElement(this.doc, "span", "xla-library-score", text)
          );
        }
        head.appendChild(scores);
      }
      card.appendChild(head);
      const notes = Array.isArray(record.notes) ? [...record.notes].sort(
        (a, b) => (b.createdAt || 0) - (a.createdAt || 0) || (b.updatedAt || 0) - (a.updatedAt || 0)
      ) : [];
      if (!notes.length) {
        card.appendChild(
          createElement(
            this.doc,
            "p",
            "xla-library-empty",
            "\uFF08\u6CA1\u6709\u6587\u5B57\u5907\u6CE8\uFF09"
          )
        );
        return card;
      }
      const notesBox = createElement(
        this.doc,
        "div",
        "xla-library-notes"
      );
      for (const note of notes) {
        const noteBox = createElement(
          this.doc,
          "div",
          "xla-library-note"
        );
        noteBox.appendChild(
          createElement(
            this.doc,
            "p",
            "xla-library-note-text",
            note.text
          )
        );
        const time = createElement(
          this.doc,
          "time",
          "xla-library-note-time",
          noteTimeText(note)
        );
        time.dateTime = isoDateTime(note.createdAt);
        noteBox.appendChild(time);
        notesBox.appendChild(noteBox);
      }
      card.appendChild(notesBox);
      return card;
    }
    getGroupSections() {
      return Array.from(
        this.refs?.body?.querySelectorAll(".xla-notes-group") || []
      );
    }
    getDomTagOrder() {
      return this.getGroupSections().map((section) => section.dataset.groupKey).filter(Boolean);
    }
    handleGroupDragStart(event, handle) {
      if (this.query.trim() || this.groupDrag) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const section = handle.closest?.(".xla-notes-group");
      if (!section) return;
      event.preventDefault();
      event.stopPropagation();
      this.groupDrag = {
        section,
        pointerId: event.pointerId,
        startY: Number(event.clientY) || 0,
        active: false
      };
      try {
        handle.setPointerCapture?.(event.pointerId);
      } catch {
      }
      this.window.addEventListener(
        "pointermove",
        this.boundGroupDragMove,
        true
      );
      this.window.addEventListener(
        "pointerup",
        this.boundGroupDragEnd,
        true
      );
      this.window.addEventListener(
        "pointercancel",
        this.boundGroupDragEnd,
        true
      );
    }
    handleGroupDragMove(event) {
      const drag = this.groupDrag;
      if (!drag) return;
      if (drag.pointerId !== void 0 && event.pointerId !== void 0 && event.pointerId !== drag.pointerId) {
        return;
      }
      const clientY = Number(event.clientY) || 0;
      if (!drag.active) {
        if (Math.abs(clientY - drag.startY) < 5) return;
        drag.active = true;
        drag.section.classList.add("is-dragging");
        this.refs?.body?.classList.add("is-group-dragging");
      }
      event.preventDefault();
      this.autoScrollGroups(clientY);
      const list = drag.section.parentElement;
      if (!list) return;
      const sections = this.getGroupSections().filter(
        (section) => section !== drag.section
      );
      let before = null;
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (clientY < rect.top + rect.height / 2) {
          before = section;
          break;
        }
      }
      if (before) {
        if (drag.section.nextElementSibling !== before) {
          list.insertBefore(drag.section, before);
        }
      } else if (list.lastElementChild !== drag.section) {
        list.appendChild(drag.section);
      }
    }
    handleGroupDragEnd(event) {
      const drag = this.groupDrag;
      if (!drag) return;
      if (drag.pointerId !== void 0 && event.pointerId !== void 0 && event.pointerId !== drag.pointerId) {
        return;
      }
      event.preventDefault?.();
      this.groupDrag = null;
      this.window.removeEventListener(
        "pointermove",
        this.boundGroupDragMove,
        true
      );
      this.window.removeEventListener(
        "pointerup",
        this.boundGroupDragEnd,
        true
      );
      this.window.removeEventListener(
        "pointercancel",
        this.boundGroupDragEnd,
        true
      );
      drag.section.classList.remove("is-dragging");
      this.refs?.body?.classList.remove("is-group-dragging");
      if (!drag.active) return;
      const order = this.getDomTagOrder();
      if (order.length && order.join("\0") !== this.tagOrder.join("\0")) {
        this.persistTagOrder(order);
      }
    }
    handleGroupDragKeydown(event, handle) {
      if (this.query.trim() || event.key !== "ArrowUp" && event.key !== "ArrowDown") {
        return;
      }
      const section = handle.closest?.(".xla-notes-group");
      if (!section) return;
      const direction = event.key === "ArrowUp" ? -1 : 1;
      const sibling = direction < 0 ? section.previousElementSibling : section.nextElementSibling;
      if (!sibling) return;
      event.preventDefault();
      event.stopPropagation();
      const parent = section.parentElement;
      if (!parent) return;
      if (direction < 0) parent.insertBefore(section, sibling);
      else parent.insertBefore(section, sibling.nextElementSibling);
      const order = this.getDomTagOrder();
      if (order.length) this.persistTagOrder(order);
      handle.focus();
    }
    autoScrollGroups(clientY) {
      const body = this.refs?.body;
      if (!body) return;
      const rect = body.getBoundingClientRect();
      if (!rect.height) return;
      const edge = 36;
      if (clientY < rect.top + edge) body.scrollTop -= 12;
      else if (clientY > rect.bottom - edge) body.scrollTop += 12;
    }
    destroy() {
      if (this.destroyed) return;
      this.destroyed = true;
      if (this.groupDrag) {
        this.groupDrag.section?.classList.remove("is-dragging");
        this.refs?.body?.classList.remove("is-group-dragging");
        this.groupDrag = null;
        this.window.removeEventListener(
          "pointermove",
          this.boundGroupDragMove,
          true
        );
        this.window.removeEventListener(
          "pointerup",
          this.boundGroupDragEnd,
          true
        );
        this.window.removeEventListener(
          "pointercancel",
          this.boundGroupDragEnd,
          true
        );
      }
      this.scheduleRefresh.cancel();
      if (this.hasStorageListener) {
        globalThis.chrome.storage.onChanged.removeListener(
          this.onStorageChanged
        );
      }
      this.container.textContent = "";
      this.container = null;
      this.refs = null;
    }
  };

  // src/assets/icons/icon32.png
  var icon32_default = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAACkUlEQVR4nO3Wy4uWVRwH8M/zvDMpaDcUTYUwqEhBXDghSBikuC/IqEUREf4BLaOghUgbV4ULBZEgaBEJIbZKUohEsYRcWJvIIYO0UfJGjr5y4PcMZ848z/vOgLt5f3A4nMvv8v3dzmFEI1rsVBXrOkZDfdyPeZCMupCV7t9bqCG9AeddZ/UQmSXA1ks5bcBOPIP/cR7fYSqMaLzRoE4ox7ELW/E4/sIP+Clk9jJvNJ6a5dUKq/A5bsVBPv7E2x2oX8YvLTxJwVGszXSUYGettxQCbmO62NuLJ+P+UryPO8WdEsBv2J4pew6fhqdmjKhj8Qp+DsEpFBPYXyTiJZzExWL/q/DGC3gt5DRGTMf6xwhl2jsT3qlKd4yZS2/haoub07iLj1p4HsXXHTz9AJCMrfI41IGolyVIHQjWYw9ewgr8F6gO4WyWXP2MJ9GreBPPB7hJHMPBCF9VWl7NowTHh5w3cnJZVQtfZ4lWWUNqLtWBoCoU5xVR8jR3cgPb5Mw6bENTMpTMvXnI6mxKVTY3cX8MqyPBJrN4NjmS8+Yteh2W4V9c6eBp3ati3ojDUWo3cR2/4kMsjzvjgSyvlvei66USu4G/8S12ZArHYvS6WvjWaJddZXMOzxY8yVPfDOBJ4+MWr6c2P8clT+DLYEr9/wC+wD+ZsITsE7yOD3Ch6Jyp9X6GU9lrmObjeBdvRPlNhddmPFHFIrlnNx7JjHsa3w9B+TteLEC909KmyzHRlgcNNTFLtAT7cLkQkHLkCJ7KAIxl8d2GE/Gq5nwXwsAkty7Lq8nQfkvGroxcWYNr0QH/yJTnH5B8vRmbQmF6nE6HUQ/ls1IP6GiDzmbkVQs0JO/5zWs4jPJv3ny+eCMa0SKjB+fBzHzcM3XmAAAAAElFTkSuQmCC";

  // src/content/panel-template.js
  var WAVE_ICON = `<img class="xla-logo-img" src="${icon32_default}" alt="">`;
  var REFRESH_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M20 11a8 8 0 10-2.3 6.3"/>
    <path d="M20 4v7h-7"/>
  </svg>`;
  var COLLAPSE_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
    <path d="M6 15l6-6 6 6"/>
  </svg>`;
  var EXPAND_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
    <path d="M6 9l6 6 6-6"/>
  </svg>`;
  var CLOSE_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18"/>
  </svg>`;
  var SETTINGS_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>`;
  var STAR_SVG = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.6z"/>
  </svg>`;
  var PANEL_TEMPLATE = `
  <div class="xla-shell" data-theme="dark">
    <div class="xla-launcher xla-mini" data-ref="launcher" role="group" aria-label="\u6CB3\u795E\u4E4B\u773CX\u52A9\u624B\uFF0C\u5DF2\u6536\u8D77" aria-controls="xla-panel" hidden>
      <span class="xla-logo">${WAVE_ICON}</span>
      <span class="xla-mini-title">\u6CB3\u795E\u4E4B\u773CX\u52A9\u624B</span>
      <button class="xla-mini-expand" type="button" data-ref="expand" aria-label="\u5C55\u5F00\u6CB3\u795E\u4E4B\u773CX\u52A9\u624B" title="\u5C55\u5F00">\u5C55\u5F00${EXPAND_SVG}</button>
    </div>
    <section class="xla-panel" id="xla-panel" data-ref="panel" role="dialog" aria-modal="false" aria-label="\u6CB3\u795E\u4E4B\u773CX\u52A9\u624B" hidden>
      <div class="xla-resize-handle" data-ref="resize-handle" role="separator" aria-orientation="vertical" aria-label="\u62D6\u52A8\u8C03\u6574\u9762\u677F\u5BBD\u5EA6" aria-valuemin="${PANEL_MIN_WIDTH}" aria-valuemax="${PANEL_MAX_WIDTH}" aria-valuenow="${PANEL_DEFAULT_WIDTH}" tabindex="0"></div>
      <header class="xla-header" data-ref="header" title="\u62D6\u52A8\u6807\u9898\u680F\u79FB\u52A8\u9762\u677F">
        <div class="xla-brand">
          <span class="xla-logo">${WAVE_ICON}</span>
          <span class="xla-brand-text">\u6CB3\u795E\u4E4B\u773CX\u52A9\u624B</span>
        </div>
        <div class="xla-header-actions">
          <button class="xla-icon-btn" type="button" data-ref="open-settings" aria-label="\u8BBE\u7F6E" title="\u8BBE\u7F6E">${SETTINGS_SVG}</button>
          <button class="xla-icon-btn" type="button" data-ref="refresh-profile" aria-label="\u5237\u65B0\u8D44\u6599" title="\u5237\u65B0\u8D44\u6599">${REFRESH_SVG}</button>
          <button class="xla-icon-btn" type="button" data-ref="collapse" aria-label="\u6536\u8D77\u9762\u677F" title="\u6536\u8D77">${COLLAPSE_SVG}</button>
          <button class="xla-icon-btn" type="button" data-ref="close" aria-label="\u5173\u95ED\u52A9\u624B" title="\u5173\u95ED">${CLOSE_SVG}</button>
        </div>
      </header>
      <nav class="xla-tabs" data-ref="tabs" role="tablist" aria-label="\u9762\u677F\u5185\u5BB9">
        <button class="xla-tab" id="xla-tab-profile" type="button" role="tab" data-ref="tab-profile" aria-selected="true" aria-controls="xla-profile-view">\u52A9\u624B</button>
        <button class="xla-tab" id="xla-tab-notes" type="button" role="tab" data-ref="tab-notes" aria-selected="false" aria-controls="xla-notes-view">\u5907\u6CE8\u5E93</button>
      </nav>
      <div class="xla-profile-view" id="xla-profile-view" data-ref="profile-view" role="tabpanel" aria-labelledby="xla-tab-profile">
      <div class="xla-profile" data-ref="profile">
        <div class="xla-profile-head">
          <div class="xla-avatar" data-ref="avatar" aria-hidden="true">?</div>
          <div class="xla-identity">
            <div class="xla-name" data-ref="display-name"></div>
            <div class="xla-handle" data-ref="handle"></div>
          </div>
        </div>
      </div>
      <div class="xla-body">
        <div class="xla-field-row">
          <label class="xla-label" for="xla-tag-input">\u6807\u7B7E</label>
          <span class="xla-hint">\u56DE\u8F66\u6DFB\u52A0\uFF0C\u6700\u591A ${MAX_TAGS} \u4E2A</span>
        </div>
        <div class="xla-tags" data-ref="tags"></div>
        <div class="xla-tag-row">
          <input class="xla-input" data-ref="tag-input" id="xla-tag-input" type="text" maxlength="${MAX_TAG_LENGTH}" autocomplete="off" placeholder="\u4F8B\u5982\uFF1A\u7814\u7A76\u8005\u3001\u5F00\u53D1\u8005\u3001\u5F85\u6838\u5B9E">
          <button class="xla-btn xla-btn--secondary" type="button" data-ref="add-tag">\u6DFB\u52A0</button>
        </div>
        <div class="xla-inline-error" data-ref="tag-error" role="alert" hidden></div>
        <div class="xla-common-block">
          <div class="xla-field-row">
            <span class="xla-label">\u5E38\u7528\u6807\u7B7E</span>
            <button class="xla-text-btn" type="button" data-ref="edit-common-tags">\u7F16\u8F91</button>
          </div>
          <div class="xla-common-list" data-ref="common-tags"></div>
          <div class="xla-common-edit-row" data-ref="common-tags-edit-row" hidden>
            <input class="xla-input" data-ref="common-tag-input" type="text" maxlength="${MAX_TAG_LENGTH}" autocomplete="off" placeholder="\u6DFB\u52A0\u5E38\u7528\u6807\u7B7E">
            <button class="xla-btn xla-btn--secondary" type="button" data-ref="add-common-tag">\u6DFB\u52A0\u5E38\u7528</button>
          </div>
          <div class="xla-inline-error" data-ref="common-tag-error" role="alert" hidden></div>
        </div>
        <div class="xla-divider"></div>
        <div class="xla-field-row">
          <span class="xla-label">\u6211\u7684\u8BC4\u5206</span>
          <button class="xla-text-btn" type="button" data-ref="clear-rating" hidden>\u6E05\u9664</button>
        </div>
        <div class="xla-stars" data-ref="stars" role="group" aria-label="\u6211\u7684\u8BC4\u5206"></div>
        <div class="xla-field-row xla-field-row--sub">
          <span class="xla-label">\u53EF\u4FE1\u5EA6</span>
          <button class="xla-text-btn" type="button" data-ref="clear-credibility" hidden>\u6E05\u9664</button>
        </div>
        <div class="xla-stars" data-ref="credibility-stars" role="group" aria-label="\u53EF\u4FE1\u5EA6\u8BC4\u5206"></div>
        <div class="xla-divider"></div>
        <div class="xla-field-row">
          <label class="xla-label" for="xla-note-input">\u5907\u6CE8</label>
          <span class="xla-hint" data-ref="note-count">0 / ${MAX_NOTE_LENGTH}</span>
        </div>
        <textarea class="xla-textarea" data-ref="note-input" id="xla-note-input" maxlength="${MAX_NOTE_LENGTH}" rows="3" placeholder="\u65B0\u589E\u4E00\u6761\u5907\u6CE8\uFF0C\u8BB0\u5F55\u5224\u65AD\u3001\u7EBF\u7D22\u6216\u5F85\u9A8C\u8BC1\u4E8B\u9879\u2026"></textarea>
        <div class="xla-save-row">
          <span class="xla-save-status" data-ref="save-status" role="status"></span>
          <div class="xla-note-actions">
            <button class="xla-text-btn" type="button" data-ref="cancel-note-edit" hidden>\u53D6\u6D88\u7F16\u8F91</button>
            <button class="xla-btn xla-btn--primary" type="button" data-ref="save-note">\u6DFB\u52A0\u5907\u6CE8</button>
          </div>
        </div>
        <div class="xla-inline-error" data-ref="note-error" role="alert" hidden></div>
        <div class="xla-notes" data-ref="notes"></div>
      </div>
      <footer class="xla-footer">
        <span class="xla-local-note"><span class="xla-local-dot"></span>\u6570\u636E\u4EC5\u5B58\u672C\u673A</span>
      </footer>
      </div>
      <div class="xla-notes-view" id="xla-notes-view" data-ref="notes-view" role="tabpanel" aria-labelledby="xla-tab-notes" hidden></div>
      <div class="xla-height-resize-handle" data-ref="height-resize-handle" role="separator" aria-orientation="horizontal" aria-label="\u62D6\u52A8\u8C03\u6574\u9762\u677F\u9AD8\u5EA6" title="\u62D6\u52A8\u8C03\u6574\u9AD8\u5EA6" aria-valuemin="${PANEL_MIN_HEIGHT}" aria-valuemax="${PANEL_MAX_HEIGHT}" tabindex="0"></div>
    </section>
  </div>`;

  // src/content/panel.css
  var panel_default = ':host {\n  all: initial;\n  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,\n    "Helvetica Neue", Arial, "Noto Sans SC", "Microsoft YaHei", sans-serif;\n}\n\n.xla-shell {\n  --xla-bg: #0f1419;\n  --xla-bg-elevated: #16181c;\n  --xla-bg-input: #202327;\n  --xla-border: rgba(239, 243, 244, 0.14);\n  --xla-border-strong: rgba(239, 243, 244, 0.26);\n  --xla-text: #e7e9ea;\n  --xla-text-secondary: #8b98a5;\n  --xla-text-muted: #71767b;\n  --xla-accent: #1d9bf0;\n  --xla-accent-hover: #1a8cd8;\n  --xla-accent-soft: rgba(29, 155, 240, 0.14);\n  --xla-danger: #f4212e;\n  --xla-success: #00ba7c;\n  --xla-warning: #ffad1f;\n  --xla-shadow: 0 14px 44px rgba(0, 0, 0, 0.5),\n    0 0 0 1px rgba(255, 255, 255, 0.04);\n  --xla-radius: 16px;\n  color: var(--xla-text);\n  direction: ltr;\n  font-family: inherit;\n  font-size: 14px;\n  line-height: 1.45;\n  text-align: start;\n}\n\n.xla-shell[data-theme="light"] {\n  --xla-bg: #ffffff;\n  --xla-bg-elevated: #f7f9f9;\n  --xla-bg-input: #eff3f4;\n  --xla-border: rgba(15, 20, 25, 0.12);\n  --xla-border-strong: rgba(15, 20, 25, 0.22);\n  --xla-text: #0f1419;\n  --xla-text-secondary: #536471;\n  --xla-text-muted: #536471;\n  --xla-accent: #1d9bf0;\n  --xla-accent-hover: #1a8cd8;\n  --xla-accent-soft: rgba(29, 155, 240, 0.1);\n  --xla-danger: #f4212e;\n  --xla-success: #00875a;\n  --xla-warning: #b26a00;\n  --xla-shadow: 0 14px 36px rgba(15, 20, 25, 0.18),\n    0 0 0 1px rgba(15, 20, 25, 0.06);\n}\n\n.xla-shell,\n.xla-shell *,\n.xla-shell *::before,\n.xla-shell *::after {\n  box-sizing: border-box;\n}\n\n.xla-shell button,\n.xla-shell input,\n.xla-shell textarea {\n  font: inherit;\n}\n\n.xla-panel {\n  position: fixed;\n  top: 16px;\n  right: 16px;\n  z-index: 2147483646;\n  display: flex;\n  flex-direction: column;\n  width: 380px;\n  max-width: calc(100vw - 24px);\n  max-height: calc(100vh - 32px);\n  overflow: hidden;\n  background: var(--xla-bg);\n  color: var(--xla-text);\n  border: 1px solid var(--xla-border);\n  border-radius: var(--xla-radius);\n  box-shadow: var(--xla-shadow);\n  pointer-events: auto;\n  animation: xla-slide-in 180ms ease-out;\n}\n\n.xla-panel[hidden],\n.xla-launcher[hidden] {\n  display: none;\n}\n\n.xla-shell [hidden] {\n  display: none !important;\n}\n\n.xla-resize-handle {\n  position: absolute;\n  top: 0;\n  bottom: 0;\n  left: 0;\n  z-index: 6;\n  width: 10px;\n  cursor: col-resize;\n  touch-action: none;\n}\n\n.xla-resize-handle::after {\n  content: "";\n  position: absolute;\n  top: 50%;\n  left: 2px;\n  width: 2px;\n  height: 34px;\n  border-radius: 2px;\n  background: var(--xla-border-strong);\n  opacity: 0.45;\n  transform: translateY(-50%);\n  transition: opacity 150ms ease, background 150ms ease;\n}\n\n.xla-resize-handle:hover::after,\n.xla-resize-handle:focus-visible::after,\n.xla-panel.is-resizing .xla-resize-handle::after {\n  background: var(--xla-accent);\n  opacity: 1;\n}\n\n.xla-resize-handle:focus-visible {\n  outline: 2px solid var(--xla-accent);\n  outline-offset: -3px;\n}\n\n.xla-panel.is-resizing,\n.xla-panel.is-dragging {\n  user-select: none;\n}\n\n.xla-panel.is-dragging .xla-header,\n.xla-panel.is-dragging {\n  cursor: grabbing;\n}\n\n.xla-height-resize-handle {\n  position: absolute;\n  left: 50%;\n  bottom: 0;\n  z-index: 5;\n  width: 52px;\n  height: 10px;\n  cursor: ns-resize;\n  touch-action: none;\n  transform: translateX(-50%);\n}\n\n.xla-height-resize-handle::after {\n  content: "";\n  position: absolute;\n  left: 50%;\n  bottom: 3px;\n  width: 24px;\n  height: 3px;\n  border-radius: 999px;\n  background: var(--xla-border-strong);\n  opacity: 0.55;\n  transform: translateX(-50%);\n  transition: opacity 150ms ease, background 150ms ease, width 150ms ease;\n}\n\n.xla-height-resize-handle:hover::after,\n.xla-height-resize-handle:focus-visible::after,\n.xla-panel.is-resizing .xla-height-resize-handle::after {\n  width: 32px;\n  background: var(--xla-accent);\n  opacity: 1;\n}\n\n.xla-height-resize-handle:focus-visible {\n  outline: 2px solid var(--xla-accent);\n  outline-offset: -3px;\n}\n\n.xla-panel.is-height-fixed .xla-profile {\n  flex: 0 1 auto;\n  min-height: 80px;\n}\n\n.xla-panel.is-height-fixed .xla-body {\n  min-height: 80px;\n}\n\n.xla-launcher {\n  position: fixed;\n  top: 16px;\n  right: 16px;\n  z-index: 2147483646;\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 8px 6px 8px;\n  border: 1px solid var(--xla-border);\n  border-radius: 12px;\n  background: var(--xla-bg);\n  color: var(--xla-text);\n  box-shadow: var(--xla-shadow);\n  font-size: 12.5px;\n  font-weight: 600;\n  pointer-events: auto;\n  animation: xla-fade-in 160ms ease-out;\n}\n\n.xla-launcher:hover {\n  border-color: var(--xla-accent);\n}\n\n.xla-mini-title {\n  font-size: 12.5px;\n  font-weight: 700;\n  white-space: nowrap;\n}\n\n.xla-mini-expand {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  padding: 4px 8px;\n  border: none;\n  border-radius: 999px;\n  background: var(--xla-accent-soft);\n  color: var(--xla-accent);\n  cursor: pointer;\n  font-size: 11.5px;\n  font-weight: 600;\n  white-space: nowrap;\n}\n\n.xla-mini-expand:hover {\n  background: var(--xla-accent);\n  color: #ffffff;\n}\n\n.xla-mini-expand svg {\n  width: 14px;\n  height: 14px;\n}\n\n.xla-mini-expand:focus-visible,\n.xla-panel :focus-visible {\n  outline: 2px solid var(--xla-accent);\n  outline-offset: 2px;\n}\n\n.xla-logo {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 26px;\n  height: 26px;\n  flex: none;\n}\n\n.xla-logo svg,\n.xla-logo-img {\n  width: 22px;\n  height: 22px;\n  object-fit: contain;\n}\n\n.xla-shell[data-theme="dark"] .xla-logo-img {\n  filter: invert(1);\n}\n\n.xla-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  flex: none;\n  padding: 11px 14px;\n  border-bottom: 1px solid var(--xla-border);\n  cursor: grab;\n  touch-action: none;\n}\n\n.xla-brand {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n  overflow: hidden;\n}\n\n.xla-brand-text {\n  font-size: 14px;\n  font-weight: 700;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.xla-tabs {\n  display: flex;\n  flex: none;\n  align-items: center;\n  gap: 2px;\n  padding: 0 10px;\n  border-bottom: 1px solid var(--xla-border);\n  background: var(--xla-bg);\n}\n\n.xla-tab {\n  padding: 8px 10px 7px;\n  border: none;\n  border-bottom: 2px solid transparent;\n  background: transparent;\n  color: var(--xla-text-secondary);\n  cursor: pointer;\n  font-size: 12.5px;\n  font-weight: 600;\n}\n\n.xla-tab:hover {\n  color: var(--xla-text);\n}\n\n.xla-tab.is-active {\n  border-bottom-color: var(--xla-accent);\n  color: var(--xla-accent);\n}\n\n.xla-header-actions {\n  display: flex;\n  align-items: center;\n  flex: none;\n  gap: 2px;\n}\n\n.xla-icon-btn {\n  display: grid;\n  place-items: center;\n  width: 30px;\n  height: 30px;\n  padding: 0;\n  border: none;\n  border-radius: 999px;\n  background: transparent;\n  color: var(--xla-text-secondary);\n  cursor: pointer;\n}\n\n.xla-icon-btn:hover {\n  background: var(--xla-accent-soft);\n  color: var(--xla-text);\n}\n\n.xla-icon-btn svg {\n  width: 18px;\n  height: 18px;\n}\n\n.xla-profile-view {\n  display: flex;\n  flex: 1 1 auto;\n  flex-direction: column;\n  min-height: 0;\n}\n\n.xla-profile {\n  flex: none;\n  padding: 14px;\n  border-bottom: 1px solid var(--xla-border);\n}\n\n.xla-profile-head {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n\n.xla-avatar {\n  display: grid;\n  place-items: center;\n  width: 44px;\n  height: 44px;\n  flex: none;\n  overflow: hidden;\n  border-radius: 50%;\n  color: #ffffff;\n  font-size: 18px;\n  font-weight: 700;\n  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18);\n}\n\n.xla-avatar-img {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n}\n\n.xla-identity {\n  min-width: 0;\n}\n\n.xla-name {\n  overflow-wrap: anywhere;\n  font-size: 15px;\n  font-weight: 700;\n  line-height: 1.25;\n}\n\n.xla-handle {\n  margin-top: 1px;\n  color: var(--xla-text-secondary);\n  font-size: 12.5px;\n}\n\n.xla-body {\n  flex: 1 1 auto;\n  min-height: clamp(90px, 20vh, 160px);\n  overflow-y: auto;\n  padding: 12px 14px;\n  overscroll-behavior: contain;\n  scrollbar-width: thin;\n  scrollbar-color: var(--xla-border-strong) transparent;\n}\n\n.xla-field-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  margin-bottom: 6px;\n}\n\n.xla-field-row--sub {\n  margin-top: 8px;\n}\n\n.xla-label {\n  color: var(--xla-text);\n  font-size: 12.5px;\n  font-weight: 600;\n}\n\n.xla-hint {\n  color: var(--xla-text-muted);\n  font-size: 11px;\n}\n\n.xla-text-btn {\n  padding: 0;\n  border: none;\n  background: transparent;\n  color: var(--xla-accent);\n  cursor: pointer;\n  font-size: 12px;\n}\n\n.xla-text-btn:hover {\n  text-decoration: underline;\n}\n\n.xla-divider {\n  height: 1px;\n  margin: 12px 0;\n  background: var(--xla-border);\n}\n\n.xla-stars {\n  display: flex;\n  gap: 2px;\n}\n\n.xla-star {\n  display: grid;\n  place-items: center;\n  width: 28px;\n  height: 28px;\n  padding: 0;\n  border: none;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--xla-text-muted);\n  cursor: pointer;\n}\n\n.xla-star:hover {\n  background: var(--xla-accent-soft);\n  color: var(--xla-accent);\n}\n\n.xla-star svg {\n  width: 20px;\n  height: 20px;\n  fill: transparent;\n  stroke: currentColor;\n  stroke-width: 1.6;\n}\n\n.xla-star.is-on {\n  color: #f5b942;\n}\n\n.xla-star.is-on svg {\n  fill: currentColor;\n  stroke: currentColor;\n}\n\n.xla-input,\n.xla-textarea {\n  width: 100%;\n  padding: 8px 10px;\n  border: 1px solid transparent;\n  border-radius: 8px;\n  outline: none;\n  background: var(--xla-bg-input);\n  color: var(--xla-text);\n  font-size: 13px;\n}\n\n.xla-input:focus,\n.xla-textarea:focus {\n  border-color: var(--xla-accent);\n  box-shadow: 0 0 0 2px var(--xla-accent-soft);\n}\n\n.xla-textarea {\n  min-height: 108px;\n  max-height: 260px;\n  line-height: 1.5;\n  resize: vertical;\n}\n\n.xla-tag-row {\n  display: flex;\n  gap: 6px;\n}\n\n.xla-tag-row .xla-input {\n  flex: 1;\n  min-width: 0;\n}\n\n.xla-common-block {\n  margin-top: 8px;\n}\n\n.xla-common-list {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 5px;\n  min-height: 22px;\n}\n\n.xla-common-chip {\n  max-width: 100%;\n  overflow: hidden;\n  padding: 2px 8px;\n  border: 1px dashed var(--xla-border-strong);\n  border-radius: 999px;\n  background: transparent;\n  color: var(--xla-accent);\n  cursor: pointer;\n  font-size: 11px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.xla-common-chip:hover {\n  border-style: solid;\n  background: var(--xla-accent-soft);\n}\n\n.xla-common-edit-row {\n  display: flex;\n  gap: 6px;\n  margin-top: 6px;\n}\n\n.xla-common-edit-row .xla-input {\n  flex: 1;\n  min-width: 0;\n}\n\n.xla-common-edit-row .xla-btn {\n  flex: none;\n}\n\n.xla-tags {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 5px;\n  margin-bottom: 6px;\n}\n\n.xla-empty-inline {\n  color: var(--xla-text-muted);\n  font-size: 11.5px;\n}\n\n.xla-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  max-width: 100%;\n  padding: 2px 4px 2px 8px;\n  border: 1px solid rgba(29, 155, 240, 0.25);\n  border-radius: 999px;\n  background: var(--xla-accent-soft);\n  color: var(--xla-accent);\n  font-size: 11.5px;\n}\n\n.xla-chip span {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.xla-chip button {\n  padding: 2px 3px;\n  border: none;\n  border-radius: 999px;\n  background: transparent;\n  color: inherit;\n  cursor: pointer;\n  line-height: 1;\n}\n\n.xla-chip button:hover {\n  background: rgba(29, 155, 240, 0.18);\n}\n\n.xla-btn {\n  padding: 6px 14px;\n  border: 1px solid transparent;\n  border-radius: 999px;\n  cursor: pointer;\n  font-size: 12.5px;\n  font-weight: 600;\n  white-space: nowrap;\n  transition: background 150ms ease, border-color 150ms ease, color 150ms ease;\n}\n\n.xla-btn:disabled {\n  cursor: not-allowed;\n  opacity: 0.5;\n}\n\n.xla-btn--primary {\n  background: var(--xla-accent);\n  color: #ffffff;\n}\n\n.xla-btn--primary:hover:not(:disabled) {\n  background: var(--xla-accent-hover);\n}\n\n.xla-btn--secondary {\n  border-color: var(--xla-border-strong);\n  background: transparent;\n  color: var(--xla-text);\n}\n\n.xla-btn--secondary:hover:not(:disabled) {\n  border-color: var(--xla-text-muted);\n  background: var(--xla-bg-elevated);\n}\n\n.xla-save-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  margin-top: 8px;\n}\n\n.xla-note-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex: none;\n}\n\n.xla-danger-text {\n  color: var(--xla-danger);\n}\n\n.xla-notes {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  max-height: 360px;\n  margin-top: 10px;\n  overflow-y: auto;\n  scrollbar-width: thin;\n  scrollbar-color: var(--xla-border-strong) transparent;\n}\n\n.xla-note-item {\n  padding: 9px 10px;\n  border: 1px solid var(--xla-border);\n  border-radius: 8px;\n  background: var(--xla-bg-elevated);\n}\n\n.xla-note-item.is-editing {\n  border-color: var(--xla-accent);\n}\n\n.xla-note-text {\n  margin: 0;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n  color: var(--xla-text);\n  font-size: 12.5px;\n  line-height: 1.45;\n}\n\n.xla-note-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  margin-top: 7px;\n}\n\n.xla-note-time {\n  min-width: 0;\n  color: var(--xla-text-muted);\n  font-size: 10.5px;\n  overflow-wrap: anywhere;\n}\n\n.xla-save-status {\n  min-height: 16px;\n  color: var(--xla-text-muted);\n  font-size: 11px;\n  overflow-wrap: anywhere;\n}\n\n.xla-save-status.is-error {\n  color: var(--xla-danger);\n}\n\n.xla-save-status.is-saving {\n  color: var(--xla-warning);\n}\n\n.xla-save-status.is-saved {\n  color: var(--xla-success);\n}\n\n.xla-inline-error {\n  margin-top: 4px;\n  color: var(--xla-danger);\n  font-size: 11px;\n}\n\n.xla-footer {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  flex: none;\n  padding: 8px 14px;\n  border-top: 1px solid var(--xla-border);\n  color: var(--xla-text-muted);\n  font-size: 11px;\n}\n\n.xla-local-note {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.xla-local-dot {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: var(--xla-success);\n}\n\n.xla-body::-webkit-scrollbar {\n  width: 8px;\n}\n\n.xla-body::-webkit-scrollbar-thumb {\n  border: 2px solid transparent;\n  border-radius: 999px;\n  background: var(--xla-border-strong);\n  background-clip: padding-box;\n}\n\n.xla-body::-webkit-scrollbar-track {\n  background: transparent;\n}\n\n@keyframes xla-slide-in {\n  from {\n    opacity: 0;\n    transform: translateY(-6px) scale(0.985);\n  }\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n\n@keyframes xla-fade-in {\n  from {\n    opacity: 0;\n    transform: translateY(4px);\n  }\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n\n@media (max-width: 520px) {\n  .xla-panel {\n    top: 8px;\n    right: 8px;\n    max-width: calc(100vw - 16px);\n    max-height: calc(100vh - 16px);\n  }\n\n  .xla-launcher {\n    top: 8px;\n    right: 8px;\n  }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .xla-panel,\n  .xla-launcher {\n    animation: none;\n  }\n}\n';

  // src/content/notes-library.css
  var notes_library_default = '.xla-notes-view {\n  display: flex;\n  flex: 1 1 auto;\n  flex-direction: column;\n  min-height: 0;\n}\n\n.xla-notes-tools {\n  display: flex;\n  flex: none;\n  flex-direction: column;\n  gap: 7px;\n  padding: 12px 14px 10px;\n  border-bottom: 1px solid var(--xla-border);\n}\n\n.xla-notes-search {\n  width: 100%;\n}\n\n.xla-notes-meta {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  flex-wrap: wrap;\n  gap: 4px 8px;\n  min-height: 16px;\n}\n\n.xla-notes-summary {\n  flex: 1 1 120px;\n  min-width: 0;\n  min-height: 16px;\n  color: var(--xla-text-muted);\n  font-size: 11px;\n}\n\n.xla-notes-actions {\n  display: flex;\n  flex: none;\n  align-items: center;\n  gap: 4px;\n  margin-left: auto;\n}\n\n.xla-notes-sync,\n.xla-notes-refresh {\n  flex: none;\n  padding: 2px 4px;\n  color: var(--xla-accent);\n  font-size: 11px;\n  cursor: pointer;\n}\n\n.xla-notes-sync[disabled],\n.xla-notes-refresh[disabled] {\n  color: var(--xla-text-muted);\n  cursor: default;\n  opacity: 0.75;\n}\n\n.xla-notes-sync-status {\n  color: var(--xla-text-secondary);\n  font-size: 10.5px;\n  line-height: 1.4;\n  overflow-wrap: anywhere;\n}\n\n.xla-notes-sync-status.is-error {\n  color: var(--xla-danger);\n}\n\n.xla-notes-body {\n  flex: 1 1 auto;\n  padding: 10px 12px 12px;\n}\n\n.xla-notes-groups {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n\n.xla-notes-group {\n  overflow: hidden;\n  border: 1px solid var(--xla-border);\n  border-radius: 10px;\n  background: var(--xla-bg-elevated);\n}\n\n.xla-notes-group.is-dragging {\n  opacity: 0.55;\n  border-color: var(--xla-accent);\n  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.16);\n}\n\n.xla-notes-body.is-group-dragging {\n  cursor: grabbing;\n  user-select: none;\n}\n\n.xla-group-head-row {\n  display: flex;\n  align-items: stretch;\n}\n\n.xla-group-drag {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 24px;\n  flex: none;\n  color: var(--xla-text-muted);\n  cursor: grab;\n  font-size: 10px;\n  letter-spacing: -3px;\n  line-height: 1;\n  touch-action: none;\n  user-select: none;\n}\n\n.xla-group-drag:hover {\n  color: var(--xla-text);\n  background: var(--xla-accent-soft);\n}\n\n.xla-group-drag:focus-visible {\n  outline: 2px solid var(--xla-accent);\n  outline-offset: -2px;\n  border-radius: 4px;\n}\n\n.xla-group-drag.is-disabled {\n  cursor: default;\n  opacity: 0.35;\n}\n\n.xla-group-drag.is-disabled:hover {\n  color: var(--xla-text-muted);\n  background: transparent;\n}\n\n.xla-group-header {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex: 1;\n  min-width: 0;\n  padding: 9px 10px;\n  border: none;\n  background: transparent;\n  color: var(--xla-text);\n  cursor: pointer;\n  font-size: 12.5px;\n  text-align: left;\n}\n\n.xla-group-header:hover {\n  background: var(--xla-accent-soft);\n}\n\n.xla-group-chevron {\n  width: 12px;\n  flex: none;\n  color: var(--xla-text-muted);\n  font-size: 11px;\n  text-align: center;\n  transition: transform 120ms ease;\n}\n\n.xla-group-header[aria-expanded="false"] .xla-group-chevron {\n  transform: rotate(-90deg);\n}\n\n.xla-group-name {\n  flex: 1;\n  min-width: 0;\n  overflow-wrap: anywhere;\n  font-weight: 600;\n}\n\n.xla-group-count {\n  flex: none;\n  color: var(--xla-text-muted);\n  font-size: 11px;\n}\n\n.xla-group-body {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 0 10px 10px;\n}\n\n.xla-library-user {\n  display: block;\n  padding: 10px;\n  border: 1px solid var(--xla-border);\n  border-radius: 9px;\n  background: var(--xla-bg);\n  color: inherit;\n  cursor: pointer;\n  text-decoration: none;\n}\n\n.xla-library-user:hover {\n  border-color: var(--xla-accent);\n  background: var(--xla-bg-elevated);\n}\n\n.xla-library-user:focus-visible {\n  outline: 2px solid var(--xla-accent);\n  outline-offset: 1px;\n}\n\n.xla-library-user-head {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n\n.xla-library-avatar {\n  display: grid;\n  place-items: center;\n  width: 32px;\n  height: 32px;\n  flex: none;\n  overflow: hidden;\n  border-radius: 50%;\n  color: #ffffff;\n  font-size: 12.5px;\n  font-weight: 700;\n}\n\n.xla-library-identity {\n  flex: 1;\n  min-width: 0;\n}\n\n.xla-library-name {\n  overflow-wrap: anywhere;\n  font-size: 12.5px;\n  font-weight: 700;\n  line-height: 1.3;\n}\n\n.xla-library-handle {\n  margin-top: 1px;\n  color: var(--xla-text-muted);\n  font-size: 11px;\n  overflow-wrap: anywhere;\n}\n\n.xla-library-scores {\n  display: flex;\n  flex: none;\n  flex-direction: column;\n  align-items: flex-end;\n  gap: 2px;\n}\n\n.xla-library-score {\n  color: var(--xla-text-secondary);\n  font-size: 10.5px;\n  white-space: nowrap;\n}\n\n.xla-library-notes {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  margin-top: 8px;\n}\n\n.xla-library-note-text {\n  margin: 0;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n  font-size: 11.5px;\n  line-height: 1.45;\n}\n\n.xla-library-note-time {\n  display: block;\n  margin-top: 2px;\n  color: var(--xla-text-muted);\n  font-size: 10px;\n}\n\n.xla-library-empty {\n  margin: 0;\n  color: var(--xla-text-muted);\n  font-size: 11.5px;\n}\n\n.xla-notes-empty {\n  padding: 24px 8px;\n  color: var(--xla-text-muted);\n  font-size: 12px;\n  text-align: center;\n}\n';

  // src/content/panel.js
  var STAR_FIELDS = {
    rating: {
      containerRef: "stars",
      hoverKey: "hoverRating",
      clearRef: "clear-rating"
    },
    credibility: {
      containerRef: "credibility-stars",
      hoverKey: "hoverCredibility",
      clearRef: "clear-credibility"
    }
  };
  var AssistantPanel = class {
    constructor({
      document: doc,
      handle = "",
      profile = null,
      record = null,
      settings,
      mode = "profile",
      isOpen = true,
      isClosed = false,
      onVisibilityChange,
      onRefreshProfile,
      onRecordChange
    }) {
      this.doc = doc;
      this.window = doc.defaultView;
      this.handle = normalizeHandle(handle);
      this.profile = profile || null;
      this.settings = sanitizeSettings(settings);
      this.panelWidth = this.settings.panelWidth;
      this.panelHeight = this.settings.panelHeight;
      this.panelRight = this.settings.panelRight;
      this.panelTop = this.settings.panelTop;
      this.profileAvailable = Boolean(this.handle);
      this.notesOnly = !this.profileAvailable;
      this.mode = this.notesOnly ? "notes" : mode === "notes" ? "notes" : "profile";
      this.isOpen = Boolean(isOpen);
      this.isClosed = Boolean(isClosed);
      this.onVisibilityChange = onVisibilityChange;
      this.onRefreshProfile = onRefreshProfile;
      this.onRecordChange = onRecordChange;
      this.profileKey = this.profileAvailable ? profileStorageKey(this.handle) : null;
      const sanitizedRecord = record ? sanitizeProfileRecord(record, this.handle) : null;
      this.record = sanitizedRecord || emptyProfileRecord(this.handle, this.profile?.displayName || "");
      this.hasStoredRecord = Boolean(sanitizedRecord);
      this.lastSavedAt = sanitizedRecord?.updatedAt || 0;
      this.pendingFields = /* @__PURE__ */ new Set();
      this.dirty = false;
      this.saving = false;
      this.saveFailed = false;
      this.saveStatus = null;
      this.destroyed = false;
      this.tagComposing = false;
      this.commonTagComposing = false;
      this.hoverRating = 0;
      this.hoverCredibility = 0;
      this.commonTags = this.settings.commonTags || [];
      this.editingCommonTags = false;
      this.editingNoteId = null;
      this.resizing = false;
      this.resizeStartX = 0;
      this.resizeStartWidth = 0;
      this.resizeChanged = false;
      this.heightResizing = false;
      this.heightResizeStartY = 0;
      this.heightResizeStartHeight = 0;
      this.heightResizeChanged = false;
      this.dragging = false;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.dragStartRight = 0;
      this.dragStartTop = 0;
      this.dragChanged = false;
      this.heightCaptureTimer = null;
      this.capturingHeight = false;
      this.notesView = null;
      this.createDom();
      this.notesView = new NotesLibraryView({
        document: doc,
        container: this.refs["notes-view"],
        settings: this.settings,
        onReady: () => this.scheduleHeightCapture()
      });
      this.bindEvents();
      this.renderInitial();
      this.scheduleHeightCapture();
    }
    createDom() {
      const existing = this.doc.getElementById("xla-host");
      if (existing) existing.remove();
      const host = this.doc.createElement("div");
      host.id = "xla-host";
      host.style.cssText = "all: initial; position: fixed; z-index: 2147483646; top: 0; left: 0; width: 0; height: 0; pointer-events: none;";
      const shadow = host.attachShadow({ mode: "open" });
      const style = this.doc.createElement("style");
      style.textContent = panel_default;
      shadow.appendChild(style);
      const notesStyle = this.doc.createElement("style");
      notesStyle.textContent = notes_library_default;
      shadow.appendChild(notesStyle);
      const template = this.doc.createElement("template");
      template.innerHTML = PANEL_TEMPLATE;
      const shell = template.content.firstElementChild;
      shadow.appendChild(shell);
      (this.doc.body || this.doc.documentElement).appendChild(host);
      this.host = host;
      this.shadow = shadow;
      this.shell = shell;
      this.refs = {};
      for (const element of shell.querySelectorAll("[data-ref]")) {
        this.refs[element.getAttribute("data-ref")] = element;
      }
    }
    bindEvents() {
      this.refs.launcher.addEventListener("click", (event) => {
        if (event.target.closest?.("button")) return;
        this.reopen();
      });
      this.refs.expand.addEventListener("click", () => this.reopen());
      this.refs.collapse.addEventListener("click", () => this.collapse());
      this.refs.close.addEventListener("click", () => this.close());
      this.refs["refresh-profile"].addEventListener("click", () => {
        this.refreshActiveView();
      });
      this.refs["open-settings"].addEventListener("click", () => {
        void openSettingsPage();
      });
      this.refs["tab-profile"].addEventListener("click", () => {
        void this.captureSharedHeight();
        this.setMode("profile");
      });
      this.refs["tab-notes"].addEventListener("click", () => {
        void this.captureSharedHeight();
        this.setMode("notes");
      });
      this.refs["clear-rating"].addEventListener(
        "click",
        () => this.setStarValue("rating", 0)
      );
      this.bindStarEvents(this.refs.stars, "rating");
      this.refs["clear-credibility"].addEventListener(
        "click",
        () => this.setStarValue("credibility", 0)
      );
      this.bindStarEvents(this.refs["credibility-stars"], "credibility");
      this.refs["add-tag"].addEventListener("click", () => this.addTagsFromInput());
      this.refs["tag-input"].addEventListener("keydown", (event) => {
        if (event.isComposing || this.tagComposing) return;
        if (event.key === "Enter" || event.key === "," || event.key === "\uFF0C") {
          event.preventDefault();
          this.addTagsFromInput();
        }
      });
      this.refs["tag-input"].addEventListener("compositionstart", () => {
        this.tagComposing = true;
      });
      this.refs["tag-input"].addEventListener("compositionend", () => {
        this.tagComposing = false;
      });
      this.refs["edit-common-tags"].addEventListener(
        "click",
        () => this.toggleCommonEditing()
      );
      this.refs["add-common-tag"].addEventListener("click", () => {
        void this.addCommonFromInput();
      });
      this.refs["common-tag-input"].addEventListener("keydown", (event) => {
        if (event.isComposing || this.commonTagComposing) return;
        if (event.key === "Enter" || event.key === "," || event.key === "\uFF0C") {
          event.preventDefault();
          void this.addCommonFromInput();
        }
      });
      this.refs["common-tag-input"].addEventListener("compositionstart", () => {
        this.commonTagComposing = true;
      });
      this.refs["common-tag-input"].addEventListener("compositionend", () => {
        this.commonTagComposing = false;
      });
      this.refs["note-input"].addEventListener(
        "input",
        () => this.updateNoteComposerCount()
      );
      this.refs["save-note"].addEventListener("click", () => {
        void this.submitNote();
      });
      this.refs["cancel-note-edit"].addEventListener(
        "click",
        () => this.cancelNoteEdit()
      );
      this.boundResizeMove = (event) => this.handleResizeMove(event);
      this.boundResizeEnd = (event) => this.handleResizeEnd(event);
      this.refs["resize-handle"].addEventListener(
        "pointerdown",
        (event) => this.handleResizeStart(event)
      );
      this.refs["resize-handle"].addEventListener(
        "keydown",
        (event) => this.handleResizeKey(event)
      );
      this.boundHeightResizeMove = (event) => this.handleHeightResizeMove(event);
      this.boundHeightResizeEnd = (event) => this.handleHeightResizeEnd(event);
      this.refs["height-resize-handle"].addEventListener(
        "pointerdown",
        (event) => this.handleHeightResizeStart(event)
      );
      this.refs["height-resize-handle"].addEventListener(
        "keydown",
        (event) => this.handleHeightResizeKey(event)
      );
      this.boundDragMove = (event) => this.handleDragMove(event);
      this.boundDragEnd = (event) => this.handleDragEnd(event);
      this.refs.header.addEventListener(
        "pointerdown",
        (event) => this.handleDragStart(event)
      );
      this.boundWindowResize = () => {
        if (this.dragging || this.resizing || this.heightResizing) return;
        this.applyWidth(this.panelWidth);
        this.applyHeight(this.panelHeight);
        this.applyPosition(this.panelRight, this.panelTop);
      };
      this.window.addEventListener("resize", this.boundWindowResize);
      for (const eventName of [
        "keydown",
        "keyup",
        "keypress",
        "input",
        "click",
        "pointerdown",
        "mousedown",
        "focusin",
        "compositionstart",
        "compositionend"
      ]) {
        this.host.addEventListener(eventName, (event) => {
          event.stopPropagation();
        });
      }
      this.onStorageChanged = (changes, areaName) => {
        if (areaName !== "local") return;
        if (changes[SETTINGS_KEY]) {
          const nextSettings = sanitizeSettings(
            changes[SETTINGS_KEY].newValue || {}
          );
          this.settings = nextSettings;
          this.commonTags = nextSettings.commonTags || [];
          if (!this.resizing) this.panelWidth = nextSettings.panelWidth;
          if (!this.heightResizing) this.panelHeight = nextSettings.panelHeight;
          if (!this.dragging) {
            this.panelRight = nextSettings.panelRight;
            this.panelTop = nextSettings.panelTop;
          }
          if (!this.resizing) this.applyWidth(this.panelWidth);
          if (!this.heightResizing) this.applyHeight(this.panelHeight);
          if (!this.dragging) {
            this.applyPosition(this.panelRight, this.panelTop);
          }
          if (nextSettings.panelHeight === 0 && !this.heightResizing) {
            this.scheduleHeightCapture();
          }
          this.notesView?.applySettings(this.settings);
          if (this.profileAvailable) this.renderCommonTags();
        }
        const profileChange = this.profileKey ? changes[this.profileKey] : null;
        if (profileChange) {
          const nextRecord = profileChange.newValue ? sanitizeProfileRecord(profileChange.newValue, this.handle) : null;
          this.applyExternalRecord(nextRecord);
        }
      };
      chrome.storage.onChanged.addListener(this.onStorageChanged);
    }
    renderInitial() {
      if (this.profileAvailable) {
        this.renderProfile();
        this.renderTags();
        this.renderCommonTags();
        this.renderStars();
        this.updateStarControls();
        this.updateNoteComposerCount();
        this.renderNotes();
        this.renderSaveStatus();
      }
      this.setMode(this.mode);
      this.setOpen(this.isOpen, { silent: true });
    }
    setMode(nextMode) {
      const mode = nextMode === "profile" && this.profileAvailable ? "profile" : "notes";
      this.mode = mode;
      const profileActive = mode === "profile";
      this.refs["tab-profile"].hidden = !this.profileAvailable;
      this.refs["tab-notes"].hidden = false;
      this.refs["tab-profile"].classList.toggle("is-active", profileActive);
      this.refs["tab-notes"].classList.toggle("is-active", !profileActive);
      this.refs["tab-profile"].setAttribute(
        "aria-selected",
        String(profileActive)
      );
      this.refs["tab-notes"].setAttribute(
        "aria-selected",
        String(!profileActive)
      );
      this.refs["tab-profile"].tabIndex = profileActive ? 0 : -1;
      this.refs["tab-notes"].tabIndex = profileActive ? -1 : 0;
      this.refs["profile-view"].hidden = !profileActive;
      this.refs["notes-view"].hidden = profileActive;
      this.refs["refresh-profile"].title = profileActive ? "\u5237\u65B0\u8D44\u6599" : "\u5237\u65B0\u5907\u6CE8\u5E93";
      this.refs["refresh-profile"].setAttribute(
        "aria-label",
        profileActive ? "\u5237\u65B0\u8D44\u6599" : "\u5237\u65B0\u5907\u6CE8\u5E93"
      );
      this.applyWidth(this.panelWidth);
      this.applyHeight(this.panelHeight);
      this.applyPosition(this.panelRight, this.panelTop);
    }
    refreshActiveView() {
      if (this.mode === "notes") {
        void this.notesView?.refresh();
        return;
      }
      void this.refreshProfileFromPage();
    }
    scheduleHeightCapture() {
      if (this.panelHeight > 0 || this.heightCaptureTimer || this.destroyed) {
        return;
      }
      this.heightCaptureTimer = this.window.setTimeout(() => {
        this.heightCaptureTimer = null;
        void this.captureSharedHeight();
      }, 0);
    }
    async captureSharedHeight() {
      if (this.destroyed || this.panelHeight > 0 || this.capturingHeight || !this.isOpen || this.isClosed || this.refs.panel.hidden) {
        return;
      }
      if (this.mode === "notes" && !this.notesView?.ready) return;
      const rect = this.refs.panel.getBoundingClientRect();
      if (!rect || rect.height < PANEL_MIN_HEIGHT) return;
      const next = clamp(
        Math.round(rect.height),
        PANEL_MIN_HEIGHT,
        PANEL_MAX_HEIGHT
      );
      this.capturingHeight = true;
      this.panelHeight = next;
      this.applyHeight(next);
      const lockedHeight = this.panelHeight;
      this.settings = sanitizeSettings({
        ...this.settings,
        panelWidth: this.panelWidth,
        panelHeight: lockedHeight,
        panelRight: this.panelRight,
        panelTop: this.panelTop,
        geometryShared: true
      });
      try {
        await saveSettings({
          geometryShared: true,
          panelWidth: this.panelWidth,
          panelHeight: lockedHeight,
          panelRight: this.panelRight,
          panelTop: this.panelTop
        });
      } catch {
      } finally {
        this.capturingHeight = false;
      }
    }
    setTheme(theme) {
      this.shell.setAttribute(
        "data-theme",
        theme === "light" ? "light" : "dark"
      );
    }
    getResponsiveMargin() {
      return (this.window?.innerWidth || 1024) <= 520 ? PANEL_MIN_EDGE : PANEL_EDGE_MARGIN;
    }
    getEffectiveRight() {
      return Number.isFinite(this.panelRight) ? this.panelRight : this.getResponsiveMargin();
    }
    getEffectiveTop() {
      return Number.isFinite(this.panelTop) ? this.panelTop : this.getResponsiveMargin();
    }
    applyPosition(right = this.getEffectiveRight(), top = this.getEffectiveTop()) {
      if (!this.refs?.panel) return;
      const viewportWidth = this.window?.innerWidth || 1024;
      const viewportHeight = this.window?.innerHeight || 800;
      const rect = this.refs.panel.getBoundingClientRect();
      const panelHeight = rect.height || this.panelHeight || 0;
      const maxRight = Math.max(
        PANEL_MIN_EDGE,
        viewportWidth - this.panelWidth - PANEL_MIN_EDGE
      );
      const maxTop = Math.max(
        PANEL_MIN_EDGE,
        viewportHeight - panelHeight - PANEL_MIN_EDGE
      );
      const requestedRight = right === null || right === void 0 || right === "" ? NaN : Number(right);
      const requestedTop = top === null || top === void 0 || top === "" ? NaN : Number(top);
      const nextRight = clamp(
        Number.isFinite(requestedRight) ? requestedRight : this.getResponsiveMargin(),
        PANEL_MIN_EDGE,
        maxRight
      );
      const nextTop = clamp(
        Number.isFinite(requestedTop) ? requestedTop : this.getResponsiveMargin(),
        PANEL_MIN_EDGE,
        maxTop
      );
      this.panelRight = nextRight;
      this.panelTop = nextTop;
      this.refs.panel.style.right = `${nextRight}px`;
      this.refs.panel.style.top = `${nextTop}px`;
    }
    applyWidth(width) {
      const effectiveRight = this.getEffectiveRight();
      const availableWidth = Math.max(
        PANEL_MIN_WIDTH,
        (this.window?.innerWidth || 1024) - effectiveRight - PANEL_MIN_EDGE
      );
      const viewportMax = Math.max(
        PANEL_MIN_WIDTH,
        Math.min(PANEL_MAX_WIDTH, availableWidth)
      );
      const next = clamp(
        Math.round(Number(width) || PANEL_DEFAULT_WIDTH),
        PANEL_MIN_WIDTH,
        viewportMax
      );
      this.panelWidth = next;
      if (this.refs?.panel) {
        this.refs.panel.style.width = `${next}px`;
      }
      if (this.refs?.["resize-handle"]) {
        this.refs["resize-handle"].setAttribute("aria-valuenow", String(next));
      }
    }
    handleResizeStart(event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      this.resizing = true;
      this.resizeStartX = event.clientX;
      this.resizeStartWidth = this.panelWidth;
      this.resizeChanged = false;
      this.refs.panel.classList.add("is-resizing");
      this.window.addEventListener("pointermove", this.boundResizeMove, true);
      this.window.addEventListener("pointerup", this.boundResizeEnd, true);
      this.window.addEventListener("pointercancel", this.boundResizeEnd, true);
    }
    handleResizeMove(event) {
      if (!this.resizing) return;
      event.preventDefault();
      const delta = this.resizeStartX - event.clientX;
      this.applyWidth(this.resizeStartWidth + delta);
      if (this.panelWidth !== this.resizeStartWidth) {
        this.resizeChanged = true;
      }
    }
    handleResizeEnd(event) {
      if (!this.resizing) return;
      event.preventDefault();
      this.resizing = false;
      this.refs.panel.classList.remove("is-resizing");
      this.window.removeEventListener("pointermove", this.boundResizeMove, true);
      this.window.removeEventListener("pointerup", this.boundResizeEnd, true);
      this.window.removeEventListener("pointercancel", this.boundResizeEnd, true);
      if (this.resizeChanged) {
        const value = this.panelWidth;
        this.settings = sanitizeSettings({
          ...this.settings,
          panelWidth: value
        });
        void saveSettings({ panelWidth: value }).catch(() => {
        });
      }
      this.resizeChanged = false;
    }
    handleResizeKey(event) {
      const current = this.panelWidth;
      let next = null;
      if (event.key === "ArrowLeft") next = current + 20;
      if (event.key === "ArrowRight") next = current - 20;
      if (next === null) return;
      event.preventDefault();
      event.stopPropagation();
      this.applyWidth(next);
      const value = this.panelWidth;
      this.settings = sanitizeSettings({
        ...this.settings,
        panelWidth: value
      });
      void saveSettings({ panelWidth: value }).catch(() => {
      });
    }
    handleDragStart(event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (event.target.closest?.(
        'button, a, input, textarea, [role="button"]'
      )) {
        return;
      }
      if (this.resizing || this.heightResizing || this.dragging) return;
      event.preventDefault();
      event.stopPropagation();
      this.dragging = true;
      this.dragStartX = event.clientX;
      this.dragStartY = event.clientY;
      this.dragStartRight = this.getEffectiveRight();
      this.dragStartTop = this.getEffectiveTop();
      this.dragChanged = false;
      this.refs.panel.classList.add("is-dragging");
      this.window.addEventListener("pointermove", this.boundDragMove, true);
      this.window.addEventListener("pointerup", this.boundDragEnd, true);
      this.window.addEventListener("pointercancel", this.boundDragEnd, true);
    }
    handleDragMove(event) {
      if (!this.dragging) return;
      event.preventDefault();
      const nextRight = this.dragStartRight - (event.clientX - this.dragStartX);
      const nextTop = this.dragStartTop + (event.clientY - this.dragStartY);
      this.applyPosition(nextRight, nextTop);
      if (this.panelRight !== this.dragStartRight || this.panelTop !== this.dragStartTop) {
        this.dragChanged = true;
      }
    }
    handleDragEnd(event) {
      if (!this.dragging) return;
      event.preventDefault();
      this.dragging = false;
      this.refs.panel.classList.remove("is-dragging");
      this.window.removeEventListener("pointermove", this.boundDragMove, true);
      this.window.removeEventListener("pointerup", this.boundDragEnd, true);
      this.window.removeEventListener("pointercancel", this.boundDragEnd, true);
      if (this.dragChanged) {
        const right = this.panelRight;
        const top = this.panelTop;
        this.settings = sanitizeSettings({
          ...this.settings,
          panelRight: right,
          panelTop: top
        });
        void saveSettings({ panelRight: right, panelTop: top }).catch(
          () => {
          }
        );
      }
      this.dragChanged = false;
    }
    applyHeight(height) {
      if (!this.refs?.panel) return;
      const handle = this.refs["height-resize-handle"];
      const value = Number(height);
      if (!Number.isFinite(value) || value <= 0) {
        this.panelHeight = 0;
        this.refs.panel.style.height = "";
        this.refs.panel.classList.remove("is-height-fixed");
        if (handle) {
          handle.removeAttribute("aria-valuenow");
          handle.setAttribute("aria-valuetext", "\u81EA\u52A8");
        }
        return;
      }
      const viewportHeight = this.window?.innerHeight || 800;
      const rectTop = this.refs.panel.getBoundingClientRect().top;
      const thisTop = this.panelTop;
      const topOffset = Number.isFinite(thisTop) ? thisTop : Number.isFinite(rectTop) && rectTop > 0 ? rectTop : PANEL_EDGE_MARGIN;
      const maxHeight = Math.max(
        PANEL_MIN_HEIGHT,
        Math.min(PANEL_MAX_HEIGHT, viewportHeight - topOffset - 16)
      );
      const next = clamp(Math.round(value), PANEL_MIN_HEIGHT, maxHeight);
      this.panelHeight = next;
      this.refs.panel.style.height = `${next}px`;
      this.refs.panel.classList.add("is-height-fixed");
      if (handle) {
        handle.setAttribute("aria-valuenow", String(next));
        handle.setAttribute("aria-valuetext", `${next}px`);
        handle.setAttribute("aria-valuemax", String(maxHeight));
      }
    }
    handleHeightResizeStart(event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      this.heightResizing = true;
      this.heightResizeStartY = event.clientY;
      const currentHeight = this.refs.panel.getBoundingClientRect().height;
      this.heightResizeStartHeight = this.panelHeight || currentHeight || 360;
      this.heightResizeChanged = false;
      this.refs.panel.classList.add("is-resizing");
      this.window.addEventListener(
        "pointermove",
        this.boundHeightResizeMove,
        true
      );
      this.window.addEventListener(
        "pointerup",
        this.boundHeightResizeEnd,
        true
      );
      this.window.addEventListener(
        "pointercancel",
        this.boundHeightResizeEnd,
        true
      );
    }
    handleHeightResizeMove(event) {
      if (!this.heightResizing) return;
      event.preventDefault();
      const delta = event.clientY - this.heightResizeStartY;
      if (delta === 0) return;
      this.applyHeight(this.heightResizeStartHeight + delta);
      if (this.panelHeight !== this.heightResizeStartHeight) {
        this.heightResizeChanged = true;
      }
    }
    handleHeightResizeEnd(event) {
      if (!this.heightResizing) return;
      event.preventDefault();
      this.heightResizing = false;
      this.refs.panel.classList.remove("is-resizing");
      this.window.removeEventListener(
        "pointermove",
        this.boundHeightResizeMove,
        true
      );
      this.window.removeEventListener(
        "pointerup",
        this.boundHeightResizeEnd,
        true
      );
      this.window.removeEventListener(
        "pointercancel",
        this.boundHeightResizeEnd,
        true
      );
      if (this.heightResizeChanged) {
        const value = this.panelHeight;
        this.settings = sanitizeSettings({
          ...this.settings,
          panelHeight: value
        });
        void saveSettings({ panelHeight: value }).catch(() => {
        });
      }
      this.heightResizeChanged = false;
    }
    handleHeightResizeKey(event) {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      event.preventDefault();
      event.stopPropagation();
      const current = this.panelHeight || Math.round(this.refs.panel.getBoundingClientRect().height) || 360;
      const next = current + (event.key === "ArrowUp" ? 20 : -20);
      this.applyHeight(next);
      const value = this.panelHeight;
      this.settings = sanitizeSettings({
        ...this.settings,
        panelHeight: value
      });
      void saveSettings({ panelHeight: value }).catch(() => {
      });
    }
    updateVisibility() {
      this.refs.panel.hidden = !this.isOpen;
      this.refs.launcher.hidden = this.isOpen || this.isClosed;
    }
    setOpen(open, { silent = false } = {}) {
      this.isOpen = Boolean(open);
      if (this.isOpen) this.isClosed = false;
      this.updateVisibility();
      if (this.isOpen) {
        this.applyPosition();
        this.scheduleHeightCapture();
      }
      if (!silent) {
        if (!this.isOpen) void this.flushSave();
        this.onVisibilityChange?.(this.isOpen, this.isClosed);
      }
    }
    collapse() {
      this.isClosed = false;
      this.setOpen(false);
    }
    close() {
      this.isClosed = true;
      this.setOpen(false);
    }
    reopen() {
      this.isClosed = false;
      this.setOpen(true);
    }
    renderProfile() {
      const profile = this.profile || {};
      const displayName = profile.displayName || this.record.displayName || profile.handleDisplay || this.handle;
      const handleDisplay = profile.handleDisplay || this.record.handleDisplay || this.handle;
      this.refs["display-name"].textContent = displayName;
      this.refs.handle.textContent = `@${handleDisplay}`;
      renderAvatar(this.doc, this.refs.avatar, {
        displayName,
        handleDisplay,
        handle: this.handle,
        avatarUrl: profile.avatarUrl || this.record.avatarUrl || ""
      });
    }
    updateProfile(profile) {
      if (!profile) return;
      if (profile.handle && normalizeHandle(profile.handle) !== this.handle) {
        return;
      }
      this.profile = profile;
      this.record.handleDisplay = profile.handleDisplay || this.record.handleDisplay || this.handle;
      if (profile.displayName && normalizeHandle(profile.displayName) !== this.handle) {
        this.record.displayName = profile.displayName;
      }
      if (profile.avatarUrl) this.record.avatarUrl = profile.avatarUrl;
      this.renderProfile();
    }
    async refreshProfileFromPage() {
      if (!this.profileAvailable || !this.onRefreshProfile) return;
      try {
        const fresh = await Promise.resolve(this.onRefreshProfile());
        if (fresh) this.updateProfile(fresh);
      } catch {
      }
    }
    renderTags() {
      const tags = Array.isArray(this.record.tags) ? this.record.tags : [];
      this.refs.tags.textContent = "";
      if (!tags.length) {
        this.refs.tags.appendChild(
          createElement(this.doc, "span", "xla-empty-inline", "\u8FD8\u6CA1\u6709\u6807\u7B7E")
        );
        this.renderCommonTags();
        return;
      }
      tags.forEach((tag, index) => {
        const chip = createElement(this.doc, "span", "xla-chip");
        chip.appendChild(createElement(this.doc, "span", "", tag));
        const remove = createElement(this.doc, "button", "", "\xD7");
        remove.type = "button";
        remove.setAttribute("aria-label", `\u79FB\u9664\u6807\u7B7E ${tag}`);
        remove.title = "\u79FB\u9664\u6807\u7B7E";
        remove.addEventListener("click", () => this.removeTag(index));
        chip.appendChild(remove);
        this.refs.tags.appendChild(chip);
      });
      this.renderCommonTags();
    }
    renderCommonTags() {
      if (!this.refs["common-tags"]) return;
      const accountTags = Array.isArray(this.record.tags) ? this.record.tags : [];
      const commonTags = Array.isArray(this.commonTags) ? this.commonTags : [];
      this.refs["edit-common-tags"].textContent = this.editingCommonTags ? "\u5B8C\u6210" : "\u7F16\u8F91";
      this.refs["common-tags-edit-row"].hidden = !this.editingCommonTags;
      this.refs["common-tags"].textContent = "";
      if (this.editingCommonTags) {
        if (!commonTags.length) {
          this.refs["common-tags"].appendChild(
            createElement(
              this.doc,
              "span",
              "xla-empty-inline",
              "\u8FD8\u6CA1\u6709\u5E38\u7528\u6807\u7B7E"
            )
          );
        } else {
          for (const tag of commonTags) {
            const chip = createElement(this.doc, "span", "xla-chip");
            chip.appendChild(createElement(this.doc, "span", "", tag));
            const remove = createElement(this.doc, "button", "", "\xD7");
            remove.type = "button";
            remove.setAttribute("aria-label", `\u79FB\u9664\u5E38\u7528\u6807\u7B7E ${tag}`);
            remove.title = "\u79FB\u9664\u5E38\u7528\u6807\u7B7E";
            remove.addEventListener("click", () => {
              void this.removeCommonTag(tag);
            });
            chip.appendChild(remove);
            this.refs["common-tags"].appendChild(chip);
          }
        }
        return;
      }
      const available = availableCommonTags(commonTags, accountTags);
      if (!available.length) {
        this.refs["common-tags"].appendChild(
          createElement(
            this.doc,
            "span",
            "xla-empty-inline",
            commonTags.length ? "\u5E38\u7528\u6807\u7B7E\u5DF2\u5168\u90E8\u6DFB\u52A0" : "\u8FD8\u6CA1\u6709\u5E38\u7528\u6807\u7B7E\uFF0C\u70B9\u51FB\u201C\u7F16\u8F91\u201D\u6DFB\u52A0"
          )
        );
        return;
      }
      for (const tag of available) {
        const button = createElement(
          this.doc,
          "button",
          "xla-common-chip",
          tag
        );
        button.type = "button";
        button.title = `\u6DFB\u52A0\u6807\u7B7E ${tag}`;
        button.setAttribute("aria-label", `\u6DFB\u52A0\u5E38\u7528\u6807\u7B7E ${tag}`);
        button.addEventListener("click", () => this.addCommonTag(tag));
        this.refs["common-tags"].appendChild(button);
      }
    }
    toggleCommonEditing() {
      this.editingCommonTags = !this.editingCommonTags;
      this.showCommonTagError("");
      this.refs["common-tag-input"].value = "";
      this.renderCommonTags();
      if (this.editingCommonTags) {
        focusElement(this.refs["common-tag-input"]);
      }
    }
    setFieldError(refName, message) {
      const element = this.refs[refName];
      if (!element) return;
      element.hidden = !message;
      element.textContent = message || "";
    }
    showCommonTagError(message) {
      this.setFieldError("common-tag-error", message);
    }
    async addCommonFromInput() {
      const input = this.refs["common-tag-input"];
      const raw = input.value;
      if (!raw.trim()) return;
      const result = mergeCommonTags(this.commonTags, raw);
      if (result.added > 0) {
        try {
          const settings = await saveSettings({ commonTags: result.tags });
          this.commonTags = settings.commonTags;
          this.renderCommonTags();
          if (!result.maxReached) input.value = "";
          this.showCommonTagError(commonTagLimitMessage(result));
        } catch (error) {
          this.showCommonTagError(`\u4FDD\u5B58\u5931\u8D25\uFF1A${error?.message || error}`);
        }
        return;
      }
      const message = commonTagMessage(result);
      this.showCommonTagError(message);
      if (result.duplicate || !message) input.value = "";
    }
    async removeCommonTag(tag) {
      const next = this.commonTags.filter((item) => item !== tag);
      try {
        const settings = await saveSettings({ commonTags: next });
        this.commonTags = settings.commonTags;
        this.renderCommonTags();
      } catch (error) {
        this.showCommonTagError(`\u4FDD\u5B58\u5931\u8D25\uFF1A${error?.message || error}`);
      }
    }
    addCommonTag(tag) {
      const result = mergeTagsWithInput(this.record.tags, tag);
      if (result.added > 0) {
        this.record.tags = result.tags;
        this.showTagError(
          result.maxReached ? `\u6700\u591A\u6DFB\u52A0 ${MAX_TAGS} \u4E2A\u6807\u7B7E` : result.tooLong ? `\u6807\u7B7E\u6700\u957F ${MAX_TAG_LENGTH} \u4E2A\u5B57\u7B26` : ""
        );
        this.markDirty("tags");
        this.renderTags();
        void this.flushSave();
        return;
      }
      if (result.maxReached) {
        this.showTagError(`\u6700\u591A\u6DFB\u52A0 ${MAX_TAGS} \u4E2A\u6807\u7B7E`);
      } else if (result.duplicate) {
        this.showTagError("\u6807\u7B7E\u5DF2\u5B58\u5728");
      }
    }
    showTagError(message) {
      this.setFieldError("tag-error", message);
    }
    addTagsFromInput() {
      const input = this.refs["tag-input"];
      const raw = input.value;
      if (!raw.trim()) return;
      const result = mergeTagsWithInput(this.record.tags, raw);
      if (result.added > 0) {
        this.record.tags = result.tags;
        this.markDirty("tags");
        this.renderTags();
        this.showTagError(
          result.maxReached ? `\u6700\u591A\u6DFB\u52A0 ${MAX_TAGS} \u4E2A\u6807\u7B7E` : result.tooLong ? `\u6807\u7B7E\u6700\u957F ${MAX_TAG_LENGTH} \u4E2A\u5B57\u7B26` : ""
        );
        if (!result.maxReached) input.value = "";
        void this.flushSave();
        return;
      }
      if (result.maxReached) {
        this.showTagError(`\u6700\u591A\u6DFB\u52A0 ${MAX_TAGS} \u4E2A\u6807\u7B7E`);
      } else if (result.tooLong) {
        this.showTagError(`\u6807\u7B7E\u6700\u957F ${MAX_TAG_LENGTH} \u4E2A\u5B57\u7B26`);
      } else if (result.duplicate) {
        this.showTagError("\u6807\u7B7E\u5DF2\u5B58\u5728");
        input.value = "";
      } else {
        this.showTagError("");
        input.value = "";
      }
    }
    removeTag(index) {
      const tags = Array.isArray(this.record.tags) ? this.record.tags.filter((_, itemIndex) => itemIndex !== index) : [];
      this.record.tags = sanitizeTags(tags);
      this.showTagError("");
      this.markDirty("tags");
      this.renderTags();
      void this.flushSave();
    }
    renderStars() {
      this.renderStarButtons(this.refs.stars, "\u6211\u7684\u8BC4\u5206");
      this.renderStarButtons(this.refs["credibility-stars"], "\u53EF\u4FE1\u5EA6");
      this.updateStarVisuals();
    }
    renderStarButtons(container, label) {
      container.textContent = "";
      for (let value = 1; value <= 5; value += 1) {
        const button = this.doc.createElement("button");
        button.type = "button";
        button.className = "xla-star";
        button.setAttribute("data-value", String(value));
        button.setAttribute("aria-label", `\u8BBE\u7F6E${label}\u4E3A ${value} \u661F`);
        button.title = `${value} \u661F`;
        button.innerHTML = STAR_SVG;
        container.appendChild(button);
      }
    }
    bindStarEvents(container, field) {
      const config = STAR_FIELDS[field];
      const updateHover = (value) => {
        this[config.hoverKey] = value;
        this.updateStarVisuals();
      };
      container.addEventListener("click", (event) => {
        const star = event.target.closest?.(".xla-star");
        if (!star) return;
        this.setStarValue(field, Number(star.getAttribute("data-value")));
      });
      container.addEventListener("mouseover", (event) => {
        const star = event.target.closest?.(".xla-star");
        if (!star) return;
        updateHover(Number(star.getAttribute("data-value")) || 0);
      });
      container.addEventListener("mouseleave", () => updateHover(0));
    }
    updateStarVisuals() {
      for (const [field, config] of Object.entries(STAR_FIELDS)) {
        const shown = this[config.hoverKey] || this.record[field] || 0;
        for (const star of this.refs[config.containerRef].querySelectorAll(
          ".xla-star"
        )) {
          const value = Number(star.getAttribute("data-value"));
          star.classList.toggle("is-on", value <= shown);
        }
      }
    }
    updateStarControls() {
      for (const [field, config] of Object.entries(STAR_FIELDS)) {
        this.refs[config.clearRef].hidden = !this.record[field];
      }
      this.updateStarVisuals();
    }
    setStarValue(field, value) {
      const next = Number.isFinite(value) ? Math.max(0, Math.min(5, Math.round(value))) : 0;
      if (next === this.record[field]) return;
      this.record[field] = next;
      this.markDirty(field);
      this.updateStarControls();
      void this.flushSave();
    }
    updateNoteComposerCount() {
      const value = this.refs["note-input"]?.value || "";
      this.refs["note-count"].textContent = `${value.length} / ${MAX_NOTE_LENGTH}`;
    }
    showNoteError(message) {
      this.setFieldError("note-error", message);
    }
    startEditNote(id) {
      const note = (this.record.notes || []).find((item) => item.id === id);
      if (!note) return;
      this.editingNoteId = id;
      this.refs["note-input"].value = note.text;
      this.refs["save-note"].textContent = "\u4FDD\u5B58\u4FEE\u6539";
      this.refs["cancel-note-edit"].hidden = false;
      this.updateNoteComposerCount();
      this.showNoteError("");
      this.renderNotes();
      focusElement(this.refs["note-input"]);
    }
    cancelNoteEdit() {
      this.editingNoteId = null;
      this.refs["note-input"].value = "";
      this.refs["save-note"].textContent = "\u6DFB\u52A0\u5907\u6CE8";
      this.refs["cancel-note-edit"].hidden = true;
      this.updateNoteComposerCount();
      this.showNoteError("");
      this.renderNotes();
    }
    async submitNote() {
      const text = normalizeNoteText(this.refs["note-input"].value);
      if (!text.trim()) {
        this.showNoteError("\u8BF7\u8F93\u5165\u5907\u6CE8\u5185\u5BB9");
        return;
      }
      const now = Date.now();
      if (this.editingNoteId) {
        const id = this.editingNoteId;
        if (!(this.record.notes || []).some((note) => note.id === id)) {
          this.cancelNoteEdit();
          return;
        }
        this.record.notes = (this.record.notes || []).map(
          (note) => note.id === id ? { ...note, text, updatedAt: now } : note
        );
      } else {
        if ((this.record.notes || []).length >= MAX_NOTES) {
          this.showNoteError(`\u6700\u591A\u4FDD\u5B58 ${MAX_NOTES} \u6761\u5907\u6CE8`);
          return;
        }
        this.record.notes = [
          ...this.record.notes || [],
          {
            id: createNoteId(),
            text,
            createdAt: now,
            updatedAt: now
          }
        ];
      }
      this.editingNoteId = null;
      this.refs["note-input"].value = "";
      this.refs["save-note"].textContent = "\u6DFB\u52A0\u5907\u6CE8";
      this.refs["cancel-note-edit"].hidden = true;
      this.updateNoteComposerCount();
      this.showNoteError("");
      this.markDirty("notes");
      this.renderNotes();
      void this.flushSave();
    }
    async deleteNote(id) {
      if (this.editingNoteId === id) {
        this.cancelNoteEdit();
      }
      this.record.notes = (this.record.notes || []).filter(
        (note) => note.id !== id
      );
      this.showNoteError("");
      this.markDirty("notes");
      this.renderNotes();
      void this.flushSave();
    }
    renderNotes() {
      const list = this.refs.notes;
      if (!list) return;
      list.textContent = "";
      const notes = Array.isArray(this.record.notes) ? [...this.record.notes] : [];
      if (!notes.length) {
        list.appendChild(
          createElement(
            this.doc,
            "span",
            "xla-empty-inline",
            "\u8FD8\u6CA1\u6709\u5907\u6CE8"
          )
        );
        return;
      }
      notes.sort(
        (a, b) => (b.createdAt || 0) - (a.createdAt || 0) || (b.updatedAt || 0) - (a.updatedAt || 0)
      );
      for (const note of notes) {
        const item = createElement(this.doc, "article", "xla-note-item");
        if (note.id === this.editingNoteId) item.classList.add("is-editing");
        item.dataset.noteId = note.id;
        item.appendChild(
          createElement(this.doc, "p", "xla-note-text", note.text)
        );
        const foot = createElement(this.doc, "div", "xla-note-foot");
        const time = createElement(this.doc, "time", "xla-note-time");
        time.dateTime = isoDateTime(note.createdAt);
        const edited = note.updatedAt && note.createdAt && Math.abs(note.updatedAt - note.createdAt) > 1e3;
        time.textContent = `${formatDateTime(note.createdAt, {
          year: "numeric"
        }) || "\u672A\u77E5\u65F6\u95F4"}${edited ? ` \xB7 \u4FEE\u6539\u4E8E ${formatDateTime(note.updatedAt, { year: "numeric" })}` : ""}`;
        foot.appendChild(time);
        const actions = createElement(this.doc, "div", "xla-note-actions");
        const edit = createElement(this.doc, "button", "xla-text-btn", "\u7F16\u8F91");
        edit.type = "button";
        edit.setAttribute("aria-label", "\u7F16\u8F91\u5907\u6CE8");
        edit.addEventListener("click", () => this.startEditNote(note.id));
        actions.appendChild(edit);
        const remove = createElement(
          this.doc,
          "button",
          "xla-text-btn xla-danger-text",
          "\u5220\u9664"
        );
        remove.type = "button";
        remove.setAttribute("aria-label", "\u5220\u9664\u5907\u6CE8");
        remove.addEventListener("click", () => {
          void this.deleteNote(note.id);
        });
        actions.appendChild(remove);
        foot.appendChild(actions);
        item.appendChild(foot);
        list.appendChild(item);
      }
    }
    markDirty(field) {
      this.pendingFields.add(field);
      this.dirty = true;
      this.setSaveStatus("\u6709\u672A\u4FDD\u5B58\u66F4\u6539", "idle");
    }
    renderSaveStatus() {
      if (this.saveStatus) {
        this.setSaveStatus(this.saveStatus.text, this.saveStatus.kind);
        return;
      }
      if (this.saving) {
        this.setSaveStatus("\u6B63\u5728\u4FDD\u5B58\u2026", "saving");
      } else if (this.hasStoredRecord) {
        this.setSaveStatus(
          `\u5DF2\u4FDD\u5B58 \xB7 ${formatDateTime(this.lastSavedAt)}`,
          "saved"
        );
      } else {
        this.setSaveStatus("\u5C1A\u672A\u4FDD\u5B58\u4EFB\u4F55\u5185\u5BB9", "idle");
      }
    }
    setSaveStatus(text, kind = "idle") {
      this.saveStatus = { text, kind };
      if (this.destroyed || !this.refs["save-status"]) return;
      this.refs["save-status"].textContent = text;
      this.refs["save-status"].className = `xla-save-status${kind && kind !== "idle" ? ` is-${kind}` : ""}`;
    }
    applySavedRecord(saved, savedFields) {
      const pending = this.pendingFields;
      const baseRecord = saved || emptyProfileRecord(
        this.handle,
        this.profile?.displayName || ""
      );
      const next = { ...this.record };
      for (const field of savedFields) {
        if (pending.has(field)) continue;
        next[field] = baseRecord[field];
        if (field === "notes") {
          this.record.notes = next.notes;
          this.renderNotes();
        }
        if (field === "tags") {
          this.record.tags = next.tags;
          this.renderTags();
        }
        if (field === "rating") {
          this.record.rating = next.rating;
          this.updateStarControls();
        }
        if (field === "credibility") {
          this.record.credibility = next.credibility;
          this.updateStarControls();
        }
      }
      if (saved) {
        next.displayName = saved.displayName || this.record.displayName;
        next.handleDisplay = saved.handleDisplay || this.record.handleDisplay;
        this.record = next;
        this.hasStoredRecord = true;
        this.lastSavedAt = saved.updatedAt;
        if (!this.destroyed) this.onRecordChange?.(saved);
      } else {
        next.handleDisplay = this.record.handleDisplay || baseRecord.handleDisplay;
        next.displayName = this.record.displayName || baseRecord.displayName;
        this.record = next;
        this.hasStoredRecord = false;
        this.lastSavedAt = 0;
        if (!this.destroyed) this.onRecordChange?.(null);
      }
    }
    applyExternalRecord(nextRecord) {
      if (this.destroyed) return;
      const baseRecord = nextRecord || emptyProfileRecord(
        this.handle,
        this.profile?.displayName || ""
      );
      const pending = this.pendingFields;
      if (!pending.has("notes")) {
        this.record.notes = baseRecord.notes;
        this.renderNotes();
      }
      if (!pending.has("tags")) {
        this.record.tags = baseRecord.tags;
        this.renderTags();
      }
      if (!pending.has("rating")) {
        this.record.rating = baseRecord.rating;
        this.updateStarControls();
      }
      if (!pending.has("credibility")) {
        this.record.credibility = baseRecord.credibility;
        this.updateStarControls();
      }
      if (baseRecord.displayName) this.record.displayName = baseRecord.displayName;
      if (baseRecord.handleDisplay) {
        this.record.handleDisplay = baseRecord.handleDisplay;
      }
      this.hasStoredRecord = Boolean(nextRecord);
      this.lastSavedAt = nextRecord?.updatedAt || 0;
      if (pending.size === 0 && !this.saving) {
        if (nextRecord) {
          this.setSaveStatus(
            `\u5DF2\u4FDD\u5B58 \xB7 ${formatDateTime(nextRecord.updatedAt)}`,
            "saved"
          );
        } else {
          this.setSaveStatus("\u5C1A\u672A\u4FDD\u5B58\u4EFB\u4F55\u5185\u5BB9", "idle");
        }
      }
    }
    async flushSave() {
      if (!this.handle) return;
      if (this.saving) return;
      if (this.pendingFields.size === 0) return;
      const fields = new Set(this.pendingFields);
      this.pendingFields.clear();
      this.dirty = false;
      this.saveFailed = false;
      const hadRecord = this.hasStoredRecord;
      const updates = {};
      for (const field of fields) updates[field] = this.record[field];
      const profileName = this.profile?.displayName && normalizeHandle(this.profile.displayName) !== this.handle ? this.profile.displayName : "";
      const meta = {
        handleDisplay: this.profile?.handleDisplay || this.record.handleDisplay || this.handle,
        displayName: profileName || this.record.displayName || "",
        avatarUrl: this.profile?.avatarUrl || this.record.avatarUrl || ""
      };
      this.saving = true;
      if (!this.destroyed) this.setSaveStatus("\u6B63\u5728\u4FDD\u5B58\u2026", "saving");
      try {
        const saved = await updateProfileFields(this.handle, updates, meta);
        this.applySavedRecord(saved, fields);
        if (!this.destroyed) {
          if (this.pendingFields.size > 0) {
            this.setSaveStatus("\u6709\u672A\u4FDD\u5B58\u66F4\u6539", "idle");
          } else if (saved) {
            this.setSaveStatus(
              `\u5DF2\u4FDD\u5B58 \xB7 ${formatDateTime(saved.updatedAt)}`,
              "saved"
            );
          } else {
            this.setSaveStatus(
              hadRecord ? "\u5DF2\u6E05\u9664\u8BB0\u5F55" : "\u6CA1\u6709\u53EF\u4FDD\u5B58\u7684\u5185\u5BB9",
              "idle"
            );
          }
        }
      } catch (error) {
        for (const field of fields) this.pendingFields.add(field);
        this.dirty = true;
        this.saveFailed = true;
        if (!this.destroyed) {
          this.setSaveStatus(
            `\u4FDD\u5B58\u5931\u8D25\uFF1A${error?.message || error}`,
            "error"
          );
        }
      } finally {
        this.saving = false;
        if (this.pendingFields.size > 0 && !this.saveFailed) {
          void this.flushSave();
        }
      }
    }
    destroy() {
      if (this.destroyed) return;
      if (this.profileAvailable) void this.flushSave();
      if (this.resizing) {
        this.resizing = false;
        this.refs.panel.classList.remove("is-resizing");
        this.window.removeEventListener("pointermove", this.boundResizeMove, true);
        this.window.removeEventListener("pointerup", this.boundResizeEnd, true);
        this.window.removeEventListener("pointercancel", this.boundResizeEnd, true);
      }
      if (this.heightResizing) {
        this.heightResizing = false;
        this.refs.panel.classList.remove("is-resizing");
        this.window.removeEventListener(
          "pointermove",
          this.boundHeightResizeMove,
          true
        );
        this.window.removeEventListener(
          "pointerup",
          this.boundHeightResizeEnd,
          true
        );
        this.window.removeEventListener(
          "pointercancel",
          this.boundHeightResizeEnd,
          true
        );
      }
      if (this.dragging) {
        this.dragging = false;
        this.refs.panel.classList.remove("is-dragging");
        this.window.removeEventListener("pointermove", this.boundDragMove, true);
        this.window.removeEventListener("pointerup", this.boundDragEnd, true);
        this.window.removeEventListener("pointercancel", this.boundDragEnd, true);
      }
      this.window.removeEventListener("resize", this.boundWindowResize);
      if (this.heightCaptureTimer) {
        this.window.clearTimeout(this.heightCaptureTimer);
        this.heightCaptureTimer = null;
      }
      try {
        chrome.storage.onChanged.removeListener(this.onStorageChanged);
      } catch {
      }
      this.destroyed = true;
      this.notesView?.destroy();
      this.notesView = null;
      this.host.remove();
    }
  };

  // src/content/theme.js
  function parseRgb(value) {
    const match = String(value || "").match(
      /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/i
    );
    if (!match) return null;
    const r = Number(match[1]);
    const g = Number(match[2]);
    const b = Number(match[3]);
    const a = match[4] === void 0 ? 1 : Number(match[4]);
    if (![r, g, b, a].every(Number.isFinite)) return null;
    return { r, g, b, a };
  }
  function detectXTheme(doc) {
    const win = doc.defaultView;
    if (!win) return "dark";
    const candidates = [
      doc.body,
      doc.querySelector("main"),
      doc.documentElement
    ];
    for (const element of candidates) {
      if (!element) continue;
      const color = parseRgb(win.getComputedStyle(element).backgroundColor);
      if (!color || color.a < 0.1) continue;
      const luminance = (0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b) / 255;
      return luminance < 0.5 ? "dark" : "light";
    }
    try {
      return win.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch {
      return "dark";
    }
  }

  // src/content/tag-editor.css
  var tag_editor_default = ':host {\n  all: initial;\n  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,\n    "Helvetica Neue", Arial, "Noto Sans SC", "Microsoft YaHei", sans-serif;\n}\n\n.xla-editor-card {\n  --xla-bg: #16181c;\n  --xla-bg-input: #202327;\n  --xla-border: rgba(239, 243, 244, 0.14);\n  --xla-border-strong: rgba(239, 243, 244, 0.24);\n  --xla-text: #e7e9ea;\n  --xla-secondary: #8b98a5;\n  --xla-muted: #71767b;\n  --xla-accent: #1d9bf0;\n  --xla-accent-hover: #1a8cd8;\n  --xla-accent-soft: rgba(29, 155, 240, 0.14);\n  --xla-danger: #f4212e;\n  width: 260px;\n  max-width: calc(100vw - 16px);\n  box-sizing: border-box;\n  padding: 12px;\n  border: 1px solid var(--xla-border);\n  border-radius: 12px;\n  background: var(--xla-bg);\n  color: var(--xla-text);\n  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.45),\n    0 0 0 1px rgba(255, 255, 255, 0.04);\n  font-size: 13px;\n  line-height: 1.4;\n  direction: ltr;\n  text-align: start;\n}\n\n:host([data-theme="light"]) .xla-editor-card {\n  --xla-bg: #ffffff;\n  --xla-bg-input: #f7f9f9;\n  --xla-border: rgba(15, 20, 25, 0.12);\n  --xla-border-strong: rgba(15, 20, 25, 0.22);\n  --xla-text: #0f1419;\n  --xla-secondary: #536471;\n  --xla-muted: #536471;\n  --xla-accent: #1d9bf0;\n  --xla-accent-hover: #1a8cd8;\n  --xla-accent-soft: rgba(29, 155, 240, 0.1);\n  --xla-danger: #e0245e;\n  box-shadow: 0 14px 36px rgba(15, 20, 25, 0.18),\n    0 0 0 1px rgba(15, 20, 25, 0.06);\n}\n\n.xla-editor-card,\n.xla-editor-card * {\n  box-sizing: border-box;\n}\n\n.xla-editor-card button,\n.xla-editor-card input {\n  font: inherit;\n}\n\n.xla-editor-head {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n}\n\n.xla-editor-title {\n  flex: none;\n  font-size: 13px;\n  font-weight: 700;\n}\n\n.xla-editor-handle {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  color: var(--xla-secondary);\n  font-size: 11.5px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.xla-editor-close {\n  display: grid;\n  place-items: center;\n  width: 24px;\n  height: 24px;\n  flex: none;\n  padding: 0;\n  border: none;\n  border-radius: 999px;\n  background: transparent;\n  color: var(--xla-secondary);\n  cursor: pointer;\n  font-size: 18px;\n  line-height: 1;\n}\n\n.xla-editor-close:hover {\n  background: var(--xla-accent-soft);\n  color: var(--xla-text);\n}\n\n.xla-editor-tags {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 5px;\n  max-height: 140px;\n  margin-top: 9px;\n  overflow-y: auto;\n  scrollbar-width: thin;\n  scrollbar-color: var(--xla-border-strong) transparent;\n}\n\n.xla-editor-empty {\n  color: var(--xla-muted);\n  font-size: 11.5px;\n}\n\n.xla-editor-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  max-width: 100%;\n  padding: 2px 3px 2px 8px;\n  border: 1px solid rgba(29, 155, 240, 0.25);\n  border-radius: 999px;\n  background: var(--xla-accent-soft);\n  color: var(--xla-accent);\n  font-size: 11px;\n}\n\n.xla-editor-chip > span {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.xla-editor-chip button {\n  padding: 1px 3px;\n  border: none;\n  border-radius: 999px;\n  background: transparent;\n  color: inherit;\n  cursor: pointer;\n  line-height: 1;\n}\n\n.xla-editor-chip button:hover {\n  background: rgba(29, 155, 240, 0.18);\n}\n\n.xla-editor-row {\n  display: flex;\n  gap: 6px;\n  margin-top: 9px;\n}\n\n.xla-editor-input {\n  flex: 1;\n  min-width: 0;\n  padding: 7px 9px;\n  border: 1px solid transparent;\n  border-radius: 8px;\n  outline: none;\n  background: var(--xla-bg-input);\n  color: var(--xla-text);\n  font-size: 12.5px;\n}\n\n.xla-editor-input:focus {\n  border-color: var(--xla-accent);\n  box-shadow: 0 0 0 2px var(--xla-accent-soft);\n}\n\n.xla-editor-add {\n  flex: none;\n  padding: 6px 12px;\n  border: none;\n  border-radius: 999px;\n  background: var(--xla-accent);\n  color: #ffffff;\n  cursor: pointer;\n  font-size: 12px;\n  font-weight: 600;\n}\n\n.xla-editor-add:hover {\n  background: var(--xla-accent-hover);\n}\n\n.xla-editor-error {\n  margin-top: 6px;\n  color: var(--xla-danger);\n  font-size: 11px;\n}\n\n.xla-editor-hint {\n  margin-top: 6px;\n  color: var(--xla-muted);\n  font-size: 10.5px;\n}\n\n.xla-editor-common {\n  margin-top: 10px;\n  padding-top: 10px;\n  border-top: 1px solid var(--xla-border);\n}\n\n.xla-editor-common-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.xla-editor-common-title {\n  font-size: 12px;\n  font-weight: 700;\n}\n\n.xla-editor-common-edit {\n  padding: 0;\n  border: none;\n  background: transparent;\n  color: var(--xla-accent);\n  cursor: pointer;\n  font-size: 11.5px;\n}\n\n.xla-editor-common-edit:hover {\n  text-decoration: underline;\n}\n\n.xla-editor-common-list {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 5px;\n  max-height: 100px;\n  margin-top: 7px;\n  overflow-y: auto;\n  scrollbar-width: thin;\n  scrollbar-color: var(--xla-border-strong) transparent;\n}\n\n.xla-editor-common-chip {\n  max-width: 100%;\n  overflow: hidden;\n  padding: 2px 8px;\n  border: 1px dashed var(--xla-border-strong);\n  border-radius: 999px;\n  background: transparent;\n  color: var(--xla-accent);\n  cursor: pointer;\n  font-size: 11px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.xla-editor-common-chip:hover {\n  border-style: solid;\n  background: var(--xla-accent-soft);\n}\n\n.xla-editor-common-edit-row {\n  display: flex;\n  gap: 6px;\n  margin-top: 7px;\n}\n\n.xla-editor-common-add {\n  flex: none;\n  padding: 6px 10px;\n  border: none;\n  border-radius: 999px;\n  background: var(--xla-accent);\n  color: #ffffff;\n  cursor: pointer;\n  font-size: 11.5px;\n  font-weight: 600;\n}\n\n.xla-editor-common-add:hover {\n  background: var(--xla-accent-hover);\n}\n\n.xla-editor-common-error {\n  margin-top: 6px;\n  color: var(--xla-danger);\n  font-size: 11px;\n}\n\n.xla-editor-card [hidden] {\n  display: none !important;\n}\n\n.xla-editor-card button:focus-visible,\n.xla-editor-card input:focus-visible {\n  outline: 2px solid var(--xla-accent);\n  outline-offset: 2px;\n}\n';

  // src/content/tag-editor.js
  var TagEditor = class {
    constructor({ document: doc, store }) {
      this.doc = doc;
      this.window = doc.defaultView;
      this.store = store;
      this.isOpen = false;
      this.openHandle = "";
      this.trigger = null;
      this.host = null;
      this.shadow = null;
      this.refs = {};
      this.composing = false;
      this.commonComposing = false;
      this.commonTags = [];
      this.editingCommonTags = false;
      this.stripAnchor = null;
      this.lastAnchorRect = null;
      this.boundOutsidePointerDown = (event) => this.handleOutsidePointerDown(event);
      this.boundDocumentKeyDown = (event) => this.handleDocumentKeyDown(event);
      this.boundViewportChange = (event) => this.handleViewportChange(event);
      this.unsubscribe = this.store.subscribe((handle, tags) => {
        if (this.isOpen && handle === this.openHandle) {
          this.renderTags(tags);
        }
      });
      this.commonStorageListener = (changes, areaName) => {
        if (areaName !== "local" || !changes[SETTINGS_KEY]) return;
        this.commonTags = sanitizeSettings(
          changes[SETTINGS_KEY].newValue || {}
        ).commonTags;
        if (this.isOpen) {
          this.renderCommonTags();
        }
      };
      this.hasCommonStorageListener = Boolean(
        globalThis.chrome?.storage?.onChanged
      );
      if (this.hasCommonStorageListener) {
        globalThis.chrome.storage.onChanged.addListener(
          this.commonStorageListener
        );
      }
      void this.loadCommonTags();
    }
    ensureHost() {
      if (this.host?.isConnected) return;
      if (!this.host) {
        const host = this.doc.createElement("xla-tag-editor");
        host.style.cssText = "all: initial; position: fixed; z-index: 2147483647; left: 0; top: 0; display: none;";
        const shadow = host.attachShadow({ mode: "open" });
        const style = this.doc.createElement("style");
        style.textContent = tag_editor_default;
        shadow.appendChild(style);
        const template = this.doc.createElement("template");
        template.innerHTML = `
        <div class="xla-editor-card" role="dialog" aria-modal="false" aria-label="\u7F16\u8F91\u6807\u7B7E">
          <div class="xla-editor-head">
            <span class="xla-editor-title">\u6807\u7B7E</span>
            <span class="xla-editor-handle"></span>
            <button class="xla-editor-close" type="button" aria-label="\u5173\u95ED">\xD7</button>
          </div>
          <div class="xla-editor-tags"></div>
          <div class="xla-editor-row">
            <input class="xla-editor-input" type="text" maxlength="${MAX_TAG_LENGTH}" placeholder="\u8F93\u5165\u6807\u7B7E\uFF0C\u56DE\u8F66\u6DFB\u52A0" autocomplete="off">
            <button class="xla-editor-add" type="button">\u6DFB\u52A0</button>
          </div>
          <div class="xla-editor-error" role="alert" hidden></div>
          <div class="xla-editor-hint">\u56DE\u8F66\u6216\u9017\u53F7\u6DFB\u52A0\uFF0C\u6700\u591A ${MAX_TAGS} \u4E2A\uFF1B\u6DFB\u52A0\u6210\u529F\u540E\u81EA\u52A8\u5173\u95ED</div>
          <div class="xla-editor-common">
            <div class="xla-editor-common-head">
              <span class="xla-editor-common-title">\u5E38\u7528\u6807\u7B7E</span>
              <button class="xla-editor-common-edit" type="button">\u7F16\u8F91</button>
            </div>
            <div class="xla-editor-common-list"></div>
            <div class="xla-editor-common-edit-row" hidden>
              <input class="xla-editor-input xla-editor-common-input" type="text" maxlength="${MAX_TAG_LENGTH}" placeholder="\u6DFB\u52A0\u5E38\u7528\u6807\u7B7E" autocomplete="off">
              <button class="xla-editor-common-add" type="button">\u6DFB\u52A0\u5E38\u7528</button>
            </div>
            <div class="xla-editor-common-error" role="alert" hidden></div>
          </div>
        </div>`;
        const card = template.content.firstElementChild;
        shadow.appendChild(card);
        this.host = host;
        this.shadow = shadow;
        this.refs = {
          card,
          handle: card.querySelector(".xla-editor-handle"),
          close: card.querySelector(".xla-editor-close"),
          tags: card.querySelector(".xla-editor-tags"),
          input: card.querySelector(".xla-editor-input"),
          add: card.querySelector(".xla-editor-add"),
          error: card.querySelector(".xla-editor-error"),
          commonEdit: card.querySelector(".xla-editor-common-edit"),
          commonList: card.querySelector(".xla-editor-common-list"),
          commonEditRow: card.querySelector(".xla-editor-common-edit-row"),
          commonInput: card.querySelector(".xla-editor-common-input"),
          commonAdd: card.querySelector(".xla-editor-common-add"),
          commonError: card.querySelector(".xla-editor-common-error")
        };
        this.refs.close.addEventListener("click", () => this.close());
        this.refs.add.addEventListener("click", () => {
          void this.addFromInput();
        });
        this.refs.input.addEventListener(
          "keydown",
          (event) => this.handleInputKeyDown(event)
        );
        this.refs.input.addEventListener("compositionstart", () => {
          this.composing = true;
        });
        this.refs.input.addEventListener("compositionend", () => {
          this.composing = false;
        });
        this.refs.commonEdit.addEventListener(
          "click",
          () => this.toggleCommonEditing()
        );
        this.refs.commonAdd.addEventListener("click", () => {
          void this.addCommonFromInput();
        });
        this.refs.commonInput.addEventListener(
          "keydown",
          (event) => this.handleCommonInputKeyDown(event)
        );
        this.refs.commonInput.addEventListener("compositionstart", () => {
          this.commonComposing = true;
        });
        this.refs.commonInput.addEventListener("compositionend", () => {
          this.commonComposing = false;
        });
        for (const eventName of [
          "keydown",
          "keyup",
          "keypress",
          "input",
          "click",
          "pointerdown",
          "mousedown",
          "focusin",
          "compositionstart",
          "compositionend"
        ]) {
          host.addEventListener(eventName, (event) => {
            event.stopPropagation();
          });
        }
      }
      (this.doc.body || this.doc.documentElement).appendChild(this.host);
    }
    openFor({ handle, displayHandle: displayHandle2, trigger }) {
      if (this.isOpen && this.openHandle === handle && this.trigger === trigger) {
        this.close();
        return;
      }
      this.ensureHost();
      this.openHandle = handle;
      this.trigger = trigger;
      this.stripAnchor = trigger?.closest?.("xla-tag-strip") || null;
      this.lastAnchorRect = trigger?.isConnected ? trigger.getBoundingClientRect() : null;
      this.isOpen = true;
      this.host.setAttribute("data-theme", detectXTheme(this.doc));
      this.refs.handle.textContent = `@${displayHandle2 || handle}`;
      this.refs.input.value = "";
      this.refs.commonInput.value = "";
      this.editingCommonTags = false;
      this.setError("");
      this.setCommonError("");
      this.renderTags(this.store.getTags(handle));
      void this.loadCommonTags();
      this.host.style.display = "block";
      this.host.style.visibility = "hidden";
      this.positionEditor();
      this.host.style.visibility = "visible";
      this.doc.addEventListener(
        "pointerdown",
        this.boundOutsidePointerDown,
        true
      );
      this.doc.addEventListener("keydown", this.boundDocumentKeyDown, true);
      this.window.addEventListener("scroll", this.boundViewportChange, true);
      this.window.addEventListener("resize", this.boundViewportChange);
      focusElement(this.refs.input);
    }
    close() {
      if (!this.host) return;
      this.isOpen = false;
      this.openHandle = "";
      this.trigger = null;
      this.stripAnchor = null;
      this.editingCommonTags = false;
      this.host.style.display = "none";
      this.host.style.visibility = "visible";
      this.setError("");
      this.setCommonError("");
      this.doc.removeEventListener(
        "pointerdown",
        this.boundOutsidePointerDown,
        true
      );
      this.doc.removeEventListener("keydown", this.boundDocumentKeyDown, true);
      this.window.removeEventListener("scroll", this.boundViewportChange, true);
      this.window.removeEventListener("resize", this.boundViewportChange);
    }
    handleOutsidePointerDown(event) {
      if (!this.isOpen) return;
      const path = typeof event.composedPath === "function" ? event.composedPath() : [];
      if (path.includes(this.host) || path.includes(this.trigger) || event.target === this.host || this.host?.contains(event.target) || this.shadow?.contains(event.target)) {
        return;
      }
      this.close();
    }
    handleDocumentKeyDown(event) {
      if (!this.isOpen) return;
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      this.close();
    }
    handleViewportChange(event) {
      if (!this.isOpen) return;
      const path = typeof event?.composedPath === "function" ? event.composedPath() : [];
      if (path.includes(this.host)) return;
      this.positionEditor();
    }
    handleInputKeyDown(event) {
      if (event.isComposing || this.composing) return;
      if (event.key === "Enter" || event.key === "," || event.key === "\uFF0C") {
        event.preventDefault();
        void this.addFromInput();
      }
    }
    positionEditor() {
      if (!this.host || !this.refs.card) return;
      const cardRect = this.refs.card.getBoundingClientRect();
      const width = cardRect.width;
      const height = cardRect.height;
      const margin = 8;
      const gap = 6;
      const viewportWidth = this.window.innerWidth;
      const viewportHeight = this.window.innerHeight;
      let anchorRect = null;
      if (this.trigger?.isConnected) {
        anchorRect = this.trigger.getBoundingClientRect();
      } else if (this.stripAnchor?.isConnected) {
        anchorRect = this.stripAnchor.getBoundingClientRect();
      } else if (this.lastAnchorRect) {
        anchorRect = this.lastAnchorRect;
      }
      if (anchorRect) this.lastAnchorRect = anchorRect;
      if (!anchorRect && this.host.style.left && this.host.style.top) {
        return;
      }
      let left;
      let top;
      if (anchorRect) {
        left = clamp(
          anchorRect.left,
          margin,
          Math.max(margin, viewportWidth - width - margin)
        );
        top = anchorRect.bottom + gap;
        if (top + height > viewportHeight - margin) {
          top = anchorRect.top - height - gap;
        }
        top = clamp(
          top,
          margin,
          Math.max(margin, viewportHeight - height - margin)
        );
      } else {
        left = Math.max(margin, (viewportWidth - width) / 2);
        top = Math.max(margin, (viewportHeight - height) / 2);
      }
      this.host.style.left = `${Math.round(left)}px`;
      this.host.style.top = `${Math.round(top)}px`;
    }
    renderTags(tags) {
      this.refs.tags.textContent = "";
      if (!Array.isArray(tags) || tags.length === 0) {
        this.refs.tags.appendChild(
          createElement(this.doc, "span", "xla-editor-empty", "\u8FD8\u6CA1\u6709\u6807\u7B7E")
        );
      } else {
        const current = [...tags];
        current.forEach((tag, index) => {
          const chip = createElement(this.doc, "span", "xla-editor-chip");
          chip.appendChild(createElement(this.doc, "span", "", tag));
          const remove = createElement(this.doc, "button", "", "\xD7");
          remove.type = "button";
          remove.setAttribute("aria-label", `\u79FB\u9664\u6807\u7B7E ${tag}`);
          remove.title = "\u79FB\u9664\u6807\u7B7E";
          remove.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            const next = current.filter((_, itemIndex) => itemIndex !== index);
            void this.saveTags(next);
          });
          chip.appendChild(remove);
          this.refs.tags.appendChild(chip);
        });
      }
      this.renderCommonTags();
    }
    async loadCommonTags() {
      try {
        const settings = await getSettings();
        this.commonTags = settings.commonTags;
        if (this.isOpen) {
          this.renderCommonTags();
        }
      } catch {
      }
    }
    renderCommonTags() {
      if (!this.refs.commonList) return;
      const accountTags = this.openHandle ? this.store.getTags(this.openHandle) : [];
      this.refs.commonEdit.textContent = this.editingCommonTags ? "\u5B8C\u6210" : "\u7F16\u8F91";
      this.refs.commonEditRow.hidden = !this.editingCommonTags;
      this.refs.commonList.textContent = "";
      if (this.editingCommonTags) {
        if (!this.commonTags.length) {
          this.refs.commonList.appendChild(
            createElement(
              this.doc,
              "span",
              "xla-editor-empty",
              "\u8FD8\u6CA1\u6709\u5E38\u7528\u6807\u7B7E"
            )
          );
        } else {
          this.commonTags.forEach((tag) => {
            const chip = createElement(this.doc, "span", "xla-editor-chip");
            chip.appendChild(createElement(this.doc, "span", "", tag));
            const remove = createElement(this.doc, "button", "", "\xD7");
            remove.type = "button";
            remove.setAttribute("aria-label", `\u79FB\u9664\u5E38\u7528\u6807\u7B7E ${tag}`);
            remove.title = "\u79FB\u9664\u5E38\u7528\u6807\u7B7E";
            remove.addEventListener("click", (event) => {
              event.preventDefault();
              event.stopPropagation();
              void this.removeCommonTag(tag);
            });
            chip.appendChild(remove);
            this.refs.commonList.appendChild(chip);
          });
        }
      } else {
        const available = availableCommonTags(
          this.commonTags,
          accountTags
        );
        if (!available.length) {
          this.refs.commonList.appendChild(
            createElement(
              this.doc,
              "span",
              "xla-editor-empty",
              this.commonTags.length ? "\u5E38\u7528\u6807\u7B7E\u5DF2\u5168\u90E8\u6DFB\u52A0" : "\u8FD8\u6CA1\u6709\u5E38\u7528\u6807\u7B7E\uFF0C\u70B9\u51FB\u201C\u7F16\u8F91\u201D\u6DFB\u52A0"
            )
          );
        } else {
          for (const tag of available) {
            const button = createElement(
              this.doc,
              "button",
              "xla-editor-common-chip",
              tag
            );
            button.type = "button";
            button.title = `\u6DFB\u52A0\u6807\u7B7E ${tag}`;
            button.setAttribute("aria-label", `\u6DFB\u52A0\u5E38\u7528\u6807\u7B7E ${tag}`);
            button.addEventListener("click", (event) => {
              event.preventDefault();
              event.stopPropagation();
              void this.addCommonTag(tag);
            });
            this.refs.commonList.appendChild(button);
          }
        }
      }
    }
    toggleCommonEditing() {
      this.editingCommonTags = !this.editingCommonTags;
      this.setCommonError("");
      this.refs.commonInput.value = "";
      this.renderCommonTags();
      if (this.editingCommonTags) {
        focusElement(this.refs.commonInput);
      }
    }
    handleCommonInputKeyDown(event) {
      if (event.isComposing || this.commonComposing) return;
      if (event.key === "Enter" || event.key === "," || event.key === "\uFF0C") {
        event.preventDefault();
        void this.addCommonFromInput();
      }
    }
    setCommonError(message) {
      if (!this.refs.commonError) return;
      if (!message) {
        this.refs.commonError.hidden = true;
        this.refs.commonError.textContent = "";
        return;
      }
      this.refs.commonError.hidden = false;
      this.refs.commonError.textContent = message;
    }
    async saveCommonTags(tags) {
      try {
        const settings = await saveSettings({ commonTags: tags });
        this.commonTags = settings.commonTags;
        this.renderCommonTags();
        return true;
      } catch (error) {
        this.setCommonError(`\u4FDD\u5B58\u5931\u8D25\uFF1A${error?.message || error}`);
        return false;
      }
    }
    async removeCommonTag(tag) {
      const next = this.commonTags.filter((item) => item !== tag);
      this.setCommonError("");
      await this.saveCommonTags(next);
    }
    async addCommonFromInput() {
      const raw = this.refs.commonInput.value;
      if (!raw.trim()) return;
      const result = mergeCommonTags(this.commonTags, raw);
      if (result.added > 0) {
        const saved = await this.saveCommonTags(result.tags);
        if (saved) {
          if (!result.maxReached) this.refs.commonInput.value = "";
          this.setCommonError(commonTagLimitMessage(result));
        }
        return;
      }
      const message = commonTagMessage(result);
      this.setCommonError(message);
      if (result.duplicate || !message) {
        this.refs.commonInput.value = "";
      }
    }
    async addCommonTag(tag) {
      this.setError("");
      const result = mergeTagsWithInput(
        this.store.getTags(this.openHandle),
        tag,
        MAX_TAGS
      );
      if (result.added > 0) {
        const saved = await this.saveTags(result.tags);
        if (saved) this.close();
        return;
      }
      if (result.maxReached) {
        this.setError(`\u6700\u591A\u6DFB\u52A0 ${MAX_TAGS} \u4E2A\u6807\u7B7E`);
      } else if (result.duplicate) {
        this.setError("\u6807\u7B7E\u5DF2\u5B58\u5728");
      }
    }
    setError(message) {
      if (!message) {
        if (this.refs.error) {
          this.refs.error.hidden = true;
          this.refs.error.textContent = "";
        }
        return;
      }
      if (this.refs.error) {
        this.refs.error.hidden = false;
        this.refs.error.textContent = message;
      }
    }
    async saveTags(tags) {
      this.setError("");
      try {
        await this.store.saveTags(this.openHandle, tags);
        this.renderTags(this.store.getTags(this.openHandle));
        return true;
      } catch (error) {
        this.setError(`\u4FDD\u5B58\u5931\u8D25\uFF1A${error?.message || error}`);
        return false;
      }
    }
    async addFromInput() {
      const raw = this.refs.input.value;
      if (!raw.trim()) return;
      const result = mergeTagsWithInput(
        this.store.getTags(this.openHandle),
        raw
      );
      if (result.added > 0) {
        if (!result.maxReached) this.refs.input.value = "";
        const saved = await this.saveTags(result.tags);
        if (saved) {
          this.close();
          return;
        }
        return;
      }
      if (result.maxReached) {
        this.setError(`\u6700\u591A\u6DFB\u52A0 ${MAX_TAGS} \u4E2A\u6807\u7B7E`);
      } else if (result.tooLong) {
        this.setError(`\u6807\u7B7E\u6700\u957F ${MAX_TAG_LENGTH} \u4E2A\u5B57\u7B26`);
      } else if (result.duplicate) {
        this.setError("\u6807\u7B7E\u5DF2\u5B58\u5728");
        this.refs.input.value = "";
      } else {
        this.setError("");
        this.refs.input.value = "";
      }
    }
    destroy() {
      this.close();
      this.unsubscribe?.();
      if (this.hasCommonStorageListener) {
        globalThis.chrome.storage.onChanged.removeListener(
          this.commonStorageListener
        );
        this.hasCommonStorageListener = false;
      }
      this.host?.remove();
      this.host = null;
      this.shadow = null;
    }
  };

  // src/content/tag-store.js
  function tagsEqual(a, b) {
    return a.length === b.length && a.every((value, index) => value === b[index]);
  }
  var TagStore = class {
    constructor() {
      this.tagsByHandle = /* @__PURE__ */ new Map();
      this.listeners = /* @__PURE__ */ new Set();
      this.started = false;
      this.storageListener = (changes, areaName) => this.handleStorageChange(changes, areaName);
    }
    async init() {
      try {
        await purgeLegacyData();
      } catch {
      }
      const records = await listProfileRecords();
      this.tagsByHandle.clear();
      for (const record of records) {
        if (record.tags.length) {
          this.tagsByHandle.set(record.handle, record.tags);
        }
      }
      if (!this.started) {
        chrome.storage.onChanged.addListener(this.storageListener);
        this.started = true;
      }
    }
    getTags(handle) {
      return this.tagsByHandle.get(normalizeHandle(handle)) || [];
    }
    subscribe(listener) {
      this.listeners.add(listener);
      return () => {
        this.listeners.delete(listener);
      };
    }
    notify(handle, tags) {
      for (const listener of this.listeners) {
        try {
          listener(handle, tags);
        } catch {
        }
      }
    }
    async saveTags(handle, tags) {
      const key = normalizeHandle(handle);
      const saved = await updateProfileFields(key, { tags });
      const next = saved ? saved.tags : [];
      const current = this.tagsByHandle.get(key) || [];
      if (!tagsEqual(current, next)) {
        if (next.length) this.tagsByHandle.set(key, next);
        else this.tagsByHandle.delete(key);
        this.notify(key, next);
      } else if (!next.length) {
        this.tagsByHandle.delete(key);
      }
      return saved;
    }
    handleStorageChange(changes, areaName) {
      if (areaName !== "local") return;
      for (const [key, change] of Object.entries(changes)) {
        if (!key.startsWith(PROFILE_PREFIX)) continue;
        const handle = normalizeHandle(key.slice(PROFILE_PREFIX.length));
        const record = change.newValue ? sanitizeProfileRecord(change.newValue, handle) : null;
        const next = record?.tags || [];
        const current = this.tagsByHandle.get(handle) || [];
        if (tagsEqual(current, next)) continue;
        if (next.length) this.tagsByHandle.set(handle, next);
        else this.tagsByHandle.delete(handle);
        this.notify(handle, next);
      }
    }
    destroy() {
      if (this.started) {
        chrome.storage.onChanged.removeListener(this.storageListener);
        this.started = false;
      }
      this.listeners.clear();
      this.tagsByHandle.clear();
    }
  };

  // src/content/inline-tags.css
  var inline_tags_default = 'xla-tag-strip {\n  all: initial;\n  display: inline-flex !important;\n  align-items: center;\n  gap: 4px;\n  flex: 0 0 auto;\n  max-width: 340px;\n  margin-left: 4px;\n  vertical-align: middle;\n  color: #1d9bf0;\n  direction: ltr;\n  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,\n    "Helvetica Neue", Arial, "Noto Sans SC", "Microsoft YaHei", sans-serif;\n  font-size: 10.5px;\n  line-height: 1;\n  text-align: start;\n  white-space: nowrap;\n  pointer-events: auto;\n}\n\nxla-tag-strip button {\n  all: initial;\n  box-sizing: border-box;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  flex: 0 0 auto;\n  padding: 2px 6px;\n  border: 1px solid transparent;\n  border-radius: 999px;\n  cursor: pointer;\n  font-family: inherit;\n  font-size: 10.5px;\n  font-weight: 600;\n  line-height: 1.2;\n  white-space: nowrap;\n  transition: background 150ms ease, border-color 150ms ease, color 150ms ease;\n}\n\nxla-tag-strip button:focus-visible {\n  outline: 2px solid #1d9bf0;\n  outline-offset: 1px;\n}\n\nxla-tag-strip .xla-inline-chip {\n  max-width: 72px;\n  overflow: hidden;\n  border-color: rgba(29, 155, 240, 0.22);\n  background: rgba(29, 155, 240, 0.14);\n  color: #1d9bf0;\n  text-overflow: ellipsis;\n}\n\nxla-tag-strip .xla-inline-chip:hover {\n  background: rgba(29, 155, 240, 0.24);\n}\n\nxla-tag-strip .xla-inline-more {\n  min-width: 22px;\n  padding: 2px 5px;\n  background: rgba(127, 127, 127, 0.14);\n  color: #8b98a5;\n}\n\nxla-tag-strip .xla-inline-more:hover {\n  background: rgba(127, 127, 127, 0.24);\n  color: inherit;\n}\n\nxla-tag-strip .xla-inline-add {\n  padding: 2px 6px;\n  border: 1px dashed rgba(29, 155, 240, 0.55);\n  background: transparent;\n  color: #1d9bf0;\n}\n\nxla-tag-strip .xla-inline-add:hover {\n  border-style: solid;\n  background: rgba(29, 155, 240, 0.12);\n}\n\n/* Tweet headers have a narrow gap between the timestamp and the more menu. */\nxla-tag-strip[data-xla-location="tweet-header"] {\n  flex: 0 1 auto;\n  flex-wrap: wrap;\n  justify-content: flex-start;\n  gap: 3px;\n  min-width: 0;\n  max-width: 100%;\n  margin-right: 4px;\n  white-space: normal;\n}\n\nxla-tag-strip[data-xla-location="tweet-header"] .xla-inline-chip {\n  max-width: 140px;\n}\n\n/* Profile header display name and handle rows. */\nxla-tag-strip[data-xla-location="profile-name"],\nxla-tag-strip[data-xla-location="profile-handle"] {\n  flex: 0 1 auto;\n  flex-wrap: wrap;\n  gap: 3px;\n  min-width: 0;\n  max-width: min(340px, 100%);\n  white-space: normal;\n}\n\nxla-tag-strip[data-xla-location="profile-name"] .xla-inline-chip,\nxla-tag-strip[data-xla-location="profile-handle"] .xla-inline-chip {\n  max-width: 140px;\n}\n';

  // src/content/inline-tags.js
  var SKIP_TEXTS = /* @__PURE__ */ new Set([
    "Profile",
    "\u4E2A\u4EBA\u8D44\u6599",
    "\u4E3B\u9875",
    "Posts",
    "\u5E16\u5B50",
    "Replies",
    "\u56DE\u590D",
    "Reposts",
    "\u8F6C\u5E16",
    "Media",
    "\u5A92\u4F53",
    "Likes",
    "\u559C\u6B22",
    "Followers",
    "\u5173\u6CE8\u8005",
    "Following",
    "\u6B63\u5728\u5173\u6CE8",
    "Show more",
    "\u663E\u793A\u66F4\u591A",
    "Show less",
    "\u663E\u793A\u66F4\u5C11",
    "Show all",
    "\u663E\u793A\u5168\u90E8",
    "See all",
    "See more",
    "View all",
    "\u67E5\u770B\u66F4\u591A",
    "\u5168\u90E8",
    "Follow",
    "\u5173\u6CE8",
    "Follow back",
    "\u56DE\u5173",
    "Unfollow",
    "\u53D6\u6D88\u5173\u6CE8",
    "View profile",
    "\u67E5\u770B\u4E2A\u4EBA\u8D44\u6599",
    "Open profile",
    "Message",
    "\u53D1\u6D88\u606F",
    "More",
    "\u66F4\u591A",
    "Translate",
    "\u7FFB\u8BD1",
    "About",
    "\u5173\u4E8E",
    "Affiliates",
    "\u5173\u8054\u8D26\u53F7",
    "Lists",
    "\u5217\u8868",
    "Highlights",
    "\u4EAE\u70B9",
    "Articles",
    "\u6587\u7AE0"
  ]);
  function nodeDepth(node) {
    let depth = 0;
    let current = node;
    while (current) {
      depth += 1;
      current = current.parentElement;
    }
    return depth;
  }
  function lowestCommonAncestor(first, second) {
    if (!first || !second) return null;
    const ancestors = /* @__PURE__ */ new Set();
    for (let current = first; current; current = current.parentElement) {
      ancestors.add(current);
    }
    for (let current = second; current; current = current.parentElement) {
      if (ancestors.has(current)) return current;
    }
    return null;
  }
  function directChildContaining(parent, descendant) {
    if (!parent || !descendant) return null;
    let current = descendant;
    while (current && current.parentElement !== parent) {
      current = current.parentElement;
    }
    return current && current.parentElement === parent ? current : null;
  }
  function getStatusAuthorHandle(href) {
    if (!href) return null;
    try {
      const url = new URL(href, "https://x.com");
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts.length >= 3 && parts[1].toLowerCase() === "status") {
        return parts[0];
      }
    } catch {
    }
    return null;
  }
  var InlineTagStrip = class {
    constructor({
      doc,
      handle,
      displayHandle: displayHandle2,
      onOpen,
      maxTags = INLINE_TAG_DISPLAY_LIMIT,
      location = "user-link"
    }) {
      this.doc = doc;
      this.handle = normalizeHandle(handle);
      this.displayHandle = displayHandle2 || handle;
      this.onOpen = onOpen;
      this.maxTags = maxTags;
      const host = doc.createElement("xla-tag-strip");
      host.setAttribute("data-xla-tag-strip", "true");
      host.setAttribute("data-xla-location", location);
      host.setAttribute("data-handle", this.handle);
      host.setAttribute("role", "group");
      host.setAttribute("aria-label", `@${this.displayHandle} \u7684\u6807\u7B7E`);
      host.addEventListener("click", (event) => {
        const button = event.target.closest?.("button");
        if (!button) return;
        event.preventDefault();
        event.stopPropagation();
        this.onOpen(this.handle, this.displayHandle, button);
      });
      for (const eventName of [
        "pointerdown",
        "mousedown",
        "keydown",
        "keyup",
        "keypress",
        "input"
      ]) {
        host.addEventListener(eventName, (event) => {
          event.stopPropagation();
        });
      }
      this.host = host;
    }
    setHandle(handle, displayHandle2) {
      this.handle = normalizeHandle(handle);
      this.displayHandle = displayHandle2 || handle;
      this.host.setAttribute("data-handle", this.handle);
      this.host.setAttribute("aria-label", `@${this.displayHandle} \u7684\u6807\u7B7E`);
    }
    setTags(tags) {
      const values = Array.isArray(tags) ? tags : [];
      this.host.textContent = "";
      const limit = this.maxTags === Infinity ? values.length : Number.isFinite(this.maxTags) ? Math.max(0, Math.floor(this.maxTags)) : INLINE_TAG_DISPLAY_LIMIT;
      const visible = values.slice(0, limit);
      for (const tag of visible) {
        const chip = createElement(this.doc, "button", "xla-inline-chip", tag);
        chip.type = "button";
        chip.title = tag;
        chip.setAttribute("aria-label", `\u7F16\u8F91\u6807\u7B7E ${tag}`);
        this.host.appendChild(chip);
      }
      if (values.length > visible.length) {
        const more = createElement(
          this.doc,
          "button",
          "xla-inline-more",
          `+${values.length - visible.length}`
        );
        more.type = "button";
        more.title = `\u67E5\u770B\u5168\u90E8 ${values.length} \u4E2A\u6807\u7B7E`;
        more.setAttribute("aria-label", "\u67E5\u770B\u5168\u90E8\u6807\u7B7E");
        this.host.appendChild(more);
      }
      const add = createElement(
        this.doc,
        "button",
        "xla-inline-add",
        "+ \u6807\u7B7E"
      );
      add.type = "button";
      add.setAttribute("aria-label", `\u4E3A @${this.displayHandle} \u6DFB\u52A0\u6807\u7B7E`);
      add.title = "\u6DFB\u52A0\u6807\u7B7E";
      this.host.appendChild(add);
    }
  };
  var InlineTagManager = class {
    constructor({ document: doc }) {
      this.doc = doc;
      this.window = doc.defaultView;
      this.store = new TagStore();
      this.editor = new TagEditor({ document: doc, store: this.store });
      this.anchorStrips = /* @__PURE__ */ new WeakMap();
      this.tweetStrips = /* @__PURE__ */ new WeakMap();
      this.profileNameStrips = /* @__PURE__ */ new WeakMap();
      this.profileHandleStrips = /* @__PURE__ */ new WeakMap();
      this.hostRecords = /* @__PURE__ */ new Map();
      this.handleStrips = /* @__PURE__ */ new Map();
      this.tweetAnchorSkipped = /* @__PURE__ */ new WeakSet();
      this.scanGeneration = 0;
      this.observer = null;
      this.scanTimer = null;
      this.started = false;
      this.unsubscribe = this.store.subscribe((handle, tags) => {
        const strips = this.handleStrips.get(handle);
        if (!strips) return;
        for (const strip of strips) strip.setTags(tags);
      });
      this.boundScan = () => this.scan();
    }
    async start() {
      if (this.started) return;
      this.started = true;
      try {
        this.injectStyles();
      } catch (error) {
        console.warn("[XLA] inline tag style injection failed:", error);
      }
      try {
        this.observer = new this.window.MutationObserver(
          () => this.scheduleScan()
        );
        this.observer.observe(this.doc.documentElement, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["href"]
        });
        this.window.addEventListener("popstate", this.boundScan);
      } catch (error) {
        console.warn("[XLA] inline tag observer setup failed:", error);
      }
      try {
        await this.store.init();
      } catch (error) {
        console.warn("[XLA] tag store failed to initialize:", error);
      }
      try {
        this.scan();
      } catch (error) {
        console.warn("[XLA] initial inline tag scan failed:", error);
      }
    }
    injectStyles() {
      if (this.doc.getElementById("xla-inline-tag-style")) return;
      const style = this.doc.createElement("style");
      style.id = "xla-inline-tag-style";
      style.textContent = inline_tags_default;
      (this.doc.head || this.doc.documentElement).appendChild(style);
    }
    scheduleScan() {
      if (!this.started || this.scanTimer) return;
      this.scanTimer = this.window.setTimeout(() => {
        this.scanTimer = null;
        this.scan();
      }, 180);
    }
    scan() {
      if (!this.doc.body) return;
      const generation = ++this.scanGeneration;
      this.tweetAnchorSkipped = /* @__PURE__ */ new WeakSet();
      try {
        this.scanTweetHeaders(generation);
      } catch (error) {
        console.warn("[XLA] tweet header tag scan failed:", error);
      }
      const anchors = this.doc.querySelectorAll("a[href]");
      for (const anchor of anchors) {
        if (this.tweetAnchorSkipped.has(anchor)) continue;
        try {
          const href = anchor.getAttribute("href");
          if (!href) continue;
          const handle = getUserLinkHandle(href);
          if (!handle) continue;
          const text = String(anchor.textContent || "").trim();
          if (!text || text.startsWith("@") || text.length > 80) continue;
          if (SKIP_TEXTS.has(text)) continue;
          if (this.isExcludedAnchor(anchor)) continue;
          this.ensureAnchorStrip(anchor, handle, text, generation);
        } catch (error) {
          console.warn("[XLA] failed to tag user link:", error);
        }
      }
      const pageHandle = getProfileHandleFromUrl(
        this.window.location.href
      );
      if (pageHandle) {
        let header = null;
        try {
          header = findProfileHeader(this.doc, pageHandle);
        } catch (error) {
          console.warn("[XLA] profile header lookup failed:", error);
        }
        if (header) {
          try {
            this.ensureProfileNameStrip(header, pageHandle, generation);
          } catch (error) {
            console.warn("[XLA] profile display-name tag failed:", error);
          }
          try {
            this.ensureProfileHandleStrip(header, pageHandle, generation);
          } catch (error) {
            console.warn("[XLA] profile handle tag failed:", error);
          }
        } else {
          try {
            this.ensureProfileStripsFallback(pageHandle, generation);
          } catch (error) {
            console.warn("[XLA] profile fallback tag failed:", error);
          }
        }
      }
      try {
        this.removeStaleRecords(generation);
      } catch (error) {
        console.warn("[XLA] stale tag cleanup failed:", error);
      }
    }
    scanTweetHeaders(generation) {
      const processedGroups = /* @__PURE__ */ new Set();
      for (const time of this.doc.querySelectorAll("article time")) {
        const article = time.closest("article");
        if (!article) continue;
        this.ensureTweetTimeStrip(
          article,
          time,
          generation,
          processedGroups
        );
      }
    }
    ensureTweetTimeStrip(article, time, generation, processedGroups) {
      const timeLink = time.closest("a[href]");
      const rawHandle = timeLink ? getStatusAuthorHandle(timeLink.getAttribute("href")) : null;
      if (!rawHandle) return;
      const handle = normalizeHandle(rawHandle);
      if (!handle) return;
      const tweetTexts = Array.from(
        article.querySelectorAll(
          '[data-testid="tweetText"], div[lang][class*="whitespace-pre-wrap"], div[class*="whitespace-pre-wrap"]'
        )
      );
      const userLinks = Array.from(article.querySelectorAll("a[href]")).map((anchor) => {
        const anchorHandle = getUserLinkHandle(
          anchor.getAttribute("href")
        );
        return {
          anchor,
          handle: anchorHandle ? normalizeHandle(anchorHandle) : null,
          text: String(anchor.textContent || "").trim()
        };
      }).filter((link) => link.handle === handle);
      if (!userLinks.length) return;
      const pickGroup = (candidates) => {
        let bestGroup = null;
        let bestDepth = -1;
        for (const link of candidates) {
          const group = lowestCommonAncestor(time, link.anchor);
          if (!group || group === article) continue;
          if (tweetTexts.some((text) => group.contains(text))) continue;
          const depth = nodeDepth(group);
          if (depth > bestDepth) {
            bestGroup = group;
            bestDepth = depth;
          }
        }
        return bestGroup;
      };
      const displayLinks = userLinks.filter(
        (link) => link.text && !link.text.startsWith("@") && !SKIP_TEXTS.has(link.text)
      );
      const handleLinks = userLinks.filter(
        (link) => link.text.startsWith("@")
      );
      const authorGroup = pickGroup(displayLinks) || pickGroup(handleLinks);
      if (!authorGroup || processedGroups.has(authorGroup)) return;
      processedGroups.add(authorGroup);
      const timeBranch = directChildContaining(authorGroup, time);
      if (!timeBranch) return;
      let record = this.tweetStrips.get(authorGroup);
      if (record && record.host.isConnected && record.container === authorGroup) {
        if (record.handle !== handle) {
          this.changeHandle(record, handle, rawHandle);
        }
        if (timeBranch.nextElementSibling !== record.host) {
          timeBranch.insertAdjacentElement("afterend", record.host);
        }
        record.generation = generation;
      } else {
        if (record) this.removeRecord(record);
        const strip = this.createStrip(handle, rawHandle, {
          maxTags: Infinity,
          location: "tweet-header"
        });
        timeBranch.insertAdjacentElement("afterend", strip.host);
        record = {
          kind: "tweet",
          host: strip.host,
          strip,
          handle,
          container: authorGroup
        };
        this.tweetStrips.set(authorGroup, record);
        this.registerRecord(record);
        record.generation = generation;
      }
      for (const link of userLinks) {
        if (!link.text || link.text.startsWith("@") || SKIP_TEXTS.has(link.text) || !authorGroup.contains(link.anchor)) {
          continue;
        }
        this.tweetAnchorSkipped.add(link.anchor);
        const generic = this.anchorStrips.get(link.anchor);
        if (generic) this.removeRecord(generic);
      }
    }
    isExcludedAnchor(anchor) {
      if (anchor.closest('[data-testid="tweetText"]')) return true;
      if (anchor.closest('[class*="whitespace-pre-wrap"]')) return true;
      if (anchor.closest('[class*="letterforms-chirp"]')) return true;
      if (anchor.closest("h1")) return true;
      if (anchor.closest("nav")) return true;
      if (anchor.closest('[role="tablist"]')) return true;
      if (anchor.getAttribute("role") === "tab") return true;
      if (anchor.closest("xla-tag-strip")) return true;
      if (anchor.closest("xla-tag-editor")) return true;
      return false;
    }
    ensureAnchorStrip(anchor, rawHandle, displayText, generation) {
      const handle = normalizeHandle(rawHandle);
      if (!handle) return;
      const existing = this.anchorStrips.get(anchor);
      if (existing && existing.host.isConnected) {
        if (existing.handle !== handle) {
          this.changeHandle(existing, handle, rawHandle);
        }
        if (anchor.nextElementSibling !== existing.host) {
          anchor.insertAdjacentElement("afterend", existing.host);
        }
        existing.generation = generation;
        return;
      }
      if (anchor.nextElementSibling?.tagName === "XLA-TAG-STRIP") {
        anchor.nextElementSibling.remove();
      }
      const displayHandle2 = rawHandle || displayText;
      const strip = this.createStrip(handle, displayHandle2, {
        location: "user-link"
      });
      anchor.insertAdjacentElement("afterend", strip.host);
      const record = {
        kind: "anchor",
        host: strip.host,
        strip,
        handle,
        anchor
      };
      this.anchorStrips.set(anchor, record);
      this.registerRecord(record);
      record.generation = generation;
    }
    ensureProfileNameStrip(header, rawHandle, generation) {
      const h1 = header?.querySelector?.("h1");
      this.ensureProfileNameStripForH1(h1, rawHandle, generation);
    }
    ensureProfileNameStripForH1(h1, rawHandle, generation) {
      const normalized = normalizeHandle(rawHandle);
      if (!normalized || !h1 || h1.closest("a")) return;
      const container = h1.parentElement;
      if (!container) return;
      const existing = this.profileNameStrips.get(container);
      if (existing && existing.host.isConnected) {
        if (existing.handle !== normalized) {
          this.changeHandle(existing, normalized, rawHandle);
        }
        if (container.lastElementChild !== existing.host) {
          container.appendChild(existing.host);
        }
        existing.generation = generation;
        return;
      }
      if (existing) this.removeRecord(existing);
      for (const child of Array.from(container.children)) {
        if (child.tagName === "XLA-TAG-STRIP") child.remove();
      }
      const strip = this.createStrip(normalized, rawHandle, {
        maxTags: Infinity,
        location: "profile-name"
      });
      container.appendChild(strip.host);
      const record = {
        kind: "profile-name",
        host: strip.host,
        strip,
        handle: normalized,
        container
      };
      this.profileNameStrips.set(container, record);
      this.registerRecord(record);
      record.generation = generation;
    }
    ensureProfileHandleStrip(header, rawHandle, generation) {
      const normalized = normalizeHandle(rawHandle);
      if (!normalized) return;
      const handleSpan = findHandleSpan(header, normalized);
      if (!handleSpan) return;
      this.ensureProfileHandleStripForInsertionRef(
        handleSpan.element.closest("a") || handleSpan.element,
        rawHandle,
        generation
      );
    }
    ensureProfileHandleStripForInsertionRef(insertionRef, rawHandle, generation) {
      const normalized = normalizeHandle(rawHandle);
      if (!normalized || !insertionRef) return;
      const container = insertionRef.parentElement;
      if (!container) return;
      const existing = this.profileHandleStrips.get(insertionRef);
      if (existing && existing.host.isConnected) {
        if (existing.handle !== normalized) {
          this.changeHandle(existing, normalized, rawHandle);
        }
        if (insertionRef.nextElementSibling !== existing.host) {
          insertionRef.insertAdjacentElement("afterend", existing.host);
        }
        existing.generation = generation;
        return;
      }
      if (existing) this.removeRecord(existing);
      const strip = this.createStrip(normalized, rawHandle, {
        maxTags: Infinity,
        location: "profile-handle"
      });
      insertionRef.insertAdjacentElement("afterend", strip.host);
      const record = {
        kind: "profile-handle",
        host: strip.host,
        strip,
        handle: normalized,
        insertionRef
      };
      this.profileHandleStrips.set(insertionRef, record);
      this.registerRecord(record);
      record.generation = generation;
    }
    ensureProfileStripsFallback(rawHandle, generation) {
      const normalized = normalizeHandle(rawHandle);
      if (!normalized) return;
      const scope = this.doc.querySelector("main") || this.doc;
      const h1 = scope.querySelector("h1");
      if (h1) {
        this.ensureProfileNameStripForH1(h1, rawHandle, generation);
      }
      const handleSpan = findHandleSpan(scope, normalized);
      if (handleSpan) {
        this.ensureProfileHandleStripForInsertionRef(
          handleSpan.element.closest("a") || handleSpan.element,
          rawHandle,
          generation
        );
        return;
      }
      const handleAnchor = Array.from(
        scope.querySelectorAll("a[href]")
      ).find((anchor) => {
        const handle = getUserLinkHandle(anchor.getAttribute("href"));
        const text = String(anchor.textContent || "").trim();
        return handle && normalizeHandle(handle) === normalized && text.toLowerCase() === `@${normalized}`;
      });
      if (handleAnchor) {
        this.ensureProfileHandleStripForInsertionRef(
          handleAnchor,
          rawHandle,
          generation
        );
      }
    }
    createStrip(handle, displayHandle2, options = {}) {
      const strip = new InlineTagStrip({
        doc: this.doc,
        handle,
        displayHandle: displayHandle2,
        location: options.location || "user-link",
        maxTags: options.maxTags,
        onOpen: (stripHandle, stripDisplay, trigger) => {
          this.editor.openFor({
            handle: stripHandle,
            displayHandle: stripDisplay,
            trigger
          });
        }
      });
      strip.setTags(this.store.getTags(handle));
      return strip;
    }
    changeHandle(record, handle, displayHandle2) {
      const previousHandle = record.handle;
      const strips = this.handleStrips.get(previousHandle);
      if (strips) {
        strips.delete(record.strip);
        if (!strips.size) this.handleStrips.delete(previousHandle);
      }
      record.handle = handle;
      record.strip.setHandle(handle, displayHandle2);
      record.strip.setTags(this.store.getTags(handle));
      let next = this.handleStrips.get(handle);
      if (!next) {
        next = /* @__PURE__ */ new Set();
        this.handleStrips.set(handle, next);
      }
      next.add(record.strip);
    }
    registerRecord(record) {
      this.hostRecords.set(record.host, record);
      let strips = this.handleStrips.get(record.handle);
      if (!strips) {
        strips = /* @__PURE__ */ new Set();
        this.handleStrips.set(record.handle, strips);
      }
      strips.add(record.strip);
    }
    removeRecord(record) {
      if (record.host.isConnected) record.host.remove();
      this.hostRecords.delete(record.host);
      const strips = this.handleStrips.get(record.handle);
      if (strips) {
        strips.delete(record.strip);
        if (!strips.size) this.handleStrips.delete(record.handle);
      }
      if (record.kind === "anchor") {
        if (this.anchorStrips.get(record.anchor) === record) {
          this.anchorStrips.delete(record.anchor);
        }
      } else if (record.kind === "tweet") {
        if (this.tweetStrips.get(record.container) === record) {
          this.tweetStrips.delete(record.container);
        }
      } else if (record.kind === "profile-handle") {
        if (this.profileHandleStrips.get(record.insertionRef) === record) {
          this.profileHandleStrips.delete(record.insertionRef);
        }
      } else if (record.kind === "profile-name") {
        if (this.profileNameStrips.get(record.container) === record) {
          this.profileNameStrips.delete(record.container);
        }
      }
    }
    removeStaleRecords(generation) {
      for (const record of Array.from(this.hostRecords.values())) {
        if (record.generation !== generation) {
          this.removeRecord(record);
        }
      }
    }
    destroy() {
      if (this.observer) {
        this.observer.disconnect();
        this.observer = null;
      }
      if (this.scanTimer) {
        this.window.clearTimeout(this.scanTimer);
        this.scanTimer = null;
      }
      this.window.removeEventListener("popstate", this.boundScan);
      this.unsubscribe?.();
      this.editor.destroy();
      for (const record of Array.from(this.hostRecords.values())) {
        this.removeRecord(record);
      }
      this.store.destroy();
      this.doc.getElementById("xla-inline-tag-style")?.remove();
      this.started = false;
    }
  };

  // src/content/index.js
  var ROUTE_POLL_MS = 700;
  var PROFILE_READY_POLL_MS = 250;
  var PROFILE_READY_ATTEMPTS = 40;
  var PROFILE_MOUNT_GRACE_MS = 1200;
  var currentHandle = null;
  var currentPanel = null;
  var notesMounting = false;
  var panelOpen = true;
  var panelClosed = false;
  var routeGeneration = 0;
  var lastTheme = null;
  var inlineTagManager = null;
  function scrapeCurrentProfile() {
    return scrapeProfileFromDocument(document, window.location.href);
  }
  function safeScrapeCurrentProfile() {
    try {
      return scrapeCurrentProfile();
    } catch (error) {
      console.warn("[XLA] failed to read profile DOM:", error);
      return null;
    }
  }
  function profileRouteMatches(handle) {
    const live = getProfileHandleFromUrl(window.location.href);
    return Boolean(live) && normalizeHandle(live) === handle;
  }
  function fallbackProfile(rawHandle) {
    return {
      handle: normalizeHandle(rawHandle),
      handleDisplay: rawHandle,
      displayName: "",
      avatarUrl: "",
      hasProfileData: false
    };
  }
  function readProfileForHandle(rawHandle) {
    const profile = safeScrapeCurrentProfile();
    if (!profile) return null;
    if (normalizeHandle(profile.handle) !== normalizeHandle(rawHandle)) {
      return null;
    }
    return profile;
  }
  function buildProfileMetaUpdate(profile, record, handle) {
    if (!record || !profile?.hasProfileData) return null;
    const meta = {};
    if (profile.handleDisplay && record.handleDisplay !== profile.handleDisplay) {
      meta.handleDisplay = profile.handleDisplay;
    }
    if (profile.avatarUrl && record.avatarUrl !== profile.avatarUrl) {
      meta.avatarUrl = profile.avatarUrl;
    }
    const profileNameUsable = profile.displayName && normalizeHandle(profile.displayName) !== handle;
    if (profileNameUsable && record.displayName !== profile.displayName) {
      meta.displayName = profile.displayName;
    }
    return Object.keys(meta).length ? meta : null;
  }
  async function backfillProfileMetadata(handle, profile, record) {
    const meta = buildProfileMetaUpdate(profile, record, handle);
    if (!meta) return;
    try {
      await updateProfileFields(handle, {}, meta);
    } catch (error) {
      console.warn("[XLA] failed to save profile metadata:", error);
    }
  }
  async function saveProfileMetadata(handle, profile, record, generation) {
    if (!record || !profile?.hasProfileData || generation !== routeGeneration || currentHandle !== handle || !profileRouteMatches(handle)) {
      return;
    }
    await backfillProfileMetadata(handle, profile, record);
  }
  async function waitForProfile(handle, generation) {
    for (let attempt = 0; attempt < PROFILE_READY_ATTEMPTS; attempt += 1) {
      if (generation !== routeGeneration) return null;
      const urlHandle = getProfileHandleFromUrl(window.location.href);
      if (!urlHandle || normalizeHandle(urlHandle) !== handle) return null;
      const profile = safeScrapeCurrentProfile();
      if (profile && normalizeHandle(profile.handle) === handle && profile.hasProfileData) {
        return profile;
      }
      await sleep(PROFILE_READY_POLL_MS);
    }
    if (generation !== routeGeneration) return null;
    if (!profileRouteMatches(handle)) return null;
    return safeScrapeCurrentProfile();
  }
  function waitForProfileWithGrace(profilePromise, graceMs) {
    let timer = null;
    const grace = new Promise((resolve) => {
      timer = setTimeout(() => resolve(null), graceMs);
    });
    return Promise.race([profilePromise, grace]).finally(() => {
      if (timer) clearTimeout(timer);
    });
  }
  async function hydrateProfileAfterMount({
    handle,
    generation,
    profilePromise,
    record
  }) {
    let profile;
    try {
      profile = await profilePromise;
    } catch {
      return;
    }
    if (!profile?.hasProfileData || generation !== routeGeneration || currentHandle !== handle || !profileRouteMatches(handle) || !currentPanel) {
      return;
    }
    currentPanel.updateProfile(profile);
    inlineTagManager?.scan();
    await saveProfileMetadata(handle, profile, record, generation);
  }
  async function mount(rawHandle) {
    const handle = normalizeHandle(rawHandle);
    if (!handle) return;
    const generation = ++routeGeneration;
    currentHandle = handle;
    lastTheme = null;
    if (currentPanel) {
      currentPanel.destroy();
      currentPanel = null;
    }
    const profilePromise = waitForProfile(handle, generation);
    const initialProfilePromise = waitForProfileWithGrace(
      profilePromise,
      PROFILE_MOUNT_GRACE_MS
    );
    let settings;
    let record;
    try {
      [settings, record] = await Promise.all([
        getSettings(),
        getProfileRecord(handle)
      ]);
    } catch (error) {
      console.warn("[XLA] failed to read local data:", error);
      if (generation === routeGeneration) {
        currentHandle = null;
      }
      return;
    }
    if (generation !== routeGeneration) return;
    if (!profileRouteMatches(handle)) return;
    let initialProfile = null;
    try {
      initialProfile = await initialProfilePromise;
    } catch (error) {
      console.warn("[XLA] profile wait failed, using fallback:", error);
    }
    if (generation !== routeGeneration) return;
    if (!profileRouteMatches(handle)) return;
    const profileLoaded = Boolean(initialProfile?.hasProfileData);
    const profile = profileLoaded ? initialProfile : fallbackProfile(rawHandle);
    if (currentPanel) {
      currentPanel.destroy();
      currentPanel = null;
    }
    currentPanel = new AssistantPanel({
      document,
      mode: "profile",
      handle: rawHandle,
      profile,
      record,
      settings,
      isOpen: panelOpen,
      isClosed: panelClosed,
      onVisibilityChange: (open, closed) => {
        panelOpen = open;
        if (typeof closed === "boolean") panelClosed = closed;
      },
      onRefreshProfile: () => readProfileForHandle(handle)
    });
    const theme = detectXTheme(document);
    lastTheme = theme;
    currentPanel.setTheme(theme);
    inlineTagManager?.scan();
    if (profileLoaded) {
      void saveProfileMetadata(handle, profile, record, generation);
    } else {
      void hydrateProfileAfterMount({
        handle,
        generation,
        profilePromise,
        record
      });
    }
  }
  function isHomeRoute() {
    const path = window.location.pathname.replace(/\/+$/, "") || "/";
    return path === "/home";
  }
  async function mountHomeNotes() {
    if (currentPanel || notesMounting || !isHomeRoute()) return;
    notesMounting = true;
    const generation = ++routeGeneration;
    currentHandle = null;
    lastTheme = null;
    let settings;
    try {
      settings = await getSettings();
    } catch {
      settings = sanitizeSettings({});
    }
    notesMounting = false;
    if (generation !== routeGeneration || !isHomeRoute() || currentPanel) {
      return;
    }
    currentPanel = new AssistantPanel({
      document,
      mode: "notes",
      settings,
      isOpen: true,
      isClosed: false
    });
    const theme = detectXTheme(document);
    lastTheme = theme;
    currentPanel.setTheme(theme);
    inlineTagManager?.scan();
  }
  function updatePanelTheme() {
    if (!currentPanel) return;
    const theme = detectXTheme(document);
    if (theme === lastTheme) return;
    lastTheme = theme;
    currentPanel.setTheme(theme);
  }
  function unmount() {
    routeGeneration += 1;
    currentHandle = null;
    lastTheme = null;
    if (currentPanel) {
      currentPanel.destroy();
      currentPanel = null;
    }
    inlineTagManager?.scan();
  }
  function tick() {
    const rawHandle = getProfileHandleFromUrl(window.location.href);
    if (!rawHandle) {
      if (isHomeRoute()) {
        if (currentHandle) unmount();
        if (!currentPanel && !notesMounting) {
          void mountHomeNotes();
        } else {
          updatePanelTheme();
        }
      } else if (currentHandle || currentPanel) {
        unmount();
      }
      return;
    }
    const handle = normalizeHandle(rawHandle);
    if (handle !== currentHandle) {
      void mount(rawHandle);
      return;
    }
    updatePanelTheme();
  }
  async function initialize() {
    try {
      const settings = await getSettings();
      panelOpen = Boolean(settings.autoOpen);
    } catch {
      panelOpen = true;
    }
    inlineTagManager = new InlineTagManager({ document });
    try {
      await inlineTagManager.start();
    } catch (error) {
      console.warn("[XLA] inline tag manager failed to start:", error);
    }
    tick();
    window.setInterval(tick, ROUTE_POLL_MS);
    window.addEventListener("popstate", tick);
    window.addEventListener("hashchange", tick);
    window.addEventListener("focus", () => inlineTagManager?.scan());
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        tick();
        inlineTagManager?.scan();
      }
    });
    window.addEventListener("pagehide", () => {
      if (currentPanel) void currentPanel.flushSave();
    });
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message?.type !== "xla:showPanel") return false;
      if (currentPanel) {
        if (currentHandle) {
          panelOpen = true;
          panelClosed = false;
        }
        currentPanel.reopen();
        sendResponse({ ok: true });
        return false;
      }
      sendResponse({ ok: false, error: "no-panel" });
      return false;
    });
  }
  void initialize();
})();
