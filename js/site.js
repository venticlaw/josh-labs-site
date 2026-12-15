const navToggle = document.querySelector("[data-nav-toggle]");
const siteNav = document.querySelector("[data-site-nav]");

if (navToggle && siteNav) {
  const mobileNav = window.matchMedia("(max-width: 860px)");
  const isOpen = () => navToggle.getAttribute("aria-expanded") === "true";
  const setOpen = (open) => {
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    siteNav.dataset.open = String(open);
  };

  setOpen(false);
  navToggle.addEventListener("click", () => {
    setOpen(!isOpen());
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      setOpen(false);
      navToggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (isOpen() && !siteNav.contains(event.target) && !navToggle.contains(event.target)) {
      setOpen(false);
    }
  });

  document.addEventListener("focusin", (event) => {
    if (isOpen() && !siteNav.contains(event.target) && !navToggle.contains(event.target)) {
      setOpen(false);
    }
  });

  mobileNav.addEventListener("change", () => setOpen(false));

  siteNav.addEventListener("click", (event) => {
    if (isOpen() && event.target.closest("a")) {
      setOpen(false);
      navToggle.focus({ preventScroll: true });
    }
  });
}

// Mark the current page in the site nav (skips links with in-page anchors).
if (siteNav) {
  const here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  siteNav.querySelectorAll("a[href]").forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || href.includes("#") || link.hasAttribute("aria-current")) {
      return;
    }
    if (href.split("/").pop().toLowerCase() === here) {
      link.setAttribute("aria-current", "page");
    }
  });
}
