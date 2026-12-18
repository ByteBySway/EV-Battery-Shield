import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';
import { createLocalEntities } from '@/api/localStore';

const { appId, serverUrl, token, functionsVersion } = appParams;

const isConfiguredValue = (value) =>
  typeof value === 'string' &&
  value.trim() !== '' &&
  value !== 'null' &&
  value !== 'undefined';

export const isBase44Configured = isConfiguredValue(appId);
const resolvedServerUrl = isConfiguredValue(serverUrl) ? serverUrl : 'https://base44.app';

const unconfigured = async () => {
  throw new Error('Base44 backend is not configured');
};

const createLocalClient = () => ({
  entities: createLocalEntities(),
  auth: {
    me: unconfigured,
    logout: () => {},
    redirectToLogin: () => {},
  },
  appLogs: {
    logUserInApp: async () => {},
  },
  integrations: {
    Core: {
      InvokeLLM: unconfigured,
      SendEmail: unconfigured,
      SendSMS: unconfigured,
      UploadFile: unconfigured,
      GenerateImage: unconfigured,
      ExtractDataFromUploadedFile: unconfigured,
    },
  },
});

const withArrayResults = (entities) =>
  new Proxy(entities, {
    get(target, entityName, receiver) {
      const entity = Reflect.get(target, entityName, receiver);
      if (!entity || typeof entity !== 'object') return entity;

      return new Proxy(entity, {
        get(entityTarget, method, entityReceiver) {
          const fn = Reflect.get(entityTarget, method, entityReceiver);
          if (typeof fn !== 'function') return fn;

          if (method === 'list' || method === 'filter') {
            return (...args) =>
              Promise.resolve(fn.apply(entityTarget, args)).then((result) =>
                Array.isArray(result) ? result : []
              );
          }

          return fn.bind(entityTarget);
        },
      });
    },
  });

const sdk = isBase44Configured
  ? createClient({
      appId,
      serverUrl: resolvedServerUrl,
      token,
      functionsVersion,
      requiresAuth: false,
    })
  : null;

if (sdk) {
  sdk.entities = withArrayResults(sdk.entities);
}

export const base44 = sdk ?? createLocalClient();
