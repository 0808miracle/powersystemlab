/**
 * Deep-Linking & State Serialization Utility for Power Systems Lab
 * Serializes lab parameters into base64 and clean URL search query parameters.
 * Supports hydration on page load for SEO and shareable coordination scenarios.
 */

// Mapping of Lab IDs to URL path slugs
export const LAB_SLUG_MAP = {
  fuse_lab: 'fuse',
  mcb_lab: 'mcb',
  mccb_lab: 'mccb',
  relay_lab: 'relay',
  acb_lab: 'acb',
  rcd_lab: 'rcd',
  cable_lab: 'cable',
  arcflash_lab: 'arcflash',
  selectivity_lab: 'selectivity',
  transformer_lab: 'transformer',
  motor_lab: 'motor'
};

export const SLUG_TO_LAB_MAP = Object.entries(LAB_SLUG_MAP).reduce((acc, [labId, slug]) => {
  acc[slug] = labId;
  return acc;
}, {});

/**
 * Base64 encode JSON safely for UTF-8 strings
 */
export function encodeBase64State(obj) {
  try {
    const jsonStr = JSON.stringify(obj);
    return btoa(encodeURIComponent(jsonStr).replace(/%([0-9A-F]{2})/g, (match, p1) => {
      return String.fromCharCode(parseInt(p1, 16));
    }));
  } catch (e) {
    return '';
  }
}

/**
 * Base64 decode JSON safely
 */
export function decodeBase64State(base64Str) {
  try {
    const jsonStr = decodeURIComponent(Array.prototype.map.call(atob(base64Str), (c) => {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonStr);
  } catch (e) {
    return null;
  }
}

/**
 * Serialize lab state object into URL search params and update browser address bar silently
 */
export function updateLabUrlState(labId, stateParams) {
  if (typeof window === 'undefined') return;

  const slug = LAB_SLUG_MAP[labId] || labId.replace('_lab', '');
  const searchParams = new URLSearchParams();

  // Create clean parameter key-values
  Object.entries(stateParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  // Base64 payload for complete state recovery
  const base64Str = encodeBase64State(stateParams);
  if (base64Str) {
    searchParams.set('state', base64Str);
  }

  const queryString = searchParams.toString();
  const newUrl = `/lab/${slug}${queryString ? `?${queryString}` : ''}`;

  if (window.location.pathname + window.location.search !== newUrl) {
    window.history.replaceState(null, '', newUrl);
  }
}

/**
 * Hydrate lab state from URL search params on page load
 */
export function parseUrlLabState() {
  if (typeof window === 'undefined') return { labId: null, params: {} };

  const searchParams = new URLSearchParams(window.location.search);
  const base64Param = searchParams.get('state') || searchParams.get('s');

  let params = {};

  // 1. If base64 state present, decode first
  if (base64Param) {
    const decoded = decodeBase64State(base64Param);
    if (decoded && typeof decoded === 'object') {
      params = { ...decoded };
    }
  }

  // 2. Parse direct URL query key-values (takes precedence)
  searchParams.forEach((value, key) => {
    if (key !== 'state' && key !== 's') {
      // Cast numeric strings or boolean strings
      if (value === 'true') params[key] = true;
      else if (value === 'false') params[key] = false;
      else if (!isNaN(Number(value)) && value.trim() !== '') params[key] = Number(value);
      else params[key] = value;
    }
  });

  // Determine active lab from URL path
  const path = window.location.pathname;
  let labId = null;
  Object.entries(LAB_SLUG_MAP).forEach(([id, slug]) => {
    if (path.includes(`/lab/${slug}`)) {
      labId = id;
    }
  });

  return { labId, params };
}

/**
 * Get absolute shareable link URL for current scenario
 */
export function getShareableScenarioUrl() {
  if (typeof window === 'undefined') return '';
  return window.location.href;
}
