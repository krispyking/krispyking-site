/* Living Art — GA4 event layer. The gtag loader/config is in each page head. */
(() => {
  const PAGE_PATH = window.location.pathname;

  function track(name, params) {
    if (typeof window.gtag !== "function") return;
    window.gtag("event", name, Object.assign({ page_path: PAGE_PATH }, params || {}));
  }

  window.livingArtTrack = track;

  // Invitation-link clicks. Placement is derived from the containing section.
  document.addEventListener("click", (event) => {
    const link = event.target.closest ? event.target.closest('a[href="#invitation"], a[href="#invitation-form"]') : null;
    if (!link) return;
    const context = link.closest("header, section");
    let placement = "page";
    if (context) {
      if (context.tagName === "HEADER") placement = "header";
      else if (context.id) placement = context.id;
      else if (context.classList.contains("lp-hero")) placement = "hero";
      else placement = "other";
    }
    track("cta_click", { cta_id: "request_invitation", placement: placement });
  });
})();
