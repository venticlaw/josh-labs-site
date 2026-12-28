(() => {
  const preferenceKey = "fys-marketing-preference";
  const panel = document.querySelector("[data-marketing-panel]");
  const settings = document.querySelector("[data-marketing-settings]");
  const accept = document.querySelector("[data-marketing-accept]");
  const decline = document.querySelector("[data-marketing-decline]");
  let pixelLoaded = false;
  let preference;

  try {
    preference = localStorage.getItem(preferenceKey);
  } catch {
    // Visitors can still choose for this page if storage is unavailable.
  }

  function loadPixel() {
    if (pixelLoaded) return;
    pixelLoaded = true;

    const fbq = window.fbq = function (...args) {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, args);
      else fbq.queue.push(args);
    };
    window._fbq = fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.append(script);
    fbq("init", "1530006629025277");
    fbq("track", "PageView");
  }

  function choose(value) {
    preference = value;
    try {
      localStorage.setItem(preferenceKey, value);
    } catch {
      // The choice still applies on this page.
    }
    panel.hidden = true;
    settings.focus({ preventScroll: true });

    if (value === "allow") loadPixel();
    else if (pixelLoaded) window.fbq("consent", "revoke");
  }

  accept.addEventListener("click", () => {
    if (pixelLoaded && preference !== "allow") window.fbq("consent", "grant");
    choose("allow");
  });
  decline.addEventListener("click", () => choose("deny"));
  settings.addEventListener("click", () => {
    panel.hidden = false;
    accept.focus();
  });

  settings.hidden = false;
  if (preference === "allow") loadPixel();
  else if (preference !== "deny") panel.hidden = false;
})();
