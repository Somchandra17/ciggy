const $ = (q) => document.querySelector(q),
  stage = $("#stage"),
  reduce = matchMedia("(prefers-reduced-motion: reduce)");
const countries = {
  IN: "India",
  CN: "China",
  LK: "Sri Lanka",
  MY: "Malaysia",
  PH: "Philippines",
  VN: "Vietnam",
  DXB: "United Arab Emirates",
};
const pad = (n) => String(n).padStart(2, "0"),
  duration = (n) => (reduce.matches ? 0 : n);
const order =
  "xuanhemen gf-king switch red low double-burst jiuwu clove gf-slk lotus fine-touch advance mild garam silver crush winston-white davidoff gold esse".split(
    " ",
  );
let grid = false,
  records = publishedRatings,
  all = [],
  group = [],
  active = 0,
  filter = "",
  H,
  gap,
  turn = 0,
  drag = null;
const nodes = new Map();
function load() {
  const packs = [...catalog];
  for (const [id, r] of Object.entries(records)) {
    const src = catalog.find((p) => p.id === r?.parent);
    if (src && /^custom_[\da-f-]+$/.test(id))
      packs.push({ ...src, id, parent: src.id });
  }
  all = packs.map((p) => {
    const r = records[p.id] || {};
    return {
      ...p,
      country: (r.country ?? countries[p.region] ?? "").trim(),
      variant: r.variant || "",
      rating: r.rating,
      confirmed: r.confirmed,
    };
  });
  all.sort((a, b) => rank(a) - rank(b));
}
function rank(p) {
  const i = order.indexOf(p.id);
  return i < 0 ? order.length + p.no : i < 9 ? 1000 + i : i;
}
const label = (p) =>
  [p.name, p.variant, p.region === "DXB" ? "Dubai" : ""]
    .filter(Boolean)
    .join(" · ");
let sortKey = "",
  direction = 1;
