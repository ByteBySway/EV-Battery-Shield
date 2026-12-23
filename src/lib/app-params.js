const isNode = typeof window === 'undefined';

const createMemoryStorage = () => {
	const store = new Map();
	return {
		getItem: (key) => (store.has(key) ? store.get(key) : null),
		setItem: (key, value) => { store.set(key, String(value)); },
		removeItem: (key) => { store.delete(key); },
	};
};

const storage = isNode ? createMemoryStorage() : window.localStorage;

const normalizeValue = (value) => {
	if (value === undefined || value === null) return null;
	const trimmed = String(value).trim();
	if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return null;
	return trimmed;
};

const toSnakeCase = (str) => {
	return str.replace(/([A-Z])/g, '_$1').toLowerCase();
};

const getAppParamValue = (paramName, { defaultValue = undefined, removeFromUrl = false } = {}) => {
	const normalizedDefault = normalizeValue(defaultValue);
	if (isNode) {
		return normalizedDefault;
	}
	const storageKey = `base44_${toSnakeCase(paramName)}`;
	const urlParams = new URLSearchParams(window.location.search);
	const searchParam = normalizeValue(urlParams.get(paramName));
	if (removeFromUrl && urlParams.has(paramName)) {
		urlParams.delete(paramName);
		const newUrl = `${window.location.pathname}${urlParams.toString() ? `?${urlParams.toString()}` : ""}${window.location.hash}`;
		window.history.replaceState({}, document.title, newUrl);
	}
	if (searchParam) {
		storage.setItem(storageKey, searchParam);
		return searchParam;
	}
	if (normalizedDefault) {
		storage.setItem(storageKey, normalizedDefault);
		return normalizedDefault;
	}
	const storedValue = normalizeValue(storage.getItem(storageKey));
	if (storedValue) {
		return storedValue;
	}
	return null;
};

const getAppParams = () => {
	if (getAppParamValue("clear_access_token") === 'true') {
		storage.removeItem('base44_access_token');
		storage.removeItem('token');
	}
	const env = /** @type {any} */ (import.meta).env || {};
	return {
		appId: getAppParamValue("app_id", { defaultValue: env.VITE_BASE44_APP_ID }),
		serverUrl: getAppParamValue("server_url", { defaultValue: env.VITE_BASE44_BACKEND_URL }),
		token: getAppParamValue("access_token", { removeFromUrl: true }),
		fromUrl: getAppParamValue("from_url", { defaultValue: isNode ? null : window.location.href }),
		functionsVersion: getAppParamValue("functions_version"),
	};
};

export const appParams = {
	...getAppParams()
};

export const isValidServerUrl = (url) => {
	if (!url || typeof url !== 'string') return false;
	try {
		const parsed = new URL(url);
		return parsed.protocol === 'http:' || parsed.protocol === 'https:';
	} catch {
		return false;
	}
};
