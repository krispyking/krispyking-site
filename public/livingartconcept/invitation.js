/* Living Art — invitation request form. Writes only to Supabase; no email client required. */
(() => {
  const form = document.getElementById("invitation-form");
  if (!form) return;

  const ENDPOINT = "https://uvpmrlwfuxoznbnwxuah.supabase.co/rest/v1/livingart_invitation_requests";
  const PUBLISHABLE_KEY = "sb_publishable_oDh5NrMw9Oa_A_d6bQeSWw_usmcdAon";
  const ATTRIBUTION_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "matchtype", "gclid", "gbraid", "wbraid"];
  const status = document.getElementById("invitation-status");
  const submit = form.querySelector('button[type="submit"]');
  const fields = form.querySelector(".invite-form__fields");
  const actions = form.querySelector(".invite-form__actions");
  const fallback = form.querySelector(".invite-form__fallback");
  const trap = form.querySelector(".invite-form__trap");
  const originalMarkup = submit.innerHTML;
  const nameInput = form.elements.namedItem("name");
  const emailInput = form.elements.namedItem("email");
  const cityInput = form.elements.namedItem("city");
  const heardInput = form.elements.namedItem("how_heard");
  let started = false;

  function track(name, params) {
    if (typeof window.livingArtTrack === "function") window.livingArtTrack(name, params);
  }

  form.addEventListener("input", () => {
    for (const input of form.querySelectorAll("input")) input.setCustomValidity("");
    if (!started) {
      started = true;
      track("invitation_request_start", { form_id: "invitation-form" });
    }
  });

  function clean(value, max) {
    return String(value || "").trim().slice(0, max);
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (form.dataset.state === "success" || form.getAttribute("aria-busy") === "true") return;

    nameInput.setCustomValidity(nameInput.value.trim() ? "" : "Please enter your name.");
    emailInput.setCustomValidity(emailInput.value.trim() ? "" : "Please enter your email address.");
    cityInput.setCustomValidity(cityInput.value.trim() ? "" : "Please enter your city.");
    if (!form.reportValidity()) return;

    // Quiet honeypot. Real visitors cannot see this field.
    if (form.elements.namedItem("website")?.value) return;

    const name = clean(nameInput.value, 100);
    const email = clean(emailInput.value, 254).toLowerCase();
    const city = clean(cityInput.value, 100);
    const howHeard = clean(heardInput.value, 250);

    const payload = {
      name,
      email,
      city,
      how_heard: howHeard || null,
      page: window.location.pathname.slice(0, 200),
      source: "livingartconcept",
      consent: true,
      referrer: document.referrer ? document.referrer.slice(0, 1000) : null
    };
    const params = new URLSearchParams(window.location.search);
    for (const key of ATTRIBUTION_KEYS) {
      const value = params.get(key);
      if (value) payload[key] = value.slice(0, 200);
    }

    form.setAttribute("aria-busy", "true");
    submit.disabled = true;
    submit.textContent = "Sending…";
    status.className = "invite-form__status";
    status.textContent = "";

    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          apikey: PUBLISHABLE_KEY,
          Authorization: "Bearer " + PUBLISHABLE_KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("Invitation request failed (" + response.status + ")");

      form.dataset.state = "success";
      fields.hidden = true;
      actions.hidden = true;
      fallback.hidden = true;
      trap.hidden = true;
      status.className = "invite-form__status is-success";
      status.textContent = "Thank you. We have your request. We will be in touch privately.";
      status.tabIndex = -1;
      status.focus();
      track("invitation_request_submit", { form_id: "invitation-form" });
    } catch (error) {
      submit.disabled = false;
      submit.innerHTML = originalMarkup;
      status.className = "invite-form__status is-error";
      status.textContent = "We could not send your request just now. Please try again, or write to livingartconcept@gmail.com.";
    } finally {
      form.removeAttribute("aria-busy");
    }
  });
})();