function filters() {
  const trigger = $("#country"),
    options = $("#options"),
    picker = $(".picker");
  const counts = new Map();
  for (const p of all) {
    const key = p.country || "?";
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const choices = [
    "",
    ...Array.from(counts.keys()).sort((a, b) => a.localeCompare(b, "en")),
  ];
  function close(restore = false) {
    options.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    if (restore) trigger.focus({ preventScroll: true });
  }
  function open() {
    options.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    options.style.setProperty(
      "--room",
      `${innerHeight - options.getBoundingClientRect().top - 14}px`,
    );
    const selected = options.querySelector("[aria-current=true]");
    selected.focus({ preventScroll: true });
    options.scrollTop =
      selected.offsetTop - (options.clientHeight - selected.offsetHeight) / 2;
  }
  for (const key of choices) {
    const item = document.createElement("button"),
      count = document.createElement("span");
    item.value = key;
    const name =
      key === "?" ? "unassigned" : key.toLowerCase() || "all countries";
    item.textContent = name;
    count.textContent = key ? counts.get(key) : all.length;
    item.append(count);
    item.setAttribute("aria-current", key === "");
    item.onclick = () => {
      for (const b of options.children)
        b.setAttribute("aria-current", b === item);
      trigger.firstElementChild.textContent = name;
      close(true);
      if (key !== filter) select(key);
    };
    options.append(item);
  }
  trigger.onclick = () => (options.hidden ? open() : close(true));
  document.addEventListener("pointerdown", (e) => {
    if (!options.hidden && !picker.contains(e.target)) close();
  });
  picker.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !picker.contains(e.relatedTarget)) close();
  });
  picker.onkeydown = (e) => {
    if (e.key === "Escape" && !options.hidden) {
      e.stopPropagation();
      close(true);
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    if (options.hidden) {
      open();
      return;
    }
    const list = [...options.children],
      index = list.indexOf(document.activeElement);
    const nextIndex =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? list.length - 1
          : (index + (e.key === "ArrowDown" ? 1 : -1) + list.length) %
            list.length;
    list[nextIndex].focus();
  };
  const buttons = document.querySelectorAll("[data-sort]");
  for (const button of buttons)
    button.onclick = () => {
      const key = button.dataset.sort;
      direction = key === sortKey ? -direction : key === "rating" ? -1 : 1;
      sortKey = key;
      for (const item of buttons) {
        const chosen = item === button;
        item.setAttribute("aria-pressed", chosen);
        item.dataset.direction = chosen
          ? direction === 1
            ? "ascending"
            : "descending"
          : "";
        item.setAttribute(
          "aria-label",
          `Sort by ${item.dataset.sort}${chosen ? ", " + item.dataset.direction + ", press to reverse" : ""}`,
        );
      }
      select(filter);
    };
}
function select(c) {
  filter = c;
  group = all.filter((p) => !c || (p.country || "?") === c);
  if (sortKey)
    group.sort((a, b) => {
      const x = a[sortKey],
        y = b[sortKey];
      const missing = (v) => v == null || v === "";
      if (missing(x) || missing(y))
        return Number(missing(x)) - Number(missing(y));
      return (
        direction * (sortKey === "country" ? x.localeCompare(y, "en") : x - y)
      );
    });
  active = 0;
  turn = 0;
  if (grid) renderGrid();
  else draw();
}
function slot(p) {
  const el = document.createElement("div");
  el.className = "slot";
  el.innerHTML =
    '<div class="shadow"></div><div class="pack"></div><button class="hit"></button>';
  const [shadow, box, hit] = el.children;
  for (const img of [
    p.front,
    p.back || p.front,
    p.side,
    p.left || p.side,
    p.top,
    p.bottom,
  ]) {
    const f = document.createElement("i");
    f.style.backgroundColor = p.color;
    if (img) f.style.backgroundImage = `url(${img})`;
    box.append(f);
  }
  const n = { p, el, shadow, box, hit };
  hit.dataset.id = p.id;
  hit.onclick = (e) => {
    if (e.detail && performance.now() < blockClick) return;
    if (p === group[active]) flip();
    else {
      active = group.indexOf(p);
      turn = 0;
      draw();
    }
  };
  hit.onmouseenter = () => {
    if (!drag && p !== group[active] && matchMedia("(hover:hover)").matches)
      gsap.to(el, {
        y: -H * 0.04,
        duration: duration(0.24),
        overwrite: "auto",
      });
  };
  hit.onmouseleave = () =>
    gsap.to(el, { y: 0, duration: duration(0.25), overwrite: "auto" });
  stage.append(el);
  nodes.set(p.id, n);
  return n;
}
function size(n) {
  if (n.h === H) return;
  n.h = H;
  const { p, box, shadow, el } = n;
  let w = H / p.aspect,
    d = (w * p.depth) / 360;
  n.w = w;
  n.d = d;
  box.style.cssText = `width:${w}px;height:${H}px;left:${-w / 2}px;top:${-H / 2}px`;
  shadow.style.cssText = `top:${H * 0.519}px;width:${w * 1.45}px;height:${H * 0.099}px`;
  [...box.children].forEach((face, j) => {
    const fw = j === 2 || j === 3 ? d : w,
      fh = j < 4 ? H : d;
    Object.assign(face.style, {
      width: fw + "px",
      height: fh + "px",
      left: (w - fw) / 2 + "px",
      top: (H - fh) / 2 + "px",
      transform:
        (j < 4
          ? "rotateY(" + [0, 180, 90, -90][j] + "deg)"
          : "rotateX(" + (j === 4 ? 90 : -90) + "deg)") +
        ` translateZ(${(j < 2 ? d : j < 4 ? w : H) / 2}px)`,
    });
  });
}
function draw(instant = false) {
  const p = group[active],
    rows = [],
    visible = new Set(),
    limit = stage.clientWidth / 2 + H * 0.38;
  function add(idx, x, sign) {
    const q = group[(idx + group.length) % group.length];
    if (visible.has(q.id)) return null;
    const n = nodes.get(q.id) || slot(q);
    size(n);
    visible.add(q.id);
    rows.push([n, x, sign]);
    return n;
  }
  const mid = add(active, 0, 0);
  let left = mid.w * 0.68 + H * 0.095,
    right = left;
  for (let i = 1; i <= Math.ceil(group.length / 2); i++) {
    if (right < limit) {
      const n = add(active + i, right, 1);
      if (n) {
        rows.at(-1)[1] += n.d / 2;
        right += n.d + gap;
      }
    }
    if (left < limit) {
      const n = add(active - i, -left, -1);
      if (n) {
        rows.at(-1)[1] -= n.d / 2;
        left += n.d + gap;
      }
    }
    if (left >= limit && right >= limit) break;
  }
  for (const [id, n] of nodes)
    if (!visible.has(id)) {
      nodes.delete(id);
      gsap.killTweensOf([n.box, n.el, n.shadow]);
      n.el.classList.remove("current");
      n.hit.disabled = true;
      gsap.to(n.el, {
        opacity: 0,
        duration: duration(0.16),
        onComplete: () => n.el.remove(),
      });
    }
  for (const [n, x, sign] of rows) {
    const { box, el, hit, shadow } = n,
      hero = !sign,
      fresh = !n.ready,
      jump = !fresh && Math.abs(n.x - x) > stage.clientWidth * 0.85;
    const angle = hero ? turn - 15 : -90;
    if (fresh || jump) {
      gsap.set(el, { x: x + sign * gap * 1.6, opacity: 0 });
      gsap.set(box, { rotationY: hero ? -40 : -90, scale: hero ? 0.93 : 0.94 });
    }
    n.ready = true;
    n.x = x;
    el.style.zIndex = hero
      ? 50
      : Math.max(1, 30 - Math.round((Math.abs(x) / H) * 5));
    el.classList.toggle("current", hero);
    hit.style.width = (hero ? n.w * 1.15 : n.d + gap * 0.8) + "px";
    hit.style.height = H + "px";
    hit.setAttribute("aria-label", hero ? "Turn " + label(n.p) : label(n.p));
    hit.tabIndex = hero ? 0 : -1;
    const tween = {
      duration: instant ? 0 : duration(0.63),
      ease: "power3.inOut",
      overwrite: true,
    };
    gsap.to(el, { ...tween, x, y: 0, opacity: 1 });
    gsap.to(box, {
      ...tween,
      rotationY: angle + "_short",
      rotationX: hero ? -5 : 0,
      rotation: hero ? -6 : 0,
      scale: hero ? 1.045 : 0.91,
    });
    gsap.to(shadow, {
      ...tween,
      scaleX: hero ? 1 : 0.48,
      opacity: hero ? 0.86 : 0.45,
    });
  }
  const [main, native] = p.name.split(" (");
  $("h2").textContent = main;
  $("#native").textContent = [
    native?.replace(")", ""),
    p.variant,
    p.region === "DXB" ? "Dubai" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const meta = $("#meta");
  meta.replaceChildren();
  if (p.country) {
    let c = document.createElement("span");
    c.textContent = p.country;
    meta.append(c);
  }
  meta.append(score(p));
  if (p.approx || p.parent) {
    const s = document.createElement("small");
    s.textContent = p.approx ? "stand-in" : "reference";
    meta.append(s);
  }
  $("#step").innerHTML =
    `<strong>${pad(active + 1)}</strong> / ${pad(group.length)}`;
  for (const btn of [$("#prev"), $("#next")]) {
    btn.disabled = group.length === 1;
    btn.style.visibility = btn.disabled ? "hidden" : "";
  }
  if (!instant && !reduce.matches)
    gsap.fromTo(
      "#caption",
      { opacity: 0.15, y: 8 },
      { opacity: 1, y: 0, duration: 0.38, overwrite: true, ease: "power2.out" },
    );
  try {
    history.replaceState(null, "", "#" + p.id);
  } catch {}
}
let opening = null;
function resize() {
  if (grid || opening) return;
  const preferred = Math.min(
    innerWidth * (innerWidth < 700 ? 0.66 : 0.52),
    innerHeight * (innerHeight < 620 ? 0.295 : 0.386),
    565,
  );
  stage.style.setProperty("--h", preferred + "px");
  H = Math.max(1, Math.floor(Math.min(preferred, stage.clientHeight / 1.17)));
  gap = Math.max(11, H * 0.081);

  if (!grid) draw(true);
}
function next(dir) {
  if (group.length < 2) return;
  active = (active + dir + group.length) % group.length;
  turn = 0;
  draw();
}
function flip() {
  turn = (turn + 180) % 360;
  const box = nodes.get(group[active].id).box;
  gsap.to(box, {
    rotationY: turn - 15 + "_short",
    duration: duration(0.68),
    overwrite: "auto",
    ease: "power3.inOut",
  });
}
$("#prev").onclick = () => next(-1);
$("#next").onclick = () => next(1);
let blockClick = 0;
stage.onpointerdown = (e) => {
  if (e.button || drag) return;
  let hero =
    e.pointerType !== "touch" && e.target.dataset.id === group[active].id;
  const box = nodes.get(group[active].id).box;
  drag = {
    id: e.pointerId,
    start: e.clientX,
    hero,
    box,
    angle: gsap.getProperty(box, "rotationY"),
    target: e.target,
  };
  e.target.setPointerCapture(e.pointerId);
};
stage.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  let dx = e.clientX - drag.start;
  if (Math.abs(dx) > 6) drag.moved = true;
  if (!drag.moved) return;
  if (drag.hero) {
    gsap.killTweensOf(drag.box, "rotationY");
    gsap.set(drag.box, { rotationY: drag.angle + (dx * 240) / H });
  } else
    for (const n of nodes.values())
      gsap.set(n.el, { x: n.x + Math.max(-H, Math.min(H, dx)) * 0.5 });
};
stage.onpointerup = stage.onpointercancel = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag;
  drag = null;
  if (!d.moved) return;
  blockClick = performance.now() + 250;
  const dx = e.clientX - d.start;
  if (d.hero) {
    turn =
      (((Math.round((d.angle + (dx * 240) / H + 15) / 180) * 180) % 360) +
        360) %
      360;
    draw();
  } else if (Math.abs(dx) > 30 && group.length > 1) next(dx < 0 ? 1 : -1);
  else draw();
};
let wheel = 0,
  last = 0;
