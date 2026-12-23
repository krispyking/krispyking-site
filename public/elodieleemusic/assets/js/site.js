/* Elodie Lee — site behaviour. No dependencies. */
(function () {
  "use strict";

  /* Header: solid once the page has moved ------------------------------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-solid", window.scrollY > 24);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile menu --------------------------------------------------------- */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("mobile-menu");
  if (toggle && menu) {
    var closeMenu = function () {
      toggle.setAttribute("aria-expanded", "false");
      menu.classList.remove("is-open");
      document.body.style.overflow = "";
    };
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      menu.classList.toggle("is-open", !open);
      document.body.style.overflow = !open ? "hidden" : "";
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* Reveal on scroll ---------------------------------------------------- */
  var reveal = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveal.forEach(function (el) { io.observe(el); });
  } else {
    reveal.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* Booking form --------------------------------------------------------
     Set data-endpoint on the form to a real form service (Formspree,
     Netlify Forms, Basin, etc.) and it posts normally. With no endpoint,
     it composes a pre-filled email to the booking address instead, so the
     site is never a dead end before the endpoint is wired.             */
  var booking = document.querySelector("[data-booking-form]");
  if (booking) {
    booking.addEventListener("submit", function (event) {
      event.preventDefault();
      var status = booking.querySelector(".form-status");
      var endpoint = booking.getAttribute("data-endpoint");
      var data = new FormData(booking);

      if (endpoint) {
        var button = booking.querySelector('button[type="submit"]');
        if (button) { button.disabled = true; button.textContent = "Sending…"; }
        fetch(endpoint, {
          method: "POST",
          body: data,
          headers: { Accept: "application/json" }
        })
          .then(function (res) {
            if (!res.ok) throw new Error("Request failed");
            booking.reset();
            if (status) {
              status.textContent =
                "Enquiry sent. We reply within one working day — if you don't hear back, email bookings@elobabe.com.";
              status.classList.add("is-visible");
            }
          })
          .catch(function () {
            if (status) {
              status.innerHTML =
                "That didn't send. Message " +
                '<a href="https://wa.me/85296175494" target="_blank" rel="noopener" style="color:var(--gold)">WhatsApp +852 9617 5494</a>' +
                " or email " +
                '<a href="mailto:bookings@elobabe.com" style="color:var(--gold)">bookings@elobabe.com</a>' +
                " — we'll pick it up there.";
              status.classList.add("is-visible");
            }
          })
          .finally(function () {
            if (button) { button.disabled = false; button.textContent = "Send enquiry"; }
          });
        return;
      }

      /* Fallback: pre-filled email */
      var lines = [];
      data.forEach(function (value, key) {
        if (value) lines.push(key + ": " + value);
      });
      var subject = encodeURIComponent(
        "Booking enquiry — " + (data.get("Preferred format") || "Elodie Lee")
      );
      var body = encodeURIComponent(lines.join("\n"));
      window.location.href =
        "mailto:bookings@elobabe.com?subject=" + subject + "&body=" + body;
      if (status) {
        status.textContent =
          "Opening your email app with these details. If nothing happens, email bookings@elobabe.com directly.";
        status.classList.add("is-visible");
      }
    });
  }

  /* Pre-select the format from a ?format= link ---------------------------- */
  var fmt = new URLSearchParams(window.location.search).get("format");
  var fmtSelect = document.getElementById("format");
  if (fmt && fmtSelect) {
    var wanted = fmt.toLowerCase();
    Array.prototype.forEach.call(fmtSelect.options, function (opt) {
      if (opt.value.toLowerCase() === wanted) fmtSelect.value = opt.value;
    });
  }

  /* Date-alert signup --------------------------------------------------- */
  var subscribe = document.querySelector("[data-subscribe-form]");
  if (subscribe) {
    subscribe.addEventListener("submit", function (event) {
      event.preventDefault();
      var status = subscribe.querySelector(".form-status");
      var endpoint = subscribe.getAttribute("data-endpoint");
      var data = new FormData(subscribe);
      var email = data.get("Email") || "";

      if (endpoint) {
        fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
          .then(function () {
            subscribe.reset();
            if (status) {
              status.textContent = "You're on the list. You'll hear first when dates are confirmed.";
              status.classList.add("is-visible");
            }
          })
          .catch(function () {
            if (status) {
              status.textContent = "That didn't work — email bookings@elobabe.com and we'll add you.";
              status.classList.add("is-visible");
            }
          });
        return;
      }

      window.location.href =
        "mailto:bookings@elobabe.com?subject=" +
        encodeURIComponent("Date alerts — please add me") +
        "&body=" +
        encodeURIComponent("Please add this address to the Elodie Lee date alerts:\n\n" + email);
      if (status) {
        status.textContent = "Opening your email app to confirm — thank you.";
        status.classList.add("is-visible");
      }
    });
  }

  /* Year ---------------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
