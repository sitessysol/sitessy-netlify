const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const scene = document.querySelector<HTMLElement>(".scene")!;
const pause = document.querySelector<HTMLButtonElement>(".pause")!;
pause.hidden = false;
function setPaused(paused: boolean) {
  document.documentElement.classList.toggle("motion-off", paused);
  pause.textContent = paused ? "▷ Resume motion" : "Ⅱ Pause motion";
}
pause.onclick = () =>
  setPaused(!document.documentElement.classList.contains("motion-off"));
const enabled = () =>
  motion.matches && !document.documentElement.classList.contains("motion-off");
const progress = document.querySelector<HTMLElement>(".reading")!;
function scrollProgress() {
  const available = document.documentElement.scrollHeight - innerHeight;
  progress.style.setProperty(
    "--progress",
    String(available > 0 ? scrollY / available : 0),
  );
}
scrollProgress();
addEventListener("scroll", scrollProgress, { passive: true });
addEventListener("resize", scrollProgress);
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const el = entry.target;
      if (el.matches(".scene,.ticker")) {
        el.classList.toggle("paused", !entry.isIntersecting);
        continue;
      }
      if (!entry.isIntersecting) continue;
      observer.unobserve(el);
      if (enabled())
        el.animate(
          [
            { opacity: 0, translate: "0 24px" },
            { opacity: 1, translate: "0 0" },
          ],
          { duration: 620, easing: "cubic-bezier(.18,.76,.22,1)" },
        );
    }
  });
  document
    .querySelectorAll(
      ".scene,.ticker,.paths a,.work-grid a,.statement h2,#services .row,#insights .row",
    )
    .forEach((el) => observer.observe(el));
}
document
  .querySelectorAll<HTMLElement>(".scene,.poster,.paths a")
  .forEach((el) => {
    el.onpointermove = (e) => {
      if (!enabled() || e.pointerType !== "mouse" || el.querySelector("canvas"))
        return;
      const box = el.getBoundingClientRect(),
        x = (e.clientX - box.left) / box.width - 0.5,
        y = (e.clientY - box.top) / box.height - 0.5;
      if (el === scene) {
        el.style.setProperty("--x", x * 24 + "px");
        el.style.setProperty("--y", y * 24 + "px");
      } else {
        el.style.setProperty("--rx", -y * 8 + "deg");
        el.style.setProperty("--ry", x * 8 + "deg");
      }
    };
    el.onpointerleave = () =>
      ["--rx", "--ry", "--x", "--y"].forEach((key) =>
        el.style.removeProperty(key),
      );
  });
