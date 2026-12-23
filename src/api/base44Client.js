import { createClient } from '@base44/sdk';
import { appParams, isValidServerUrl } from '@/lib/app-params';

const { appId, serverUrl, token, functionsVersion } = appParams;

export const isBase44Configured = Boolean(appId && isValidServerUrl(serverUrl));

const STORAGE_PREFIX = 'ev_shield_';

const DEFAULT_DATA = {
  BatteryReading: [],
  Alert: [],
  GreenEnergy: [
    {
      id: 'eco-default-1',
      date: new Date().toISOString(),
      energy_saved_kwh: 234.5,
      co2_reduced_kg: 89.2,
      eco_score: 87,
      trees_equivalent: 4,
      optimal_charge_start: '11:00 PM',
      optimal_charge_end: '6:00 AM',
    },
  ],
  BatterySettings: [
    {
      id: 'settings-default-1',
      battery_id: 'EV-001',
      battery_name: 'My EV',
      temp_warning_threshold: 45,
      temp_critical_threshold: 55,
      voltage_min_threshold: 350,
      voltage_max_threshold: 420,
      notifications_enabled: true,
      sound_alerts_enabled: true,
      unit_temperature: 'celsius',
    },
  ],
};

function readCollection(name) {
  if (typeof window === 'undefined') {
    return [...(DEFAULT_DATA[name] || [])];
  }
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${name}`);
    if (!raw) return [...(DEFAULT_DATA[name] || [])];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...(DEFAULT_DATA[name] || [])];
  } catch {
    return [...(DEFAULT_DATA[name] || [])];
  }
}

function writeCollection(name, items) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${name}`, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function sortItems(items, sortField) {
  if (!sortField) return items;
  const desc = sortField.startsWith('-');
  const key = desc ? sortField.slice(1) : sortField;
  return [...items].sort((a, b) => {
    const av = a?.[key];
    const bv = b?.[key];
    if (av == null && bv == null) return 0;
    if (av == null) return desc ? 1 : -1;
    if (bv == null) return desc ? -1 : 1;
    if (av < bv) return desc ? 1 : -1;
    if (av > bv) return desc ? -1 : 1;
    return 0;
  });
}

function createLocalEntity(name) {
  return {
    async list(sortField, limit) {
      const sorted = sortItems(readCollection(name), sortField);
      return typeof limit === 'number' ? sorted.slice(0, limit) : sorted;
    },
    async filter(query = {}, sortField, limit) {
      const filtered = readCollection(name).filter((item) =>
        Object.entries(query).every(([k, v]) => item?.[k] === v)
      );
      const sorted = sortItems(filtered, sortField);
      return typeof limit === 'number' ? sorted.slice(0, limit) : sorted;
    },
    async create(data) {
      const items = readCollection(name);
      const newItem = {
        id: `${name.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        created_date: new Date().toISOString(),
        ...data,
      };
      items.unshift(newItem);
      writeCollection(name, items.slice(0, 500));
      return newItem;
    },
    async update(id, data) {
      const items = readCollection(name);
      const idx = items.findIndex((item) => item.id === id);
      if (idx === -1) return null;
      const updated = { ...items[idx], ...data };
      items[idx] = updated;
      writeCollection(name, items);
      return updated;
    },
    async delete(id) {
      const items = readCollection(name).filter((item) => item.id !== id);
      writeCollection(name, items);
      return { success: true };
    },
  };
}

function createLocalFallbackClient() {
  const entities = {
    BatteryReading: createLocalEntity('BatteryReading'),
    Alert: createLocalEntity('Alert'),
    GreenEnergy: createLocalEntity('GreenEnergy'),
    BatterySettings: createLocalEntity('BatterySettings'),
    Query: createLocalEntity('Query'),
  };

  return {
    entities,
    auth: {
      async me() {
        return null;
      },
      logout() {},
      redirectToLogin() {},
    },
    appLogs: {
      async logUserInApp() {},
    },
    integrations: {
      Core: {
        async InvokeLLM() {
          throw new Error('Offline mode: LLM backend is not configured.');
        },
        async SendEmail() {
          throw new Error('Offline mode: Email backend is not configured.');
        },
        async SendSMS() {
          throw new Error('Offline mode: SMS backend is not configured.');
        },
        async UploadFile() {
          throw new Error('Offline mode: File upload backend is not configured.');
        },
        async GenerateImage() {
          throw new Error('Offline mode: Image generation backend is not configured.');
        },
        async ExtractDataFromUploadedFile() {
          throw new Error('Offline mode: File extraction backend is not configured.');
        },
      },
    },
  };
}

export const base44 = isBase44Configured
  ? createClient({
      appId,
      serverUrl,
      token,
      functionsVersion,
      requiresAuth: false,
    })
  : createLocalFallbackClient();
