/**
 * Checks for updated app versions automatically (on launch, when returning
 * from background, and every 15 minutes while online) and applies the new
 * service worker seamlessly without user intervention.
 */
export function setupAutoUpdate() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  let refreshing = false;

  const checkForUpdate = () => {
    if (!navigator.onLine) return;
    navigator.serviceWorker
      .getRegistration()
      .then((reg) => {
        if (reg) {
          reg.update().catch(() => {});
        }
      })
      .catch(() => {});
  };

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  // Check shortly after launch, on foreground resume, and periodically
  window.setTimeout(checkForUpdate, 5000);
  window.addEventListener('online', checkForUpdate);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkForUpdate();
    }
  });
  window.setInterval(checkForUpdate, 15 * 60 * 1000);
}
