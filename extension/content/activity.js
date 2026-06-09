const sendVisibility = () => {
  chrome.runtime.sendMessage({
    type: 'CONTENT_VISIBILITY',
    visible: document.visibilityState === 'visible',
    url: window.location.href
  });
};

document.addEventListener('visibilitychange', sendVisibility);
window.addEventListener('focus', sendVisibility);
window.addEventListener('blur', sendVisibility);
