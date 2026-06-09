import { IDLE_DETECTION_SECONDS, MIN_TRACKING_SECONDS, SYNC_ALARM_NAME } from './config.js';
import { classifyWebsite } from './services/classifier.js';
import { syncPendingSessions } from './services/api.js';
import { addToDailySummary, appendPendingSession, clearCurrentSession, setCurrentSession } from './services/storage.js';

let currentSession = null;
let browserFocused = true;
let idleState = 'active';

const isTrackableUrl = (url = '') => /^https?:\/\//i.test(url);

const getActiveTab = () =>
  new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => resolve(tab || null));
  });

const createSession = (tab) => {
  const classification = classifyWebsite(tab.url);
  return {
    tabId: tab.id,
    sessionId: crypto.randomUUID(),
    domain: classification.domain,
    category: classification.category,
    productivityType: classification.productivityType,
    url: tab.url,
    title: tab.title || '',
    startedAt: new Date().toISOString(),
    source: 'extension'
  };
};

const persistCompletedSession = async (session, endedAt, reason) => {
  const startedAt = new Date(session.startedAt);
  const duration = Math.round((endedAt.getTime() - startedAt.getTime()) / 1000);

  if (duration < MIN_TRACKING_SECONDS) {
    return;
  }

  const completedSession = {
    ...session,
    endedAt: endedAt.toISOString(),
    duration,
    stopReason: reason
  };

  delete completedSession.tabId;

  await appendPendingSession(completedSession);
  await addToDailySummary(completedSession);
};

const stopCurrentSession = async (reason = 'stopped') => {
  if (!currentSession) {
    return;
  }

  const session = currentSession;
  currentSession = null;
  await clearCurrentSession();
  await persistCompletedSession(session, new Date(), reason);
};

const startTrackingTab = async (tab) => {
  if (!browserFocused || idleState !== 'active' || !tab || !isTrackableUrl(tab.url)) {
    await stopCurrentSession('inactive');
    return;
  }

  if (currentSession?.tabId === tab.id && currentSession?.url === tab.url) {
    return;
  }

  await stopCurrentSession('tab-changed');
  currentSession = createSession(tab);
  await setCurrentSession(currentSession);
};

const refreshActiveTracking = async () => {
  const tab = await getActiveTab();
  await startTrackingTab(tab);
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.idle.setDetectionInterval(IDLE_DETECTION_SECONDS);
  chrome.alarms.create(SYNC_ALARM_NAME, { periodInMinutes: 15 });
});

chrome.runtime.onStartup.addListener(() => {
  chrome.idle.setDetectionInterval(IDLE_DETECTION_SECONDS);
  chrome.alarms.create(SYNC_ALARM_NAME, { periodInMinutes: 15 });
  refreshActiveTracking();
});

chrome.tabs.onActivated.addListener(() => {
  refreshActiveTracking();
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.active) {
    refreshActiveTracking();
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  if (currentSession?.tabId === tabId) {
    stopCurrentSession('tab-closed');
  }
});

chrome.windows.onFocusChanged.addListener((windowId) => {
  browserFocused = windowId !== chrome.windows.WINDOW_ID_NONE;
  if (!browserFocused) {
    stopCurrentSession('window-blurred');
    return;
  }
  refreshActiveTracking();
});

chrome.idle.onStateChanged.addListener((state) => {
  idleState = state;
  if (state === 'active') {
    refreshActiveTracking();
    return;
  }
  stopCurrentSession(state);
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === SYNC_ALARM_NAME) {
    syncPendingSessions().catch((error) => console.warn(error.message));
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const handleMessage = async () => {
    if (message.type === 'GET_TRACKING_STATE') {
      sendResponse({
        currentSession,
        browserFocused,
        idleState
      });
      return;
    }

    if (message.type === 'SYNC_NOW') {
      const result = await syncPendingSessions();
      sendResponse(result);
      return;
    }

    if (message.type === 'CONTENT_VISIBILITY' && sender.tab?.id === currentSession?.tabId) {
      if (message.visible) {
        await refreshActiveTracking();
      } else {
        await stopCurrentSession('page-hidden');
      }
      sendResponse({ ok: true });
    }
  };

  handleMessage().catch((error) => sendResponse({ ok: false, message: error.message }));
  return true;
});

refreshActiveTracking();
