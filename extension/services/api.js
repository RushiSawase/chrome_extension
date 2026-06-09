import { DEFAULT_API_BASE_URL } from '../config.js';
import { getPendingSessions, getSettings, replacePendingSessions, saveSettings } from './storage.js';

const jsonHeaders = {
  'Content-Type': 'application/json'
};

export const loginToApi = async ({ apiBaseUrl = DEFAULT_API_BASE_URL, email, password }) => {
  const response = await fetch(`${apiBaseUrl}/auth/login`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Login failed.');
  }

  await saveSettings({
    apiBaseUrl,
    authToken: data.token,
    user: data.user
  });

  return data;
};

export const syncPendingSessions = async () => {
  const settings = await getSettings();
  const pendingSessions = await getPendingSessions();

  if (!settings.authToken) {
    return {
      synced: 0,
      skipped: true,
      message: 'Login required before sync.'
    };
  }

  if (pendingSessions.length === 0) {
    return {
      synced: 0,
      skipped: false,
      message: 'No pending sessions.'
    };
  }

  const response = await fetch(`${settings.apiBaseUrl}/tracking/save`, {
    method: 'POST',
    headers: {
      ...jsonHeaders,
      Authorization: `Bearer ${settings.authToken}`
    },
    body: JSON.stringify({
      entries: pendingSessions
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Sync failed.');
  }

  await replacePendingSessions([]);

  return {
    synced: pendingSessions.length,
    skipped: false,
    message: `Synced ${pendingSessions.length} session${pendingSessions.length === 1 ? '' : 's'}.`
  };
};
