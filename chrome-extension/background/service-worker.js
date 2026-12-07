chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get({enabled:true}, settings => {
    chrome.storage.local.set({enabled:settings.enabled !== false});
  });
});
