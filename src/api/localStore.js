const STORAGE_KEY = 'ev-battery-shield:store:v1';
const MAX_READINGS = 500;

const createId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `local-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const hoursAgo = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

const seedStore = () => ({
  BatteryReading: [],
  Alert: [
    {
      id: 'demo-overheating-alert',
      type: 'overheating',
      severity: 'warning',
      message: 'Battery temperature reached 36.4°C, approaching the warning threshold.',
      value: 36.4,
      threshold: 40,
      is_read: false,
      is_resolved: false,
      created_date: hoursAgo(2),
    },
    {
      id: 'demo-cell-balance-alert',
      type: 'cell_imbalance',
      severity: 'info',
      message: 'Cell voltage spread of 28 mV was detected during the last charge cycle.',
      value: 28,
      threshold: 20,
      is_read: true,
      is_resolved: true,
      created_date: hoursAgo(26),
    },
  ],
  GreenEnergy: [
    {
      id: 'demo-green-energy',
      date: new Date().toISOString(),
      energy_saved_kwh: 234.5,
      co2_reduced_kg: 89.2,
      eco_score: 87,
      trees_equivalent: 4,
      optimal_charge_start: '11:00 PM',
      optimal_charge_end: '6:00 AM',
    },
  ],
  BatterySettings: [],
});

const storageAvailable = () => {
  try {
    return typeof window !== 'undefined' && !!window.localStorage;
  } catch {
    return false;
  }
};

const loadStore = () => {
  const defaults = seedStore();
  if (!storageAvailable()) return defaults;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;

    const store = {};
    for (const [entity, items] of Object.entries({ ...defaults, ...parsed })) {
      store[entity] = Array.isArray(items) ? items : [];
    }
    return store;
  } catch {
    return defaults;
  }
};

let store = loadStore();

const persist = () => {
  if (!storageAvailable()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota or privacy-mode errors; data stays in memory for this session.
  }
};

const getEntity = (name) => {
  if (!Array.isArray(store[name])) store[name] = [];
  return store[name];
};

const toTime = (value) => {
  if (typeof value === 'number') return value;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const sortItems = (items, sort) => {
  const raw = sort || '-created_date';
  const descending = raw.startsWith('-');
  const field = descending ? raw.slice(1) : raw;

  return [...items].sort((a, b) => {
    const aValue = a[field] ?? a.created_date ?? a.timestamp ?? a.date ?? 0;
    const bValue = b[field] ?? b.created_date ?? b.timestamp ?? b.date ?? 0;
    const aTime = toTime(aValue);
    const bTime = toTime(bValue);
    if (aTime === bTime) return 0;
    return (aTime - bTime) * (descending ? -1 : 1);
  });
};

const applyPagination = (items, sort, limit, skip) => {
  const sorted = sortItems(items, sort);
  const start = skip || 0;
  return limit ? sorted.slice(start, start + limit) : sorted.slice(start);
};

const trimEntity = (name) => {
  if (name !== 'BatteryReading') return;
  const items = getEntity(name);
  if (items.length > MAX_READINGS) {
    store[name] = items.slice(-MAX_READINGS);
  }
};

const createEntityApi = (name) => {
  const api = {
    async list(sort, limit, skip) {
      return applyPagination(getEntity(name), sort, limit, skip);
    },

    async filter(query, sort, limit, skip) {
      const matches = getEntity(name).filter((item) =>
        Object.entries(query || {}).every(([key, value]) => item[key] === value)
      );
      return applyPagination(matches, sort, limit, skip);
    },

    async get(id) {
      return getEntity(name).find((item) => item.id === id) ?? null;
    },

    async create(data) {
      const now = new Date().toISOString();
      const record = {
        id: createId(),
        ...data,
        created_date: data?.created_date || now,
        updated_date: now,
      };
      getEntity(name).push(record);
      trimEntity(name);
      persist();
      return record;
    },

    async update(id, data) {
      const items = getEntity(name);
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) return null;
      const updated = { ...items[index], ...data, updated_date: new Date().toISOString() };
      items[index] = updated;
      persist();
      return updated;
    },

    async delete(id) {
      const items = getEntity(name);
      const index = items.findIndex((item) => item.id === id);
      if (index !== -1) {
        items.splice(index, 1);
        persist();
      }
      return { id };
    },

    async bulkCreate(records) {
      return Promise.all((records || []).map((record) => api.create(record)));
    },

    async deleteMany(query) {
      const items = getEntity(name);
      const kept = items.filter(
        (item) => !Object.entries(query || {}).every(([key, value]) => item[key] === value)
      );
      store[name] = kept;
      persist();
      return { deleted: items.length - kept.length };
    },
  };

  return api;
};

export function createLocalEntities() {
  const handlers = {};
  return new Proxy(
    {},
    {
      get(_target, entityName) {
        if (typeof entityName !== 'string' || entityName === 'then' || entityName.startsWith('_')) {
          return undefined;
        }
        handlers[entityName] ??= createEntityApi(entityName);
        return handlers[entityName];
      },
    }
  );
}
