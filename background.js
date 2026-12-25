(() => {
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

  // src/shared/profile-sync.js
  var SYNDICATION_PROFILE_URL = "https://syndication.twitter.com/srv/timeline-profile/screen-name/";
  var NEXT_DATA_PATTERN = /<script[^>]*\bid=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i;
  function toLargeAvatar(value) {
    return String(value || "").replace(
      /_(normal|bigger|mini)(\.[a-z0-9]+)(\?.*)?$/i,
      "_400x400$2$3"
    );
  }
  function isProfileUser(value, handle) {
    return Boolean(
      value && typeof value === "object" && value.screen_name && value.name && value.profile_image_url_https && normalizeHandle(value.screen_name) === handle
    );
  }
  function findProfileUser(root, handle) {
    const stack = [{ value: root, depth: 0 }];
    let visited = 0;
    while (stack.length && visited < 6e4) {
      const { value, depth } = stack.pop();
      if (!value || typeof value !== "object" || depth > 12) continue;
      visited += 1;
      if (Array.isArray(value)) {
        for (let index = value.length - 1; index >= 0; index -= 1) {
          stack.push({ value: value[index], depth: depth + 1 });
        }
        continue;
      }
      if (isProfileUser(value, handle)) return value;
      for (const child of Object.values(value)) {
        if (child && typeof child === "object") {
          stack.push({ value: child, depth: depth + 1 });
        }
      }
    }
    return null;
  }
  function parseSyndicationProfile(html, rawHandle) {
    const handle = normalizeHandle(rawHandle);
    if (!isValidHandle(handle)) return null;
    const match = String(html || "").match(NEXT_DATA_PATTERN);
    if (!match) return null;
    let payload;
    try {
      payload = JSON.parse(match[1]);
    } catch {
      return null;
    }
    const pageProps = payload?.props?.pageProps;
    if (!pageProps) return null;
    const pageHandle = normalizeHandle(pageProps?.headerProps?.screenName);
    if (pageHandle && pageHandle !== handle) return null;
    const user = findProfileUser(pageProps, handle);
    if (!user) return null;
    return {
      handle,
      handleDisplay: String(user.screen_name || rawHandle),
      displayName: String(user.name || "").trim(),
      avatarUrl: normalizeProfileImageUrl(
        toLargeAvatar(user.profile_image_url_https)
      )
    };
  }
  async function fetchSyndicationProfile(rawHandle, {
    fetchImpl = globalThis.fetch,
    timeoutMs = 25e3,
    retryDelays = [800, 1600]
  } = {}) {
    const handle = normalizeHandle(rawHandle);
    if (!isValidHandle(handle)) {
      throw new Error("\u65E0\u6548\u7684 X handle");
    }
    if (typeof fetchImpl !== "function") {
      throw new Error("\u5F53\u524D\u73AF\u5883\u65E0\u6CD5\u8BF7\u6C42 X \u516C\u5F00\u8D44\u6599");
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const url = `${SYNDICATION_PROFILE_URL}${encodeURIComponent(handle)}`;
      let response;
      for (let attempt = 0; attempt <= retryDelays.length; attempt += 1) {
        response = await fetchImpl(url, {
          credentials: "omit",
          cache: "no-store",
          signal: controller.signal
        });
        if (response.ok) break;
        const retryable = response.status === 429 || response.status >= 500;
        if (retryable && attempt < retryDelays.length) {
          await new Promise(
            (resolve) => setTimeout(resolve, retryDelays[attempt])
          );
          continue;
        }
        throw new Error(`X \u516C\u5F00\u9875\u9762\u8FD4\u56DE ${response.status}`);
      }
      if (!response.ok) {
        throw new Error(`X \u516C\u5F00\u9875\u9762\u8FD4\u56DE ${response.status}`);
      }
      const html = await response.text();
      const profile = parseSyndicationProfile(html, handle);
      if (!profile) {
        throw new Error(`\u6CA1\u6709\u627E\u5230 @${handle} \u7684\u516C\u5F00\u663E\u793A\u540D\u548C\u5934\u50CF`);
      }
      if (!profile.displayName || !profile.avatarUrl) {
        throw new Error(`@${handle} \u7684\u516C\u5F00\u8D44\u6599\u4E0D\u5B8C\u6574`);
      }
      return profile;
    } finally {
      clearTimeout(timer);
    }
  }

  // src/shared/util.js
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

  // src/background/index.js
  async function ensureDefaults() {
    const stored = await chrome.storage.local.get(SETTINGS_KEY);
    if (!stored[SETTINGS_KEY]) {
      await chrome.storage.local.set({
        [SETTINGS_KEY]: { ...DEFAULT_SETTINGS }
      });
    }
  }
  async function migrateLegacyData() {
    await ensureDefaults();
    await purgeLegacyData();
  }
  chrome.runtime.onInstalled.addListener(() => {
    void migrateLegacyData();
  });
  chrome.runtime.onStartup.addListener(() => {
    void purgeLegacyData();
  });
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "xla:openOptions") {
      Promise.resolve().then(() => chrome.runtime.openOptionsPage()).then(() => sendResponse({ ok: true })).catch((error) => sendResponse({ ok: false, error: String(error) }));
      return true;
    }
    if (message?.type === "xla:syncProfile") {
      const handle = normalizeHandle(message.handle);
      if (!isValidHandle(handle)) {
        sendResponse({ ok: false, error: "\u65E0\u6548\u7684 X handle" });
        return false;
      }
      Promise.resolve().then(() => fetchSyndicationProfile(handle)).then((profile) => sendResponse({ ok: true, profile })).catch(
        (error) => sendResponse({
          ok: false,
          error: String(error?.message || error)
        })
      );
      return true;
    }
    return false;
  });
})();
