const header = document.querySelector("[data-header]");
const menu = document.querySelector("[data-menu]");
const menuButton = document.querySelector("[data-menu-button]");
const menuClose = document.querySelector("[data-menu-close]");
const form = document.querySelector("[data-project-form]");
const formNote = document.querySelector("[data-form-note]");
const pageRegions = document.querySelectorAll("header, main, footer");
const cursorGlow = document.querySelector(".cursor-glow");
const heroScene = document.querySelector("[data-hero-scene]");
const parallaxItems = document.querySelectorAll("[data-parallax]");
const revealItems = document.querySelectorAll(".reveal");
const tiltCards = document.querySelectorAll(".work-card, .path-card");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(pointer: fine)");

if (menu) {
  menu.inert = true;
}

const setHeaderState = () => {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 18);
};

const setScrollProgress = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  document.documentElement.style.setProperty("--scroll-progress", Math.min(progress, 1).toFixed(4));
};

const closeMenu = () => {
  if (!menu || !menuButton) return;
  document.body.classList.remove("menu-open");
  menu.classList.remove("is-open");
  menu.setAttribute("aria-hidden", "true");
  menu.inert = true;
  menuButton.setAttribute("aria-expanded", "false");
  pageRegions.forEach(region => region.inert = false);
  if (menuButton.offsetWidth) menuButton.focus({ preventScroll: true });
};

const openMenu = () => {
  if (!menu || !menuButton) return;
  document.body.classList.add("menu-open");
  menu.classList.add("is-open");
  menu.setAttribute("aria-hidden", "false");
  pageRegions.forEach(region => region.inert = true);
  menu.inert = false;
  menuButton.setAttribute("aria-expanded", "true");
  menuClose?.focus({ preventScroll: true });
};

window.matchMedia("(max-width: 980px)").addEventListener("change", event => {
  if (!event.matches && menu?.classList.contains("is-open")) closeMenu();
});

menuButton?.addEventListener("click", openMenu);
menuClose?.addEventListener("click", closeMenu);
menu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

let scrollTicking = false;
const updateScrollEffects = () => {
  setHeaderState();
  setScrollProgress();
  updateParallax();
  scrollTicking = false;
};

window.addEventListener("scroll", () => {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(updateScrollEffects);
}, { passive: true });

setHeaderState();
setScrollProgress();

let pointerTicking = false;
let latestPointer = { x: window.innerWidth / 2, y: 0 };

const updatePointerMotion = () => {
  pointerTicking = false;
  const { x: clientX, y: clientY } = latestPointer;

  if (cursorGlow) {
    cursorGlow.style.setProperty("--cursor-x", `${clientX}px`);
    cursorGlow.style.setProperty("--cursor-y", `${clientY}px`);
  }

  if (!heroScene || reduceMotion.matches) return;

  const bounds = heroScene.getBoundingClientRect();
  const x = ((clientX - bounds.left) / bounds.width - 0.5) * 30;
  const y = ((clientY - bounds.top) / bounds.height - 0.5) * 30;
  heroScene.style.setProperty("--pointer-x", `${x.toFixed(2)}px`);
  heroScene.style.setProperty("--pointer-y", `${y.toFixed(2)}px`);
};

if (finePointer.matches) {
  window.addEventListener("pointermove", (event) => {
    latestPointer = { x: event.clientX, y: event.clientY };
    if (pointerTicking) return;
    pointerTicking = true;
    requestAnimationFrame(updatePointerMotion);
  }, { passive: true });
}

const updateParallax = () => {
  if (reduceMotion.matches) return;

  const viewportCenter = window.innerHeight / 2;
  parallaxItems.forEach((item) => {
    const strength = Number(item.dataset.parallax);
    const rect = item.getBoundingClientRect();
    item.style.translate = `0 ${(viewportCenter - (rect.top + rect.height / 2)) * strength}px`;
  });
};

window.addEventListener("resize", updateParallax);
updateParallax();

const createSparks = () => {
  if (!heroScene || reduceMotion.matches) return;

  const colors = ["#e66740", "#d6ff3f", "#151515"];
  for (let index = 0; index < 12; index += 1) {
    const spark = document.createElement("span");
    spark.className = "spark";
    spark.style.setProperty("--spark-left", `${54 + Math.random() * 24}%`);
    spark.style.setProperty("--spark-top", `${50 + Math.random() * 23}%`);
    spark.style.setProperty("--spark-size", `${3 + Math.random() * 6}px`);
    spark.style.setProperty("--spark-speed", `${2.2 + Math.random() * 2.8}s`);
    spark.style.setProperty("--spark-delay", `${Math.random() * -5}s`);
    spark.style.setProperty("--spark-color", colors[index % colors.length]);
    heroScene.appendChild(spark);
  }
};

createSparks();

revealItems.forEach((element, index) => {
  element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 70}ms`);
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  revealItems.forEach((element) => revealObserver.observe(element));
} else {
  revealItems.forEach((element) => element.classList.add("is-visible"));
}

tiltCards.forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (reduceMotion.matches || window.innerWidth < 760) return;

    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 9;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * -9;
    card.classList.add("is-tilting");
    card.style.setProperty("--tilt-x", `${x.toFixed(2)}deg`);
    card.style.setProperty("--tilt-y", `${y.toFixed(2)}deg`);
  });

  card.addEventListener("pointerleave", () => {
    card.classList.remove("is-tilting");
    card.style.removeProperty("--tilt-x");
    card.style.removeProperty("--tilt-y");
  });
});

form?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton?.disabled) return;

  const formData = new FormData(form);
  const payload = {
    name: (formData.get("name") || "").toString().trim(),
    email: (formData.get("email") || "").toString().trim(),
    type: (formData.get("type") || "").toString().trim(),
    message: (formData.get("message") || "").toString().trim(),
  };

  const originalButtonText = submitButton?.textContent;
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.setAttribute("aria-disabled", "true");
    submitButton.textContent = "Sending…";
  }
  if (formNote) formNote.textContent = "Sending your project brief…";

  try {
    const response = await fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        ...payload,
        _subject: `Project brief from ${payload.name || "new inquiry"}`,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Form submission failed");
    }

    const result = await response.json();
    if (String(result.success) !== "true") {
      throw new Error("Submission was not confirmed");
    }

    form.reset();
    if (formNote) {
      formNote.textContent = "Thanks! Your project brief has been received. We'll get back to you soon.";
    }
  } catch (error) {
    if (formNote) {
      formNote.textContent = "We couldn't send your project brief right now. Please try again in a moment or email sitessysol@gmail.com directly.";
    }
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.removeAttribute("aria-disabled");
      submitButton.textContent = originalButtonText;
    }
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu?.classList.contains("is-open")) {
    closeMenu();
  }
});
