/* Living Art Letter — writes to a Supabase table through its publishable key
   and an insert-only row-level security policy. No subscriber data is readable by the browser. */

(() => {
  const SUPABASE_URL = "https://uvpmrlwfuxoznbnwxuah.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_oDh5NrMw9Oa_A_d6bQeSWw_usmcdAon";
  const ENDPOINT = `${SUPABASE_URL}/rest/v1/livingart_newsletter_subscribers`;

  const form = document.getElementById("newsletter-form");
  if (!form) return;

  const emailInput = form.querySelector("#newsletter-email");
  const submitButton = form.querySelector('button[type="submit"]');
  const status = form.querySelector("#newsletter-status");
  const originalButtonMarkup = submitButton.innerHTML;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setStatus(message, state) {
    status.textContent = message;
    status.classList.toggle("is-error", state === "error");
    status.classList.toggle("is-success", state === "success");
  }

  function showError(message) {
    form.classList.add("is-invalid");
    emailInput.setAttribute("aria-invalid", "true");
    setStatus(message, "error");
  }

  emailInput.addEventListener("input", () => {
    if (form.classList.contains("is-invalid")) {
      form.classList.remove("is-invalid");
      emailInput.removeAttribute("aria-invalid");
      setStatus("", "");
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim().toLowerCase();
    if (email.length > 254 || !emailPattern.test(email)) {
      showError("Please enter a valid email address.");
      emailInput.focus();
      return;
    }

    // Quiet honeypot for automated form fillers.
    if (form.elements.namedItem("website")?.value) {
      form.dataset.state = "success";
      setStatus("Thank you. You’re on the list.", "success");
      return;
    }

    form.classList.remove("is-invalid");
    emailInput.removeAttribute("aria-invalid");
    setStatus("", "");
    submitButton.disabled = true;
    submitButton.textContent = "Joining…";
    form.setAttribute("aria-busy", "true");

    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify({
          email,
          source: "livingartconcept",
          consent: true
        })
      });

      if (response.ok) {
        form.dataset.state = "success";
        setStatus("Thank you. You’re on the list.", "success");
        if (typeof window.livingArtTrack === "function") window.livingArtTrack("newsletter_signup", { form_id: "newsletter-form" });
        return;
      }

      if (response.status === 409) {
        form.dataset.state = "success";
        setStatus("You’re already on the list. Thank you.", "success");
        return;
      }

      throw new Error(`Signup request failed (${response.status})`);
    } catch (error) {
      submitButton.disabled = false;
      submitButton.innerHTML = originalButtonMarkup;
      setStatus("The list could not be reached just now. Please try again, or write to livingartconcept@gmail.com.", "error");
    } finally {
      form.removeAttribute("aria-busy");
    }
  });
})();
