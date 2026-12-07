(() => {
  if (window.__ESSENTIAL_API_LOADER__) return;
  window.__ESSENTIAL_API_LOADER__ = true;
  chrome.storage.local.get({enabled:true}, ({enabled}) => {
    if (enabled === false) return;
    const script = document.createElement("script");
    script.src = chrome.runtime.getURL("injected/essential-api.js");
    script.async = false;
    script.onload = () => script.remove();
    (document.head || document.documentElement).appendChild(script);
  });
})();