stage.addEventListener(
  "wheel",
  (e) => {
    if (e.ctrlKey || drag || group.length < 2) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!delta || innerWidth < 700) return;
    e.preventDefault();
    if (performance.now() - last < 410) return;
    wheel += delta * (e.deltaMode ? 16 : 1);
    if (Math.abs(wheel) > 38) {
      next(Math.sign(wheel));
      wheel = 0;
      last = performance.now();
    }
  },
  { passive: false },
);

function score(p) {
  const el = document.createElement("span");
  const rated = Number.isFinite(p.rating),
    value = rated ? Math.max(0, Math.min(10, p.rating)) / 2 : 0;
  el.className = "score" + (rated ? "" : " empty");
  el.setAttribute("role", "img");
  el.title = rated ? `My rating: ${value} out of 5` : "";
  el.setAttribute("aria-label", el.title || "Not rated");
  for (let i = 0; i < 5; i++) {
    const star = document.createElement("span");
    star.className = "star";
    const percent = Math.round(Math.min(1, Math.max(0, value - i)) * 100);
    star.style.setProperty("--fill", percent + "%");
    star.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 15.1 8.5 22.4 9.5 17 14.65 18.45 22 12 18.5 5.55 22 7 14.65 1.6 9.5 8.9 8.5Z"/></svg>';
    if (percent) star.append(star.firstChild.cloneNode(true));
    el.append(star);
  }
  return el;
}
function renderGrid() {
  const root = $("#tiles");
  root.replaceChildren();
  group.forEach((p, i) => {
    const b = document.createElement("button");
    b.innerHTML =
      '<img alt="" loading="lazy" decoding="async"><strong></strong><small></small>';
    b.firstChild.src = p.front;
    b.children[1].textContent = label(p);
    b.children[2].textContent = [
      p.country,
      p.approx ? "stand-in" : p.parent ? "reference" : "",
    ]
      .filter(Boolean)
      .join(" · ");
    b.append(score(p));
    b.setAttribute("aria-current", i === active);
    b.onclick = () => {
      active = i;
      turn = 0;
      mode(false);
      nodes.get(p.id).hit.focus({ preventScroll: true });
    };
    root.append(b);
  });
  $("#step").textContent = pad(group.length) + " in view";
  window.scrollTo(0, 0);
  if (!reduce.matches)
    gsap.fromTo(
      [...root.children].slice(0, 12),
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.32, stagger: 0.022, ease: "power2.out" },
    );
}
function mode(value, initial = false) {
  grid = value;
  document.body.classList.toggle("grid-mode", grid);
  $("#tiles").hidden = !grid;
  $("#toggle span").textContent = grid ? "Shelf" : "Grid";
  $("#icon").setAttribute(
    "d",
    grid
      ? "M3 3v14M7 3v14M11 3v14M14 3l3 14"
      : "M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM12 12h6v6h-6z",
  );
  if (grid) renderGrid();
  else {
    window.scrollTo(0, 0);
    resize();
    if (!initial && !reduce.matches)
      gsap.fromTo(
        stage,
        { opacity: 0, y: 9 },
        { opacity: 1, y: 0, duration: 0.36, overwrite: true },
      );
  }
}
$("#toggle").onclick = () => mode(!grid);
addEventListener("keydown", (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey || !$("#options").hidden) return;
  if (e.key === "Escape" && grid) {
    mode(false);
    $("#toggle").focus();
    return;
  }
  if (grid) return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    next(e.key === "ArrowRight" ? 1 : -1);
  }
  if (e.key === " " && e.target === document.body) {
    e.preventDefault();
    flip();
  }
});
const time = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
});
function clock() {
  $("#clock").textContent = time.format(new Date()) + " IST";
}
clock();
setInterval(clock, 15000);
function start() {
  turn = 0;
  nodes.forEach((n) => n.el.remove());
  nodes.clear();
  load();
  filters();
  group = all;
  const i = all.findIndex((p) => p.id === location.hash.slice(1));
  active = i < 0 ? all.findIndex((p) => p.id === "lotus") : i;
  filter = "";
  $("#total").textContent = all.length + " packs";
  mode(false, true);
  if (document.documentElement.classList.contains("intro-pending"))
    playOpening();
}

