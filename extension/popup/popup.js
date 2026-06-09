import { DEFAULT_API_BASE_URL, DEFAULT_DASHBOARD_URL } from '../config.js';
import { loginToApi, syncPendingSessions } from '../services/api.js';
import { clearAuth, getPendingSessions, getSettings, getTodaySummary, saveSettings } from '../services/storage.js';

const elements = {
  connectionStatus: document.querySelector('#connectionStatus'),
  todayTotal: document.querySelector('#todayTotal'),
  pendingCount: document.querySelector('#pendingCount'),
  sessionCard: document.querySelector('#sessionCard'),
  currentDomain: document.querySelector('#currentDomain'),
  currentType: document.querySelector('#currentType'),
  loginForm: document.querySelector('#loginForm'),
  apiBaseUrl: document.querySelector('#apiBaseUrl'),
  email: document.querySelector('#email'),
  password: document.querySelector('#password'),
  accountCard: document.querySelector('#accountCard'),
  userName: document.querySelector('#userName'),
  userEmail: document.querySelector('#userEmail'),
  syncButton: document.querySelector('#syncButton'),
  dashboardButton: document.querySelector('#dashboardButton'),
  logoutButton: document.querySelector('#logoutButton'),
  message: document.querySelector('#message')
};

const formatDuration = (seconds = 0) => {
  const safeSeconds = Math.max(0, Math.round(seconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
};

const sendRuntimeMessage = (message) =>
  new Promise((resolve) => {
    chrome.runtime.sendMessage(message, (response) => resolve(response || null));
  });

const setMessage = (message, isError = false) => {
  elements.message.textContent = message;
  elements.message.style.color = isError ? '#e11d48' : '#2563eb';
};

const getTodayTotal = async () => {
  const summary = await getTodaySummary();
  return Object.values(summary).reduce((total, item) => total + item.totalSeconds, 0);
};

const render = async () => {
  const settings = await getSettings();
  const pendingSessions = await getPendingSessions();
  const todayTotal = await getTodayTotal();
  const state = await sendRuntimeMessage({ type: 'GET_TRACKING_STATE' });

  elements.apiBaseUrl.value = settings.apiBaseUrl || DEFAULT_API_BASE_URL;
  elements.todayTotal.textContent = formatDuration(todayTotal);
  elements.pendingCount.textContent = `${pendingSessions.length}`;
  elements.connectionStatus.textContent = settings.authToken ? 'Connected to API' : 'Not connected';

  if (state?.currentSession) {
    elements.sessionCard.classList.remove('hidden');
    elements.currentDomain.textContent = state.currentSession.domain;
    elements.currentType.textContent = `${state.currentSession.category} - ${state.currentSession.productivityType}`;
  } else {
    elements.sessionCard.classList.add('hidden');
  }

  if (settings.authToken) {
    elements.loginForm.classList.add('hidden');
    elements.accountCard.classList.remove('hidden');
    elements.userName.textContent = settings.user?.name || 'Connected account';
    elements.userEmail.textContent = settings.user?.email || '';
  } else {
    elements.loginForm.classList.remove('hidden');
    elements.accountCard.classList.add('hidden');
  }
};

elements.loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  setMessage('Connecting...');

  try {
    await loginToApi({
      apiBaseUrl: elements.apiBaseUrl.value,
      email: elements.email.value,
      password: elements.password.value
    });
    elements.password.value = '';
    setMessage('Connected.');
    await render();
  } catch (error) {
    setMessage(error.message, true);
  }
});

elements.syncButton.addEventListener('click', async () => {
  setMessage('Syncing...');
  try {
    const result = await syncPendingSessions();
    setMessage(result.message);
    await render();
  } catch (error) {
    setMessage(error.message, true);
  }
});

elements.dashboardButton.addEventListener('click', async () => {
  const settings = await getSettings();
  await saveSettings({
    dashboardUrl: settings.dashboardUrl || DEFAULT_DASHBOARD_URL
  });
  chrome.tabs.create({ url: settings.dashboardUrl || DEFAULT_DASHBOARD_URL });
});

elements.logoutButton.addEventListener('click', async () => {
  await clearAuth();
  setMessage('Logged out.');
  await render();
});

render();
