import { DEFAULT_API_BASE_URL, DEFAULT_DASHBOARD_URL } from '../config.js';

const storageGet = (keys) =>
  new Promise((resolve, reject) => {
    chrome.storage.local.get(keys, (result) => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(error);
        return;
      }
      resolve(result);
    });
  });

const storageSet = (values) =>
  new Promise((resolve, reject) => {
    chrome.storage.local.set(values, () => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });

const storageRemove = (keys) =>
  new Promise((resolve, reject) => {
    chrome.storage.local.remove(keys, () => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });

export const getSettings = async () => {
  const values = await storageGet(['apiBaseUrl', 'dashboardUrl', 'authToken', 'user', 'currentSession']);
  return {
    apiBaseUrl: values.apiBaseUrl || DEFAULT_API_BASE_URL,
    dashboardUrl: values.dashboardUrl || DEFAULT_DASHBOARD_URL,
    authToken: values.authToken || '',
    user: values.user || null,
    currentSession: values.currentSession || null
  };
};

export const saveSettings = (settings) => storageSet(settings);

export const clearAuth = () => storageRemove(['authToken', 'user']);

export const getPendingSessions = async () => {
  const { pendingSessions = [] } = await storageGet(['pendingSessions']);
  return pendingSessions;
};

export const replacePendingSessions = (pendingSessions) => storageSet({ pendingSessions });

export const appendPendingSession = async (session) => {
  const pendingSessions = await getPendingSessions();
  pendingSessions.push(session);
  await replacePendingSessions(pendingSessions);
};

export const setCurrentSession = (currentSession) => storageSet({ currentSession });

export const clearCurrentSession = () => storageSet({ currentSession: null });

const toLocalDateKey = (date = new Date()) => {
  const value = new Date(date);
  const month = `${value.getMonth() + 1}`.padStart(2, '0');
  const day = `${value.getDate()}`.padStart(2, '0');
  return `${value.getFullYear()}-${month}-${day}`;
};

export const getTodayKey = () => toLocalDateKey();

export const addToDailySummary = async (session) => {
  const { usageSummary = {} } = await storageGet(['usageSummary']);
  const dateKey = toLocalDateKey(session.startedAt);
  const day = usageSummary[dateKey] || {};
  const domainSummary = day[session.domain] || {
    domain: session.domain,
    category: session.category,
    productivityType: session.productivityType,
    totalSeconds: 0
  };

  domainSummary.totalSeconds += session.duration;
  day[session.domain] = domainSummary;
  usageSummary[dateKey] = day;

  await storageSet({ usageSummary });
};

export const getTodaySummary = async () => {
  const { usageSummary = {} } = await storageGet(['usageSummary']);
  return usageSummary[getTodayKey()] || {};
};