// Animate the existing slots. draw(true) has already placed each at its final x.
function playOpening() {
  const root = document.documentElement;
  root.classList.remove("intro-pending");
  if (reduce.matches || document.hidden || !nodes.size) return;
  try {
    sessionStorage.setItem("ciggy:intro", "1");
  } catch {
    return;
  }
  const page = $("#page"),
    word = $("h1 span"),
    bounds = word.getBoundingClientRect();
  const rise = innerHeight / 2 - bounds.top - bounds.height / 2;
  const scale = Math.min(
    5.5,
    (innerWidth * 0.56) / bounds.width,
    (innerHeight * 0.22) / bounds.height,
  );
  const ui = document.querySelectorAll(
    "header .logo,#toggle,#about,#countries,#info,.hint,footer",
  );
  const skip = document.createElement("button");
  skip.id = "skip-opening";
  skip.setAttribute("aria-label", "Skip opening animation");
  document.body.append(skip);
  page.inert = true;
  const events = new AbortController();
  const listen = { signal: events.signal, capture: true };
  function finish() {
    if (!opening) return;
    events.abort();
    gsap.ticker.remove(advance);
    clearTimeout(deadline);
    opening.kill();
    opening = null;
    skip.remove();
    page.inert = false;
    gsap.set([word, ...ui], { clearProps: "opacity,transform,visibility" });
    resize();
  }
  skip.onclick = finish;
  skip.onpointermove = (e) => {
    if (e.buttons) finish();
  };
  addEventListener(
    "keydown",
    (e) => {
      if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        e.stopImmediatePropagation();
        if (e.key !== "Tab") e.preventDefault();
        finish();
      }
    },
    listen,
  );
  addEventListener("wheel", finish, listen);
  addEventListener("resize", finish, listen);
  addEventListener("pagehide", finish, listen);
  document.addEventListener("visibilitychange", finish, listen);
  reduce.addEventListener("change", finish, listen);
  const tl = (opening = gsap.timeline({
    paused: true,
    onComplete: finish,
    defaults: { ease: "power3.out" },
  }));
  gsap.set(ui, {
    autoAlpha: 0,
    y: (_, el) => (el.tagName === "FOOTER" ? 0 : 8),
  });
  tl.fromTo(
    word,
    { autoAlpha: 0, y: rise + 12, scale: scale * 0.92 },
    { autoAlpha: 1, y: rise, scale, duration: 0.38 },
    0,
  ).to(word, { y: 0, scale: 1, duration: 0.56, ease: "power3.inOut" }, 0.42);
  const reach = Math.max(
    ...Array.from(nodes.values(), (n) => Math.abs(n.x)),
    1,
  );
  for (const { el, box, x } of nodes.values()) {
    const side = Math.sign(x),
      depth = Math.abs(x) / reach;
    const stackedX = side * depth * H * 0.16;
    gsap.set(el, { x: stackedX, y: H * 0.075, opacity: 0 });
    gsap.set(box, {
      rotationY: -28,
      rotationX: -3,
      rotation: side * depth * 12,
      scale: 0.72,
    });
    tl.to(el, { opacity: 1, y: 0, duration: 0.22 }, 0.61 + depth * 0.14);
    if (side) {
      tl.to(el, { x: stackedX * 1.85, duration: 0.19 }, 0.74 - depth * 0.11)
        .to(
          el,
          { x, duration: 0.55, ease: "power3.inOut" },
          0.94 - depth * 0.11,
        )
        .to(
          box,
          {
            rotationY: -90,
            rotationX: 0,
            rotation: 0,
            scale: 0.91,
            duration: 0.51,
            ease: "power2.inOut",
          },
          0.94 - depth * 0.11,
        );
    } else {
      tl.to(
        box,
        {
          rotationY: -90,
          rotation: 0,
          scale: 0.91,
          duration: 0.37,
          ease: "power2.inOut",
        },
        0.91,
      ).to(
        box,
        {
          rotationY: -15,
          rotationX: -5,
          rotation: -6,
          scale: 1.045,
          duration: 0.59,
          ease: "back.out(1.12)",
        },
        1.29,
      );
    }
  }
  tl.to(ui, { autoAlpha: 1, y: 0, stagger: 0.035, duration: 0.32 }, 1.57);
  // Keep the entrance short even when the browser throttles frames.
  const began = performance.now();
  function advance() {
    tl.time((performance.now() - began) / 1000, false);
  }
  const deadline = setTimeout(finish, tl.duration() * 1000 + 60);
  gsap.ticker.add(advance);
}
start();
addEventListener("resize", resize);
new ResizeObserver(resize).observe(stage);
