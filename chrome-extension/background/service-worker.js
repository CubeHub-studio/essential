"use strict";

const GANDI_HOSTS = ["getgandi.com"];

function isGandiUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      GANDI_HOSTS.some(host => url.hostname === host || url.hostname.endsWith("." + host));
  } catch (_) {
    return false;
  }
}

async function isEnabled() {
  const settings = await chrome.storage.local.get({ enabled: true });
  return settings.enabled !== false;
}

async function injectIntoTab(tabId, url) {
  if (!isGandiUrl(url) || !(await isEnabled())) return;
  try {
    await chrome.scripting.executeScript({
      target: { tabId, frameIds: [0] },
      files: ["injected/essential-api.js"],
      world: "MAIN"
    });
  } catch (error) {
    // A tab can navigate away or close between the event and injection.
    console.debug("[Essential API] Injection skipped:", error.message);
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  const settings = await chrome.storage.local.get({ enabled: true });
  await chrome.storage.local.set({ enabled: settings.enabled !== false });
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (tab.id !== undefined) await injectIntoTab(tab.id, tab.url || "");
  }
});

chrome.runtime.onStartup.addListener(async () => {
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (tab.id !== undefined) await injectIntoTab(tab.id, tab.url || "");
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete") void injectIntoTab(tabId, tab.url || "");
});

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try {
    const tab = await chrome.tabs.get(tabId);
    await injectIntoTab(tabId, tab.url || "");
  } catch (_) {}
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || message.channel !== "essential-api-control") return false;
  if (message.type === "get-status") {
    isEnabled().then(enabled => sendResponse({ ok: true, enabled, version: "0.1.1" }));
    return true;
  }
  if (message.type === "set-enabled" && typeof message.enabled === "boolean") {
    chrome.storage.local.set({ enabled: message.enabled }).then(() => {
      sendResponse({ ok: true, enabled: message.enabled });
    });
    return true;
  }
  return false;
});
