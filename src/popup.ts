// Simple stats tracker for the popup
chrome.storage.local.get(['scannedCount', 'blockedCount'], (result) => {
  const scanned = result.scannedCount || 0;
  const blocked = result.blockedCount || 0;

  const scannedEl = document.getElementById('scanned-count');
  const blockedEl = document.getElementById('blocked-count');

  if (scannedEl) scannedEl.textContent = scanned.toString();
  if (blockedEl) blockedEl.textContent = blocked.toString();
});
