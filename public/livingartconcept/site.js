/* Living Art — quiet interactions only. */

(() => {
  const artworks = [
    {
      slug: "london-monet",
      title: "Houses of Parliament, London",
      artist: "Claude Monet",
      year: "1900–1903",
      rights: "CC0",
      place: "London, Thames",
      alt: "Houses of Parliament, London by Claude Monet, 1900–1903"
    },
    {
      slug: "monaco-appian",
      title: "Le port de Monaco",
      artist: "Adolphe Appian",
      year: "1873",
      rights: "Public domain",
      place: "Monaco — Port Hercule",
      alt: "Le port de Monaco by Adolphe Appian, 1873"
    },
    {
      slug: "paris-caillebotte",
      title: "Paris Street; Rainy Day",
      artist: "Gustave Caillebotte",
      year: "1877",
      rights: "Public domain",
      place: "Paris 16e",
      alt: "Paris Street; Rainy Day by Gustave Caillebotte, 1877"
    },
    {
      slug: "capetown-hodges",
      title: "Table Mountain and Cape Town",
      artist: "William Hodges",
      year: "1772",
      rights: "Public domain",
      place: "Camps Bay, Cape Town",
      alt: "Table Mountain and Cape Town by William Hodges, 1772"
    },
    {
      slug: "hongkong-thomson",
      title: "Hong Kong Harbor",
      artist: "John Thomson",
      year: "1865",
      rights: "Public domain",
      place: "Hong Kong Peak",
      alt: "Hong Kong Harbor by John Thomson, 1865"
    },
    {
      slug: "bordeaux-lalanne",
      title: "Bordeaux — vue de Cenon",
      artist: "Maxime Lalanne",
      year: "19th c.",
      rights: "CC0",
      place: "Bordeaux wine country",
      alt: "Bordeaux — vue de Cenon by Maxime Lalanne, 19th century"
    },
    {
      slug: "maldives-adnan",
      title: "Maldives",
      artist: "Nattu Adnan",
      year: "2016",
      rights: "CC0",
      place: "Maldives — private island",
      alt: "Maldives by Nattu Adnan, 2016"
    },
    {
      slug: "mykonos-dimadis",
      title: "Bonis windmill, Mykonos, Greece",
      artist: "ΔΗΜΑΔΗΣ",
      year: "2013",
      rights: "Public domain",
      place: "Mykonos — clifftop",
      alt: "Bonis windmill, Mykonos, Greece by ΔΗΜΑΔΗΣ, 2013"
    }
  ];

  // The first weekly study begins on Sunday 27 December 2026 at 04:00 local time.
  // Thereafter a different work comes forward for the week, marking a new Sunday at 04:00.
  function thisWeeksArtwork(now = new Date()) {
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 4, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - now.getDay());
    if (now < weekStart) weekStart.setDate(weekStart.getDate() - 7);

    const anchor = new Date(2026, 11, 27, 4, 0, 0, 0);
    const weeks = Math.floor((weekStart.getTime() - anchor.getTime()) / 604800000);
    return ((weeks % artworks.length) + artworks.length) % artworks.length;
  }

  function renderWeeklyArtwork() {
    const index = thisWeeksArtwork();
    const art = artworks[index];
    const img = document.getElementById("featured-art");
    if (!img) return;

    img.srcset = `./assets/artworks/${art.slug}-800.webp 800w, ./assets/artworks/${art.slug}-1600.webp 1600w`;
    img.src = `./assets/artworks/${art.slug}-1600.webp`;
    img.alt = art.alt;

    document.getElementById("featured-count").innerHTML = `${String(index + 1).padStart(2, "0")} <span aria-hidden="true">/</span> 08`;
    document.getElementById("featured-title").textContent = art.title;
    document.getElementById("featured-artist").textContent = art.artist;
    document.getElementById("featured-year").textContent = art.year;
    document.getElementById("featured-rights").textContent = art.rights;
    document.getElementById("featured-place").textContent = art.place;
  }

  const header = document.querySelector(".masthead");
  const onScroll = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));
  } else {
    document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-visible"));
  }

  renderWeeklyArtwork();
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
