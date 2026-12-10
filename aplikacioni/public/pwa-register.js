if ("serviceWorker" in navigator) {
  function registerWhenIdle() {
    async function warmSnapshot() {
      if (!navigator.serviceWorker.controller) return;

      try {
        await fetch("/api/udhetimet", { cache: "no-store" });
      } catch {
        // Lista mund të ngrohet gjatë vizitës tjetër me internet.
      }
    }

    const idle = window.requestIdleCallback ?? ((callback) => window.setTimeout(callback, 1000));
    idle(() => {
      navigator.serviceWorker.addEventListener("controllerchange", warmSnapshot);
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then(() => navigator.serviceWorker.ready)
        .then(warmSnapshot)
        .catch(() => {});
    });
  }

  if (document.readyState === "complete") registerWhenIdle();
  else window.addEventListener("load", registerWhenIdle, { once: true });
}
