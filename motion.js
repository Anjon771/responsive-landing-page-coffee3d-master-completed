// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The cup fills from the bottom: syrup, milk, coffee, foam, lid
  const jet = $("jet");
  function scene(p) {
    const a = part(p, 0.03, 0.2), b = part(p, 0.26, 0.45), c = part(p, 0.5, 0.67), d = part(p, 0.7, 0.8), e = part(p, 0.83, 0.92);
    let top = 580 - a * 80; $("rose").setAttribute("y", top); const m = b > 0 ? 500 - b * 160 : 620; $("milk").setAttribute("y", m); $("rose").style.display = ""; $("rose").setAttribute("height", 600);
    $("milk").setAttribute("height", b > 0 ? Math.max(0, 500 - m) : 0);
    $("shot").setAttribute("transform", `translate(${Math.sin(p * 60) * 14} ${c > 0 ? 340 - c * 110 : 700})`); $("shot").style.clipPath = "none";
    $("foam").setAttribute("transform", `translate(0 ${d > 0 ? 235 - d * 62 : 700})`);
    const now = a > 0 && a < 1 ? ["#ff7f9a", 580 - a * 80] : b > 0 && b < 1 ? ["#fff", m] : c > 0 && c < 1 ? ["#7a3a22", 340 - c * 110] : null;
    jet.style.opacity = now ? 1 : 0; if (now) { jet.setAttribute("fill", now[0]); jet.setAttribute("height", now[1] + 30); }
    $("lid").style.opacity = Math.min(1, e * 3); $("lid").setAttribute("transform", `translate(0 ${(1 - e) * -160}) rotate(${(1 - e) * 16} 300 140)`);
  }
  const AT = [0, 0.24, 0.48, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
