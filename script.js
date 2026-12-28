"use strict";

const sectionMenu = document.querySelector(".nav-mast");
if (sectionMenu) sectionMenu.id ||= "section-menu";

const parseDateKey = (value) => {
  const parts = value.match(/\d{4}(?:[.-]\d{1,2})?(?:[.-]\d{1,2})?/g) ?? [];

  if (parts.length === 0) {
    return { end: 0, start: 0 };
  }

  const normalize = (date) => {
    const [year, month = "12", day = "31"] = date.split(/[.-]/);
    return Number(`${year}${month.padStart(2, "0")}${day.padStart(2, "0")}`);
  };
  const start = normalize(parts[0]);
  const isCurrent = /present|current|현재/i.test(value);

  return {
    end: isCurrent ? 99991231 : normalize(parts.at(-1)),
    start,
  };
};

document.querySelectorAll(".ledger").forEach((ledger) => {
  const rows = [...ledger.querySelectorAll(":scope > .ledger-row")];

  rows
    .map((row, originalIndex) => {
      const dateSource =
        row.dataset.sortDate ??
        row.querySelector("time")?.dateTime ??
        row.firstElementChild?.textContent ??
        "";

      return { row, originalIndex, priority: Number(row.dataset.awardPriority || 0), ...parseDateKey(dateSource) };
    })
    .sort((a, b) => b.priority - a.priority || b.end - a.end || b.start - a.start || a.originalIndex - b.originalIndex)
    .forEach(({ row }) => ledger.append(row));
});

const year = document.querySelector("[data-current-year]");

if (year) {
  const currentYear = new Date().getFullYear().toString();
  year.textContent = currentYear;
  year.dateTime = currentYear;
}

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");

if (lightbox && lightboxImage && typeof lightbox.showModal === "function") {
  document.querySelectorAll("a[data-lightbox]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const thumb = link.querySelector("img");
      lightboxImage.src = link.href;
      lightboxImage.alt = thumb ? thumb.alt : "";
      lightboxImage.width = Number(link.dataset.fullWidth) || 1600;
      lightboxImage.height = Number(link.dataset.fullHeight) || 1067;
      lightbox.showModal();
    });
  });
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox || event.target.closest("[data-lightbox-close]")) {
      lightbox.close();
    }
  });
  lightbox.addEventListener("close", () => {
    lightboxImage.removeAttribute("src");
  });
}

// Play a linked YouTube or Instagram video in a dialog; without script the link opens that site.
document.querySelectorAll("a[data-video-embed]").forEach((link) => {
  if (typeof HTMLDialogElement !== "function") return;
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const korean = document.documentElement.lang === "ko";
    const dialog = document.createElement("dialog");
    dialog.className = "lightbox video-box";
    if (link.dataset.videoShape === "portrait") dialog.classList.add("video-box-portrait");
    dialog.setAttribute("aria-label", link.dataset.videoTitle);
    const frame = document.createElement("iframe");
    frame.src = link.dataset.videoEmbed;
    frame.title = link.dataset.videoTitle;
    frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    const close = document.createElement("button");
    close.type = "button";
    close.className = "lightbox-close";
    close.textContent = "×";
    close.setAttribute("aria-label", korean ? "닫기" : "Close");
    dialog.append(frame, close);
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog || e.target === close) dialog.close();
    });
    dialog.addEventListener("close", () => {
      dialog.remove();
      link.focus();
    });
    document.body.append(dialog);
    dialog.showModal();
  });
});

// Patents: expand or collapse every invention at once; print shows them all.
const patentToggle = document.querySelector(".patent-toggle");
const patentFamilies = [...document.querySelectorAll(".patent-family details")];

if (patentToggle && patentFamilies.length > 0) {
  const sync = () => {
    const allOpen = patentFamilies.every((item) => item.open);
    patentToggle.setAttribute("aria-expanded", String(allOpen));
    patentToggle.textContent = allOpen ? patentToggle.dataset.closeLabel : patentToggle.dataset.openLabel;
  };
  patentToggle.hidden = false;
  patentToggle.addEventListener("click", () => {
    const open = !patentFamilies.every((item) => item.open);
    patentFamilies.forEach((item) => {
      item.open = open;
    });
    sync();
  });
  patentFamilies.forEach((item) => item.addEventListener("toggle", sync));
}

window.addEventListener("beforeprint", () => {
  document.querySelectorAll("#patents details").forEach((item) => {
    item.open = true;
  });
});

// Keep each title in one place: each view points at the translated, editable source row.
function installHighlights(timeline) {
  const local = (ko, en) => document.documentElement.lang === "ko" ? ko : en;
  const kinds = [
    ["#prototype", local("시연", "Demo")],
    ["#overview", local("제품", "Product")],
    ["#experience", local("경력", "Role")],
    ["#awards", local("수상", "Award")],
    ["#patents", local("특허", "Patent")],
    ["#research", local("논문", "Paper")],
    ["#record-43", local("인터뷰", "Interview")],
    ["#record-39, #product-coverage", local("기사", "Article")],
    ["#talks", local("발표", "Talk")],
    ["#certification-1", local("인증", "Certification")],
    ["#max-advisory", local("전문위원", "Advisory")],
  ];
  function highlight(id) {
    const target = document.getElementById(id);
    const title = target?.querySelector(".patent-id ~ strong + span") ||
      target?.querySelector(".pf-title, strong, h2, h3, h4, .overview-products a");
    if (!title) return null;
    const link = document.createElement("a");
    link.href = "#" + id;
    link.className = "highlight-link";
    const kind = document.createElement("span");
    kind.textContent = kinds.find(([selector]) => target.closest(selector))?.[1];
    const name = document.createElement("span");
    name.textContent = title.textContent.trim();
    link.append(kind, name);
    return link;
  }

  installResearchMap(document.getElementById("research-map"), highlight);
  const related = {
    "record-15": ["record-45", "record-40", "record-39", "record-44"],
    "max-career": ["max-advisory"],
    "record-14": ["prototype", "career-summary-5", "record-43", "award-ces2026", "award-ces2025", "award-kifa2025", "certification-1"],
    "record-13": ["prototype", "career-summary-4", "record-43", "award-sw-ceo", "award-annual-ceo", "award-idea2024", "award-ces2024", "certification-1", "record-30"],
    "record-12": ["record-35", "patent-sr-gcl", "record-32"],
    "record-11": ["patent-outpainting"],
    "record-10": ["invention-11"],
    "record-9": ["invention-9", "invention-12", "invention-8", "invention-4", "invention-7"],
    "record-8": ["record-33"],
    "record-7": ["award-super-rookie"],
  };
  for (const [role, ids] of Object.entries(related)) {
    const row = document.getElementById(role);
    const links = ids.map(highlight).filter(Boolean);
    if (!row || !links.length) continue;
    const details = document.createElement("details");
    details.className = "career-results";
    const summary = document.createElement("summary");
    summary.textContent = local("관련 성과 보기", "Related highlights") + " (" + links.length + ")";
    summary.setAttribute("aria-label", summary.textContent + " · " + row.querySelector("strong").textContent);
    details.append(summary, ...links);
    (row.querySelector(".career-detail") || row).append(details);
  }

  // Selected work in progress, publications, and product milestones by calendar year.
  const years = [
    [2026, ["record-45", "record-40", "patent-sr-gcl"], ["press-11"]],
    [2025, ["record-42", "invention-3"], ["record-14", "record-43", "award-kifa2025"]],
    [2024, ["invention-9", "invention-11"], ["record-13", "award-sw-ceo", "award-idea2024"]],
    [2023, ["invention-12"], ["record-13", "award-annual-ceo"]],
    [2022, ["record-35"], []],
    [2021, ["record-12"], ["record-11"]],
    [2020, ["record-10"], ["record-11"]],
    [2019, ["record-34", "record-10"], ["record-9"]],
    [2018, [], ["record-9"]],
    [2017, [], ["record-9"]],
    [2016, ["record-33"], ["record-8", "record-9"]],
    [2015, [], ["record-8"]],
    [2014, [], ["record-7", "record-8"]],
    [2013, [], ["record-7"]],
    [2012, ["record-5"], ["record-6", "record-7"]],
    [2011, ["record-4"], []],
    [2010, ["record-3", "record-2"], []],
  ].map(([date, research, product]) => ({date, research, product, all: [...research, ...product]}));
  const rail = timeline.querySelector(".timeline-years");
  const results = timeline.querySelector(".timeline-results");
  const [newer, earlier] = timeline.querySelectorAll("button");
  const inputs = years.map(({date}) => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "timeline-year";
    input.value = date;
    label.append(input, String(date));
    rail.append(label);
    return input;
  });
  let topic = "all";
  let selected = 0;
  function nextYear(step) {
    let index = selected + step;
    while (inputs[index]?.disabled) index += step;
    return index;
  }
  function render(index) {
    selected = index;
    const input = inputs[index];
    input.checked = true;
    newer.disabled = !inputs[nextYear(-1)];
    earlier.disabled = !inputs[nextYear(1)];
    const label = input.parentElement;
    rail.scrollLeft = label.offsetLeft - (rail.clientWidth - label.offsetWidth) / 2;
    const date = document.createElement("b");
    date.textContent = input.value;
    const list = document.createElement("div");
    list.append(...years[index][topic].map(highlight).filter(Boolean));
    results.replaceChildren(date, list);
  }
  timeline.addEventListener("change", ({target}) => {
    if (target.name === "timeline-year") return render(inputs.indexOf(target));
    topic = target.value;
    inputs.forEach((input, index) => { input.disabled = !years[index][topic].length; });
    // Stay near the selected year if this topic has no entry there.
    const closest = inputs.reduce((best, input, index) => {
      if (input.disabled) return best;
      return Math.abs(index - selected) < Math.abs(best - selected) ? index : best;
    }, Infinity);
    render(closest);
  });
  newer.addEventListener("click", () => render(nextYear(-1)));
  earlier.addEventListener("click", () => render(nextYear(1)));
  timeline.hidden = false;
  document.querySelector(".timeline-shortcut").hidden = false;
  render(0);
}

const timeline = document.getElementById("career-timeline");
if (timeline) installHighlights(timeline);

// Share the original demo controls and responsive photography with the project story.
function installStory(story) {
  const stage = story.querySelector(".story-stage");
  const nav = stage.querySelector("nav");
  const links = [...nav.querySelectorAll("a")];
  const steps = links.map(link => document.getElementById(link.hash.slice(1)));
  const frames = [stage.querySelector("figure")];
  for (const id of ["press-2", "photo-gallery-9"]) {
    const original = document.getElementById(id)?.querySelector("img");
    if (!original) return;
    const figure = document.createElement("figure");
    const image = original.cloneNode();
    image.removeAttribute("data-portfolio-alt");
    image.sizes = "(max-width: 839px) 90vw, 50vw";
    const caption = document.createElement("figcaption");
    const link = document.createElement("a");
    link.href = "#" + id;
    link.textContent = (id === "press-2" ? "Bloomberg Media Studios" : "Samsung Newsroom") + " →";
    caption.append(link);
    figure.append(image, caption);
    figure.hidden = true;
    nav.before(figure);
    frames.push(figure);
  }
  nav.hidden = false;
  let active = -1;
  let queued = false;
  function update() {
    queued = false;
    const stacked = matchMedia("(max-width: 839px)").matches;
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    const line = top + (stacked ? stage.offsetHeight + 80 : Math.min(210, innerHeight * .24));
    const current = steps.reduce((last, step, index) => step.getBoundingClientRect().top <= line ? index : last, 0);
    if (current === active) return;
    active = current;
    frames.forEach((frame, index) => {
      frame.hidden = index !== active;
      if (index === active) links[index].setAttribute("aria-current", "step");
      else links[index].removeAttribute("aria-current");
      steps[index].classList.toggle("is-active", index === active);
    });
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }
  function measure() {
    story.style.setProperty("--stage-height", stage.offsetHeight + "px");
    schedule();
  }
  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(stage);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", schedule, {passive: true});
        schedule();
      } else window.removeEventListener("scroll", schedule);
    }).observe(story);
  } else window.addEventListener("scroll", schedule, {passive: true});
  window.addEventListener("resize", measure);
  measure();
}

const story = document.getElementById("prototype");
if (story?.querySelector(".story-stage")) installStory(story);

// Perspective projection keeps the buttons and the wireframe in the same 3D space.
function installResearchMap(map, highlight) {
  if (!map) return;
  const space = map.querySelector(".map-space");
  const canvas = space.querySelector("canvas");
  const context = canvas.getContext("2d");
  const select = map.querySelector("select");
  const results = map.querySelector(".map-results");
  const topics = [
    {label:"Mobile 3D", date:"2012–2016", point:[-.68,-.61,.12], color:"#a0acff", ids:["record-8","record-33"]},
    {label:"Smart TV", date:"2016–2019", point:[-.84,.24,-.4], color:"#ffbc7a", ids:["record-9","invention-9","invention-12"]},
    {label:"Gallery", date:"2020–2021", point:[-.2,.68,.31], color:"#77e6c5", ids:["record-11","patent-outpainting"]},
    {label:"SR-GCL", date:"2021–2022", point:[.69,.4,-.44], color:"#d4a0ff", ids:["record-12","record-35","patent-sr-gcl"]},
    {label:"AI Vision", title:"AI Vision Inside", date:"2023–2025", point:[0,-.12,.87], color:"#6ae4ff", ids:["record-13","career-summary-4","record-30","prototype"]},
    {label:"LLM", title:"LLM Post-Training", date:"2026", point:[.63,-.69,.2], color:"#fab1d3", ids:["record-15","record-45","record-40"]},
  ];
  let yaw = 0, pitch = 0, selected = 4;
  const buttons = topics.map((topic, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "map-node";
    button.style.setProperty("--tone", topic.color);
    button.textContent = topic.label;
    button.setAttribute("aria-label", topic.title || topic.label);
    button.addEventListener("click", event => {
      if (event.detail && moved) return;
      choose(index);
    });
    space.append(button);
    select.add(new Option(topic.title || topic.label, index));
    return button;
  });

  let width, height, radius;
  function draw() {
    const sine = Math.sin(yaw), cosine = Math.cos(yaw);
    const up = Math.sin(pitch), front = Math.cos(pitch);
    function project([x,y,z]) {
      const depth = z*cosine - x*sine;
      const distance = depth*front + y*up;
      const scale = 3.6 / (3.6 - distance);
      return {
        x: width/2 + (x*cosine + z*sine)*radius*scale,
        y: height/2 + (y*front - depth*up)*radius*scale,
        scale,
      };
    }
    const points = topics.map(topic => project(topic.point));
    if (context) {
      context.clearRect(0, 0, width, height);
      const path = (coords, color) => {
        context.beginPath();
        for (const point of coords) context.lineTo(point.x, point.y);
        context.strokeStyle = color;
        context.stroke();
      };
      // Great circles and latitude guides make the rotation readable at every angle.
      const circle = Array.from({length: 81}, (_, i) => i * Math.PI / 40);
      for (let i = 0; i < 7; i++) {
        const angle = i * Math.PI / 7;
        path(circle.map(t => project([Math.sin(t)*Math.cos(angle), Math.cos(t), Math.sin(t)*Math.sin(angle)])), "#95caff24");
      }
      for (let i = -3; i <= 3; i++) {
        const y = i / 4, r = Math.sqrt(1-y*y);
        path(circle.map(t => project([r*Math.sin(t), y, r*Math.cos(t)])), "#95caff24");
      }
      for (let i = 0; i < 156; i++) {
        const y = 2*i/156 - 1, r = Math.sqrt(1-y*y);
        const point = project([r*Math.sin(2.4*i), y, r*Math.cos(2.4*i)]);
        context.fillStyle = point.scale > 1 ? "#afdfffba" : "#9cc5ff4a";
        context.fillRect(point.x, point.y, 1.6*point.scale, 1.6*point.scale);
      }
      for (let i = 1; i < points.length; i++) {
        path([points[i-1],points[i]], i === selected || i-1 === selected ? topics[selected].color : "#bccbff76");
      }
    }
    // Keep projected labels individually clickable when the front and back overlap.
    const placed = [];
    const order = points.map((_,i) => i).sort((a,b) => points[b].scale - points[a].scale);
    for (const index of order) {
      const point = points[index], button = buttons[index];
      const x = Math.max(46, Math.min(width - 46, point.x));
      const y = Math.max(30, Math.min(height - 38, point.y));
      let top = y;
      for (let i = 0; i < 12; i++) {
        const candidate = y + Math.ceil(i/2) * (i%2 ? 54 : -54);
        if (candidate < 28 || candidate > height-38) continue;
        if (placed.every(p => Math.abs(p.x-x) >= 90 || Math.abs(p.y-candidate) >= 53)) {
          top = candidate;
          break;
        }
      }
      placed.push({x,y:top});
      if (context && Math.abs(top-point.y) > 5) {
        context.beginPath();
        context.moveTo(point.x,point.y);
        context.lineTo(x,top);
        context.strokeStyle = topics[index].color + "99";
        context.stroke();
      }
      button.style.transform = "translate(-50%, -50%) translate(" + x + "px," + (top+10) + "px)";
      button.style.setProperty("--depth",point.scale);
    }
  }
  function resize() {
    width = space.clientWidth;
    height = space.clientHeight;
    radius = Math.min(width*.42, height*.43);
    const dpr = Math.min(devicePixelRatio,2);
    canvas.width = Math.round(width*dpr);
    canvas.height = Math.round(height*dpr);
    context?.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }
  function choose(index) {
    selected = index;
    select.value = String(index);
    buttons.forEach((button,i) => button.setAttribute("aria-pressed",String(i === index)));
    const topic = topics[index];
    const date = document.createElement("p");
    date.textContent = topic.date;
    results.replaceChildren(date, ...topic.ids.map(highlight).filter(Boolean));
    draw();
  }

  let drag = null, moved = false;
  space.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    moved = false;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, yaw, pitch};
    event.target.setPointerCapture(event.pointerId);
  });
  space.addEventListener("pointermove", event => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!moved && Math.hypot(dx,dy)<5) return;
    moved = true;
    yaw = drag.yaw + dx / width * 5;
    pitch = Math.max(-1.5, Math.min(1.5, drag.pitch - dy / height * 3));
    draw();
  });
  space.addEventListener("lostpointercapture", () => { drag = null; });
  space.addEventListener("keydown", event => {
    const arrows = {ArrowLeft:[-.3,0], ArrowRight:[.3,0], ArrowUp:[0,.3], ArrowDown:[0,-.3]};
    if (!arrows[event.key]) return;
    event.preventDefault();
    const [dx,dy] = arrows[event.key];
    yaw += dx;
    pitch += dy;
    draw();
  });
  for (const button of map.querySelectorAll("[data-rotate]")) {
    button.addEventListener("click", () => {
      const turn = Number(button.dataset.rotate);
      if (turn) yaw += turn * Math.PI/6;
      else yaw = pitch = 0;
      draw();
    });
  }
  select.addEventListener("change", () => choose(Number(select.value)));
  map.hidden = false;
  document.querySelector(".map-shortcut").hidden = false;
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(space);
  else window.addEventListener("resize",resize);
  resize();
  choose(selected);
}

;(() => {
  const trigger = document.getElementById('openCard');
  const dialog = document.getElementById('digital-card');
  const mail = document.querySelector('.intro-contact a[href$="@samsung.com"]')?.href.slice(7);
  if (!trigger || !dialog?.showModal || !/^[a-z0-9._+-]+@samsung\.com$/i.test(mail)) return;
  const ko = document.documentElement.lang.startsWith('ko');
  const label = (a, b) => ko ? a : b;
  const name = label('김민수', 'Minsoo Kim');
  const company = document.querySelector('.identity .employer').textContent.trim();
  const title = document.querySelector('.identity .role-title').textContent.trim();

  // Static URL codes from card-contacts/vendor/qr/qrcode.mjs, byte mode, ECC M.
  // Packed row by row, low bit first. No remote QR service or runtime encoder.
  const [url, size, matrix] = [
    ["https://33modeling.github.io/me/#digital-card",33,"fw65/IM86wp2dYXQ7Ypgqdt1H0s3KAmt4F9VVX+AoP4AfXRKfUphPNnu7U9Bg9n5lB9OFK8jYdeQPN9/nbPbcpIz89tCGR08ct0mLZd4yVHGw68OwBr78TmaYB4SCrjIovx/zTpKnwGuHqL+UUpXCUr6jNf1Eferq5YQblfk1YsgdRI7f+nGiwA="],
    ["https://33modeling.github.io/me/english.html#digital-card",33,"f+2D/IPUUgp2YZnW7apopNt1UVk3qBar4F9VVX+ALtkA0ZXyPz+rCcUFi8OWkrDxC8TEun9zx8xUxXmq7LkU0PEPdVT6lwTLQ8F5vYu/ssH/bSysKd/jVi1UHZrOOTTSPNtHU/56nwDWK6L9XUfUCFLSidSVrfazy43UR5d7pI8gSLECf2v2BwE="]
  ][ko ? 0 : 1];

  function build() {
    const find = selector => dialog.querySelector(selector);
    dialog.innerHTML = `
      <div class="card-face">
        <button type="button" class="card-close" autofocus aria-label="${label('닫기', 'Close')}">×</button>
        <div class="card-company"></div>
        <h2 id="card-name">${name}</h2>
        <div class="card-title"></div>
        <a class="card-email"></a>
      </div>
      <div class="card-body">
        <canvas role="img" aria-label="${label('디지털 명함 QR 코드', 'Contact card QR code')}"></canvas>
        <div class="card-actions">
          <a class="card-vcf" download="Minsoo-Kim.vcf">${label('연락처 저장', 'Save contact')}</a>
          <a class="card-png" download="Minsoo-Kim-QR.png">${label('QR 코드 저장', 'Save QR code')}</a>
          <button type="button" class="card-copy">${label('링크 복사', 'Copy link')}</button>
          <button type="button" class="card-share" hidden>${label('공유', 'Share')}</button>
        </div>
      </div>
      <div class="card-status" role="status"></div>
      <input hidden readonly aria-label="${label('명함 링크', 'Card link')}">`;
    find('.card-company').textContent = company;
    find('.card-title').textContent = title;
    find('.card-email').textContent = mail;
    find('.card-email').href = 'mailto:' + mail;
    find('.card-close').onclick = () => dialog.close();

    const bits = atob(matrix);
    const canvas = find('canvas');
    canvas.width = canvas.height = (size + 8) * 8;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0c1834';
    for (let i = 0; i < size * size; i++) {
      if (bits.charCodeAt(i >> 3) & (1 << (i & 7))) {
        ctx.fillRect((i % size + 4) * 8, (Math.floor(i / size) + 4) * 8, 8, 8);
      }
    }
    find('.card-png').href = canvas.toDataURL('image/png');
    const escapeField = value => value.replace(/[\\,;]/g, '\\$&').replace(/\r\n?|\n/g, '\\n');
    const vcard = [
      'BEGIN:VCARD', 'VERSION:3.0', ko ? 'N:김;민수;;;' : 'N:Kim;Minsoo;;;', 'FN:' + name,
      'ORG:' + escapeField(company), 'TITLE:' + escapeField(title), 'EMAIL;TYPE=WORK:' + mail,
      'URL:' + url, 'END:VCARD', ''
    ].join('\r\n');
    find('.card-vcf').href = 'data:text/vcard;charset=utf-8,' + encodeURIComponent(vcard);

    const status = find('.card-status');
    const input = find('input');
    input.value = url;
    function selectLink() {
      status.textContent = label('아래 링크를 복사해 주세요.', 'Copy the link below.');
      input.hidden = false;
      input.focus();
      input.select();
    }
    find('.card-copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(url);
        input.hidden = true;
        status.textContent = label('링크를 복사했습니다.', 'Link copied.');
      } catch { selectLink(); }
    };
    const share = find('.card-share');
    if (navigator.share) {
      share.hidden = false;
      share.onclick = async () => {
        try { await navigator.share({title: name + ' · ' + company, url}); }
        catch (error) { if (error.name !== 'AbortError') selectLink(); }
      };
    }
    dialog.addEventListener('close', () => {
      status.textContent = '';
      input.hidden = true;
    });
  }
  trigger.hidden = false;
  trigger.addEventListener('click', () => {
    if (!dialog.hasChildNodes()) build();
    dialog.showModal();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
})();

// Count dated records in the profile. A grant takes its own date, not its family's latest date.
(() => {
  const section = document.getElementById("impact");
  if (!section) return;
  const ko = document.documentElement.lang.startsWith("ko");
  const t = (korean, english) => ko ? korean : english;
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    if (tag === "button") node.type = "button";
    return node;
  };
  const categories = [t("논문", "Papers"), t("등록 특허", "Patent grants"), t("수상", "Awards")];
  const subjects = [
    [t("영상 처리 · 3D 모델링", "Imaging and 3D modeling"), ["record-33", "patent-outpainting", "invention-10"]],
    [t("콘텐츠 · 텍스트 인식", "Content and text recognition"), ["invention-4", "invention-5", "invention-6", "invention-7", "invention-8", "invention-9", "invention-12"]],
    [t("추천 시스템", "Recommender systems"), ["record-35", "patent-sr-gcl", "invention-3"]],
    [t("공간 분석 · Wi-Fi", "Spatial analysis and Wi-Fi"), ["record-34", "invention-11"]],
    ["AI Vision Inside", ["award-sw-ceo", "award-annual-ceo", "award-ces2026", "award-kifa2025", "award-ces2025", "award-idea2024", "award-kifa2024", "award-ces2024"]],
    [t("기타 사내 수상", "Other internal awards"), ["award-work-smart", "award-cto", "award-super-rookie"]],
  ];
  const records = [];
  const seen = new Set();
  const productAwards = document.querySelectorAll("#awards .awards-ledger")[1];
  for (const [kind, selector] of ["#research .ledger-row", "#patents .pf-regs li", "#awards .award-row"].entries()) {
    for (const row of document.querySelectorAll(selector)) {
      const entry = row.closest(".patent-family, .ledger-row");
      const date = row.querySelector("time")?.dateTime;
      const source = row.querySelector("a[href^='https:']")?.href;
      const number = kind === 1 ? source?.match(/\/patent\/([A-Z0-9]+)/)?.[1] : "";
      const key = kind === 1 ? number : entry?.id;
      if (!key || !date || seen.has(key)) continue;
      seen.add(key);
      const subject = subjects.find(([, ids]) => ids.includes(entry.id))?.[0] || t("기타", "Other");
      const title = entry.querySelector(".pf-title, strong").textContent.trim();
      records.push({kind, subject, title, id: entry.id, year: Number(date.slice(0,4)), date, source, number,
        product: kind === 2 && productAwards?.contains(entry)});
    }
  }
  if (!records.length) return;
  records.sort((a,b) => b.date.localeCompare(a.date));
  const start = records.at(-1).year, end = records[0].year;
  const years = Array.from({length: end-start+1}, (_,i) => start+i);
  const heading = make("div", "section-lead impact-header");
  const title = make("h2", "", t("연구 실적", "Research record"));
  title.id = "impact-title";
  const toggle = make("button", "impact-toggle");
  const body = make("div", "impact-body");
  body.id = "impact-body";
  toggle.setAttribute("aria-controls", body.id);
  function collapse(hidden) {
    body.hidden = hidden;
    toggle.setAttribute("aria-expanded", String(!hidden));
    toggle.textContent = hidden ? t("펼치기", "Show dashboard") : t("접기", "Hide dashboard");
  }
  toggle.addEventListener("click", () => collapse(!body.hidden));
  collapse(false);
  heading.append(title, toggle);
  section.setAttribute("aria-labelledby", title.id);
  section.append(heading,body);
  section.hidden = false;

  const controls = make("div", "impact-controls");
  function picker(label, all, choices) {
    const field = make("label", "", label);
    const select = make("select");
    select.add(new Option(all, ""));
    for (const value of choices) select.add(new Option(value, value));
    field.append(select);
    controls.append(field);
    return select;
  }
  const topic = picker(t("주제", "Topic"), t("전체 주제", "All topics"), new Set(records.map(item => item.subject)));
  const year = picker(t("연도", "Year"), t("전체 연도", "All years"), [...years].reverse());
  const reset = make("button", "impact-reset", t("전체 보기", "Reset filters"));
  controls.append(reset);
  const guide = make("p", "impact-guide", t(
    "전체 연도 합계입니다. 항목이나 연도를 선택하면 아래에 관련 기록이 표시됩니다.",
    "Totals cover all years. Select a category or year to see the records below."
  ));
  const metrics = make("div", "impact-metrics");
  const plot = make("div", "impact-plot");
  plot.setAttribute("role", "group");
  plot.setAttribute("aria-label", t("연도별 기록 선택", "Select a year to view its records"));
  const note = make("p", "impact-note", t(
    "논문은 공개·발표 연도, 특허는 국가별 등록번호의 등록·공고 연도, 수상은 선정 연도로 표시합니다. 출원은 제외합니다. 제품 수상은 개발에 참여한 제품의 대외 수상입니다.",
    "Papers use the year of publication or presentation. Each patent number counts once in its grant or grant notice year. Applications are excluded. Awards use the selection year and include external honors for products Minsoo helped develop."
  ));
  const status = make("h3", "impact-status");
  status.setAttribute("aria-live", "polite");
  const evidence = make("ol", "impact-evidence");
  evidence.tabIndex = 0;
  evidence.setAttribute("aria-label", t("선택한 기록과 원문", "Selected records and sources"));
  body.append(controls, guide, metrics, plot, note, status, evidence);

  let kind = -1;
  const kinds = categories.map((label, i) => {
    const button = make("button", "impact-kind");
    button.dataset.kind = i;
    button.addEventListener("click", () => {
      kind = kind === i ? -1 : i;
      year.value = "";
      render();
    });
    button.append(make("span", "", label), make("b"), make("small"));
    metrics.append(button);
    return button;
  });
  const columns = years.map(value => {
    const button = make("button", "impact-year");
    button.dataset.year = value;
    button.append(make("span", "impact-stack"), make("span", "", value));
    button.addEventListener("click", () => {
      year.value = year.value === String(value) ? "" : String(value);
      render();
    });
    plot.append(button);
    return button;
  });
  function sourceRow(item) {
    const li = make("li");
    li.dataset.kind = item.kind;
    const category = item.kind === 2
      ? item.product ? t("제품 수상", "Product award") : t("개인·사내 수상", "Individual or internal award")
      : categories[item.kind];
    const label = make("span", "impact-meta", item.date + " · " + category);
    const detail = make("a", "impact-detail", item.title);
    detail.href = "#" + item.id;
    li.append(label, detail);
    if (item.source) {
      const source = make("a", "impact-source", (item.number || t("원문", "Source")) + " ↗");
      source.href = item.source;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      li.append(source);
    }
    return li;
  }
  function render() {
    const scoped = records.filter(item => !topic.value || item.subject === topic.value);
    const selected = scoped.filter(item => kind < 0 || item.kind === kind);
    const groups = years.map(value => selected.filter(item => item.year === value));
    const peak = Math.max(1, ...groups.map(group => group.length));
    const products = scoped.filter(item => item.product).length;
    const grants = scoped.filter(item => item.kind === 1);
    const inventions = new Set(grants.map(item => item.id)).size;
    kinds.forEach((button,i) => {
      const count = scoped.filter(item => item.kind === i).length;
      button.setAttribute("aria-pressed", String(i === kind));
      button.disabled = !count;
      button.querySelector("b").textContent = count;
      button.querySelector("small").textContent = [
        t("공개·발표", "Published or presented"),
        t("발명 " + inventions + "건", inventions + (inventions === 1 ? " invention" : " inventions")),
        t("개인·사내 " + (count-products) + " · 제품 " + products, (count-products) + " individual or internal · " + products + " product"),
      ][i];
    });
    columns.forEach((button,i) => {
      const group = groups[i];
      const parts = categories.map((label,k) => group.filter(item => item.kind === k).length);
      const label = categories.map((name,k) => name + " " + parts[k]).join(", ");
      button.title = years[i] + " · " + label;
      button.setAttribute("aria-label", button.title);
      button.setAttribute("aria-pressed", String(year.value === String(years[i])));
      const stack = button.querySelector(".impact-stack");
      stack.replaceChildren(make("b", "", group.length));
      parts.forEach((amount,k) => {
        if (!amount) return;
        const segment = make("span");
        segment.dataset.kind = k;
        segment.style.height = 100 * amount / peak + "%";
        stack.append(segment);
      });
    });
    const visible = year.value ? groups[Number(year.value)-start] : groups.flat();
    const label = [year.value || (start + "–" + end), kind < 0 ? "" : categories[kind],
      t(visible.length + "건", visible.length + (visible.length === 1 ? " record" : " records"))];
    status.textContent = label.filter(Boolean).join(" · ");
    evidence.replaceChildren(...visible.sort((a,b) => b.date.localeCompare(a.date)).map(sourceRow));
    evidence.hidden = !visible.length;
    evidence.scrollTop = 0;
    reset.disabled = !topic.value && !year.value && kind < 0;
    const active = plot.querySelector('[aria-pressed="true"]');
    if (active) plot.scrollLeft = active.offsetLeft - (plot.clientWidth-active.offsetWidth)/2;
    else plot.scrollLeft = plot.scrollWidth;
  }
  topic.addEventListener("change", () => { kind = -1; year.value = ""; render(); });
  year.addEventListener("change", render);
  reset.addEventListener("click", () => { topic.value = ""; year.value = ""; kind = -1; render(); });
  render();
})();

// Venue and grant records use separate layers. Their markers never represent travel.
;(() => {
  const root = document.querySelector('#world-map');
  if (!root || root.querySelector('#world-map-title')) return;
  const local = (ko, en) => document.documentElement.lang === 'ko' ? ko : en;
  const text = (el, selector) => el.querySelector(selector)?.textContent.trim();
  const count = n => local(n + '건', n + (n === 1 ? ' record' : ' records'));
  const news = 'https://news.samsung.com/global/';
  const launch = {
    date: '2024-04-03', type: local('삼성전자 제품 공개', 'Samsung product launch'),
    title: local('웰컴 투 비스포크 AI 미디어데이', 'Welcome to Bespoke AI · Media Day'),
    href: news + 'welcome-to-bespoke-ai-samsung-media-day-events-spotlight-ai-home-innovations-in-seoul-paris-and-new-york-city'
  };
  const paper = local('학회 논문', 'Conference paper');
  const talk = local('발표', 'Talk');
  function record(id, type, venue) {
    const row = document.getElementById(id);
    const link = row?.querySelector('a[href]');
    if (!link) return;
    return {
      date: row.querySelector('time')?.dateTime, type, venue, href: link.href,
      title: text(row, 'strong'), subtitle: text(row, ':scope > span')
    };
  }
  // Anchor coordinates in degrees, callout centers in the 720 × 360 map.
  const events = [
    {name: local('서울', 'Seoul'), point: [126.98,37.57], label: [612,52], records: [
      record('record-40',talk), record('record-45',talk), record('record-42',talk), launch
    ]},
    {name: local('데이비스', 'Davis'), point: [-121.74,38.54], label: [103,51], records: [
      record('record-34',paper,'https://middleware-conf.github.io/history/')
    ]},
    {name: local('라스베이거스', 'Las Vegas'), point: [-115.14,36.17], label: [149,198], records: [
      {date:'2025',type:local('제품 전시', 'Exhibit'),title: 'AI Vision Inside · CES 2025',
        href:document.querySelector('#photo-gallery-5 a')?.href,
        venue:news+'ces-2025-a-new-era-of-personalized-appliances-samsung-showcases-home-ai-innovations'},
      record('record-33',paper,'https://www.proceedings.com/content/029/029849webtoc.pdf#page=1')
    ]},
    {name: local('뉴욕', 'New York'), point: [-73.99,40.76], label: [273,53], records: [
      launch, {date:'2024',type:local('옥외 광고', 'Outdoor campaign'),
        title: local('타임스퀘어의 AI Vision Inside', 'AI Vision Inside in Times Square'),
        href:document.querySelector('#press-8 a[href$=".mp4"]')?.href}
    ]},
    {name: local('파리', 'Paris'), point: [2.35,48.86], label: [414,167], records:[launch]}
  ];
  const grants = [
    {code:'KR',name:local('한국','Korea'),point:[127.8,36.4],label:[609,51]},
    {code:'US',name:local('미국','United States'),point:[-98.5,39],label:[157,50]},
    {code:'EP',name:local('유럽','Europe'),point:[12,49],label:[364,47]},
    {code:'CN',name:local('중국','China'),point:[104,35],label:[492,190]}
  ];
  for (const place of grants) place.records = [];
  // Only links in the granted-patent list qualify. Pending applications are separate.
  for (const link of document.querySelectorAll('#patents .pf-regs a[href]')) {
    const number = link.pathname.match(/\/patent\/([A-Z]{2}\d+B\d?)(?:\/|$)/)?.[1];
    const place = grants.find(p => number?.startsWith(p.code));
    if (!place) continue;
    place.records.push({type:number, title:text(link.closest('.patent-family'),'.pf-title'),
      date:link.closest('li').querySelector('time')?.dateTime, href:link.href});
  }
  for (const place of [...grants,...events]) {
    place.records = place.records.filter(item => item?.href && item.title)
      .sort((a,b) => (b.date || '').localeCompare(a.date || ''));
  }
  const layers = [events,grants].map(list => list.filter(place => place.records.length));
  if (layers.some(list => !list.length)) return;

  // Natural Earth 1:110m Land, public domain. Simplified equirectangular coastline.
  // https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
  const land = 'M224.5 287.7 229.9 289.4 229 290.4 226.1 289.8 223.7 291.2 221.5 291 215.5 289 210.7 285.7 217.8 288.2 219.5 285.9 221.3 285 222.7 285.3 224.5 287.7ZM242.9 282.2 244.5 283.1 243.9 283.8 241.2 284.4 240.3 283.7 238.6 284.6 237.6 283.7 242.9 282.2ZM500.6 279.4 497.5 279.6 497.9 277.3 501.1 278.1 500.6 279.4ZM650.8 261.6 652.7 262.3 656.6 261.8 655.8 266.4 655.1 265.9 653.7 267.3 652.1 267.1 649.4 262.3 649.5 261.4 650.8 261.6ZM706 261.8 706.5 262.7 707.9 261.9 708.5 262.7 705.4 266.7 706.2 267.7 702.9 268.5 701.2 271.8 698.7 273.3 693.4 272.4 694.1 270.2 701.1 266.1 704.2 261.9 705.6 261 706 261.8ZM709.2 252.3 710.7 254.4 710.7 253.1 711.9 255.1 713.5 255.8 717 255.4 715.9 258.3 714.4 258.3 712 262.6 710.5 263.4 709.3 262.6 710.5 260.9 709.8 259.8 707.7 259 709.2 257.6 709.4 254.8 705.3 249.1 708.7 250.5 709.2 252.3ZM694.2 224.3 693.5 224.8 691 223.4 688.1 220.2 694.2 224.3ZM716.8 214.7 717.1 216.3 714.8 216.3 715.3 214.8 716.8 214.7ZM718.7 213.6 717.5 214 717.2 213.3 720 212.1 720 213.1 718.7 213.6ZM695.7 212.9 695 213.2 694.4 211.8 695.7 212.9ZM694.2 209.9 694.5 211.5 693.6 211.3 693.3 209.3 694.2 209.9ZM460.1 207.1 460.8 211.4 460.4 212 459.7 210.8 459.4 211.4 459.6 213.8 454.2 229.9 450.8 231.2 448.1 230 446.5 224.1 448.8 220.1 447.9 214.8 448.9 212.4 452.6 211.6 455.4 209.2 455.7 207.3 456.6 207.6 458.4 204.1 460.1 207.1ZM647.1 207.5 647.8 209.1 649.1 208.3 650.8 210 652.8 217.9 657.7 220.8 659.4 224.7 661.5 224.8 661.8 226.9 665.7 230.5 666.3 232.1 666.2 234.5 667.1 236.2 666.2 241.9 660.7 251.3 660 254.9 656.6 255.6 652.6 258.1 649.8 256.8 650.1 255.8 647.2 257.6 641.3 256 639.2 252.3 636.2 251.2 636.9 250.3 636.4 248.8 635.4 250.2 633.7 250.5 635.8 247.3 635.6 245.8 632 249.8 630.4 249 628.6 245.2 622.7 243 612.3 244.4 608.4 245.9 607.3 247.8 599.8 248 596.1 250.1 593.3 250.1 590.1 248.4 590.1 247.3 591.4 246.5 591.4 243.2 586.7 232.2 587.6 233.1 586.9 231.2 588.5 232.6 586.8 228.8 588.3 223.5 588.5 225 589.3 223.7 593.4 221.4 601.7 219.4 604.5 216.4 604.6 214.5 606 212.8 606.9 214.5 607.7 214.1 607 213.2 607.6 212.2 608.5 212.7 608.8 211.1 611.4 208.5 614.1 207.6 616.7 209.7 619.2 209.9 618.8 208.8 621.2 205.1 625.2 204.2 625.1 203.2 623.7 202.6 624.7 202.3 630.6 204.5 633 203.7 633.9 204.7 631.9 206.7 631 210 640.4 215.4 641.8 214.7 642.6 212.8 643.4 204.8 645 201.3 647.1 207.5ZM684.2 201 684.8 201.7 683.4 201.6 682.6 200.4 684.2 201ZM601.4 200.5 597.9 199.1 599.8 198.7 601.4 200.5ZM681.7 199.8 679.7 199.6 679.4 198.5 681.7 199.8ZM608.9 200.3 606.9 200.5 608 198.6 610.2 197.3 614.7 196.8 610.2 198.8 608.9 200.3ZM595.8 196.2 598.3 197.4 593.5 198.1 595.8 196.2ZM605.8 196.2 605.5 197.3 599.9 197.6 599.8 196.9 601.4 196.5 602.7 197.1 605.8 196.2ZM577.3 193.6 581.1 193.8 581.5 192.9 591.4 196.7 589.1 197.5 576.6 195.5 570.7 193.7 572.1 191.8 574.5 191.9 577.3 193.6ZM629.5 192.4 628.4 193.8 629 190.9 629.5 192.4ZM671.8 193.6 670.3 193.1 669 190.3 672 193.1 671.8 193.6ZM664 191 660.5 192.6 656.6 191.5 656.8 190.9 659.7 191 660.3 190 660.5 191.1 661.6 190.9 663.3 189.5 663.1 188.3 664.7 188.6 664 191ZM614.5 186.9 613.8 187.6 612 186.4 614.5 186.9ZM620.9 186.2 621.7 187.7 615.8 186.8 616.3 185.7 620.9 186.2ZM666.3 189 665.7 189.5 664.8 187.6 661.3 185.5 661.9 185 664.5 186.5 666.3 189ZM628.3 182.3 628.9 185.5 630.9 186.7 632.6 184.6 636.7 183.4 649.2 187.7 652 190.9 655.3 192.2 655.8 193.2 653.9 193.4 654.4 194.8 657.5 198.2 658.6 198.1 658.5 199 661.6 200.6 661.4 201.2 655.8 200.3 652.1 196.1 649.5 195.3 646.6 196.5 646.8 198 645.3 198.7 642.1 198.2 640.3 196.6 638.3 196.2 635.2 196.8 637.3 194.6 635.9 190.8 627.3 187.1 626 188.2 625.5 186.6 624 185.6 627.4 184.4 624.5 184.4 621 181.9 624.8 180.7 628.3 182.3ZM610.5 177.2 608.9 179.1 607.4 179.5 600.4 179.5 600.1 181 601.9 182.8 606.7 181.2 606.5 182.2 605.7 181.9 603 183.8 604.9 186.4 606.3 190.7 605.3 191.3 604.5 190.6 605.4 188.9 603.5 189.7 603 189.2 603.2 188.4 601.8 187.2 601.9 185.3 600.6 185.9 600.9 191.1 598.7 190.8 599 187 597.5 185.6 600.1 178.9 601.8 177.4 605.9 178.3 610.5 177.2ZM617.4 177.7 617.3 179.5 616.2 179.3 616.2 181.8 614.8 178 615.9 175.7 617.4 177.7ZM571.6 191.7 569.4 191.8 565.2 188.4 558.5 179.6 557.2 176.4 550.6 169 555 169.5 561.3 175.8 563.3 175.8 567.7 179.8 566.9 181.4 568.7 182.2 569.8 184.7 571.2 184.9 572.2 186.1 571.6 191.7ZM595.8 176.3 598 178.2 595.6 178.4 595 181.6 593.1 183 592.3 188 592 187.3 589.7 188.2 588.9 187 586.5 186.2 584.1 187 583.4 186 580.5 185.9 580.1 183.2 578.2 180.9 578.1 177.3 579.3 176 582.3 176.3 582.7 174.6 586 173.8 593.5 166.2 594.3 166.1 595.4 168 598.4 169.2 594.6 173.5 596.1 175.4 595.8 176.3ZM612.8 163.2 613.1 165.6 612.4 167.5 611.7 165.4 610.7 166.4 611.4 167.9 610.8 168.8 608.4 167.7 607.9 166.2 608.5 165.3 607.2 164.3 604.2 166.2 603.8 165.6 604.6 163.9 607 162.6 607.7 163.5 610.9 162 610.8 160.5 612.5 161.4 612.8 163.2ZM522.4 167.6 520.7 168.1 519.7 166.5 519.4 163.6 520.3 160.4 523.6 165 522.4 167.6ZM238.1 159.8 236.1 159.8 236.6 158.5 237.8 158.2 238.1 159.8ZM608 159.4 606 162 604.8 160.6 605.9 158.2 607 158.1 606.7 159.5 608.2 157.5 608 159.4ZM597 161.4 594.4 163.3 599 157.3 599.4 158.9 597 161.4ZM603.8 156.2 606.2 156.8 604 159.1 603.8 156.2ZM611 155.7 611.6 157.9 610 157.4 610.6 159.3 609.6 159.7 608.6 157 609.8 157.2 609.8 156.4 608.5 154.9 611 155.7ZM603.1 153.9 602.5 155.6 600.7 153.1 603.1 153.9ZM602.6 143 604.5 143 605 145.8 603.3 148.1 603.5 151.3 607.9 152.4 608.2 154.9 605.9 152.9 605.3 153.6 604.1 152.4 601.3 152.3 602 151 601.4 150.5 601.1 151.2 600.1 150.1 599.8 147.3 600.6 147.9 601.4 143 602.6 143ZM228.8 143.5 225.6 144.1 225.5 143.3 228.8 143.5ZM206.2 144.3 203.3 143.6 206.2 143.2 207.6 144.2 206.2 144.3ZM214.8 140.3 220.1 140.7 223.4 142.8 222.6 143.6 218.7 143.2 217.2 144.8 215.3 143.6 211.1 143.3 211.3 142.7 215.3 142.7 214.4 141 213.2 140.7 214.8 140.3ZM580.7 142.6 579 143.6 577.3 143 577.3 141.3 581.6 139.8 582 140.6 580.7 142.6ZM48.9 141.8 48.1 141.9 48.3 139.5 50.4 141 48.9 141.8ZM200.6 134.5 203.3 135 208.7 138.5 211.6 139.4 204.5 140.3 205.8 139.2 203.7 138.5 202.6 136.8 195.7 135.2 196.4 134.7 190.1 136.2 192.4 134.4 195.5 133.6 200.6 134.5ZM204.9 132.5 203.2 130.9 203.6 129.6 204.9 132.5ZM602.4 134.4 601.5 136.1 600.2 132.9 603 129.4 603.9 130 602.4 134.4ZM204.4 126.8 202.2 127.2 202 126.4 204.4 126.8ZM206 126.8 205.7 128.2 204.4 125.9 206 126.8ZM629.3 111.7 628.4 113.6 627.6 113 626 114.6 624.7 114 625.9 111.9 629.3 111.7ZM429.2 108.7 426 110.9 424.5 109.8 429.2 108.7ZM407.4 108.6 412.6 109.4 409.5 110.2 407 109.4 407.4 108.6ZM391 103.5 390.2 106.8 384.9 104.8 385.1 103.8 391 103.5ZM378.4 97.6 379.6 99 379.3 101.7 377.6 102.2 376.3 98.1 378.4 97.6ZM642 105.7 640.5 109.7 634.4 110.8 631.6 113.1 630.2 112.3 630.2 110.8 622 112.2 624 113.7 622.7 117.1 621.4 117.9 620.4 117.2 620.9 115.4 618.8 113.4 625.2 109.1 631.4 109 633.5 105.4 634.8 106.4 638.9 103.6 640.1 101.1 639.8 98.9 640.6 97.6 642.7 97.2 643.8 101.6 641.9 103.7 642 105.7ZM379.1 95.7 378.5 97.2 377.1 95.5 378.8 94 379.1 95.7ZM647.8 91.7 649.2 92.1 650.6 91.2 651.1 93.5 648.1 94 646.4 96 643.2 94.6 642.1 96.8 639.9 96.9 639.6 94.9 640.6 93.3 642.8 93.2 643.9 88.9 647.8 91.7ZM232.7 86.9 236 87.1 234.3 88.1 231.2 86.6 232 85.9 232.7 86.9ZM236.4 81.8 231 80.3 234.3 80.6 236.4 81.8ZM113 83 108.7 82.4 105.9 80.4 103.9 80 103.3 78.5 108.5 79.4 113 83ZM247.7 78.6 246.4 80.4 247.7 79.7 249.1 80.1 248.4 80.8 253.1 81.5 252.4 83 253.8 82.6 254.7 84.9 253.9 86.7 251.6 86.4 251.5 84.5 249.2 86.2 248 86.2 249.4 85.2 247.5 84.7 241.5 84.8 241.2 84.2 242.4 83.5 241.5 83 245.3 78.6 249.2 76.8 247.7 78.6ZM94.6 71.9 96.5 71.8 95.9 74 97.6 75.6 93.9 73.2 93.6 71.7 94.6 71.9ZM647.3 78.5 649.3 82.1 646.4 81.4 645.1 84.3 647.1 86.3 647 87.7 645.5 86.5 644.2 88.1 644.4 78.1 643.2 76.1 643.4 73.4 645.2 72.5 644.4 71.6 645.3 71.3 647.3 78.5ZM346.4 75.5 342.9 76.7 340.1 76.4 341.7 74.3 340.6 72.2 344.9 69.7 346.5 69.7 348.7 70.9 346.4 75.5ZM385.4 68.8 384.2 70.4 381.8 68.4 384.7 67.8 385.4 68.8ZM54 65.8 52 66.5 50.7 65.1 53.5 64.1 55.7 64.8 54 65.8ZM354 62.7 351.9 64.9 356.1 64.6 353.8 68.1 355.8 68.2 357.8 70.8 359.1 71.1 360.9 74.1 363.4 74.5 362.1 76.4 362.9 77.4 361.1 78.5 354.1 78.6 349.5 80.1 348.5 79.7 353.2 77.2 350 76.8 349.5 76 351.6 75.4 350.5 74.3 350.8 73 353.8 73.2 354.1 72 352.7 70.8 350.3 70.4 349.9 68.4 348.8 69.4 348.7 67.5 347.7 66.4 350 62.7 354 62.7ZM28.8 60.2 25.1 59.6 28.7 59.4 28.8 60.2ZM201.5 55.7 200.7 56.7 199.3 56 200.1 55.2 201.5 55.7ZM196.2 54.6 193.9 55.7 192 55.1 193.5 54.2 196.2 54.6ZM16.5 52.4 22.6 53.4 20.9 54.1 16.4 53.2 16.5 52.4ZM189.7 48.7 190.1 49.6 191.1 49.3 199.8 52.6 198 53.2 193.8 51.8 189 53.9 188.3 52.7 185.6 52.9 187.3 51.9 188.2 48.5 189.7 48.7ZM331 47.1 330.5 48.4 332.8 49.8 330.2 51.3 322.7 53 314.5 52.1 316.4 51.2 312.1 50.2 315.6 49.8 315.6 49.2 311.4 48.8 312.7 47.5 315.7 47.2 318.9 48.5 321.9 47.5 324.4 48 327.7 47 331 47.1ZM208.3 45.7 206 45.8 205.5 44.8 206.4 43.7 209.8 44 209.6 45.1 208.3 45.7ZM10 46.8 11.3 47.3 10.9 45.9 16.3 46.2 20.2 48.1 14.9 49.1 14.9 51.1 14.1 51.5 8 50.2 7.6 49.3 3.3 49.2 2.2 48.5 2.6 47.8 0.2 48.3 1.1 49.2 0 50 0 42.1 10.1 45.6 10 46.8ZM168.7 41.8 167.5 42.5 160.4 41.2 163.6 39.7 168.7 41.8ZM720 38.3 717.5 37.8 720 37 720 38.3ZM2.6 38.2 0 38.3 0 37 4.8 37.5 2.6 38.2ZM178.9 41 178.9 43.1 181.6 41.5 184 42.8 183.4 44.3 185.3 45.6 188.9 42.4 189 40.2 194.8 40.7 197.4 41.7 197.6 42.7 196.1 43.7 197.5 44.8 197.2 45.8 193.3 47.2 188.5 46.9 185.4 50.5 183 51.8 180.2 51.9 178.6 52.8 178.5 54.1 176.1 54.3 173.7 56 171.5 58.2 170.6 62.1 173.6 62.4 175.4 65.8 178.2 65.4 190 69.4 195.5 69.7 195.8 73.5 197.2 75.7 200.2 77.6 201.7 76.9 202.8 74.9 201.8 71.7 200.3 70.7 203.5 69.7 206.9 66.9 205.4 63.9 203 62.4 205.3 60.3 203.8 55.4 212.3 55.1 217.3 57.7 220.8 57.9 221.4 62.1 224.7 63.6 227.6 62.5 230.8 59.3 237.2 66.1 236.4 67.3 245.3 70.8 246.1 72.4 248.5 73.5 248.6 75.7 239.9 79.5 227.2 79.5 223 81.9 217.8 86.4 219.5 86 222.7 83.4 229.9 81.5 231.7 82.5 229.8 83.9 231.1 87.5 233.7 88.5 237 88.2 239 86 239.1 87.4 240.4 88.2 229.3 92.9 227.8 92.8 227.7 91.1 231.2 89.4 225.7 89.7 226.1 90.4 219.8 92.6 218.6 93.9 218.4 95.3 220.1 96.7 212.6 98.1 216.1 98.1 212.1 98.5 210.2 102.1 208.9 101 209.9 103.2 208.1 105.6 208.6 104.1 207.3 101.7 207.3 103.8 206.1 103.5 207.4 104.2 208.6 108.9 207.3 110.4 201.9 113 197.3 117.1 197.4 119.9 199.9 126.2 199.2 129.6 197.7 129.6 196.6 128.3 194.3 124.2 194.1 121.8 191.8 119.8 189.8 120.7 187.2 119.2 181.6 119.4 180.8 119.7 181.6 121.4 179.7 121.8 176.8 120.7 172.3 120.6 166.8 123.4 165.3 125.2 165.7 128.3 164.3 135.1 167.4 141.4 171.2 143.7 175.9 142.6 178.5 141.4 179.4 138 185.9 136.9 186.3 138.3 184.8 140.7 184.3 143.5 183.4 143 183.3 146.9 182.1 148.2 190 148 193.2 149.5 193.6 151.4 192.4 157.8 195.6 162 197.1 162.4 200.9 160.8 206.3 162.7 208.7 161.1 209 158.8 210.2 157.8 213.2 157.6 216.5 155.1 217.7 155.8 217.3 156.9 216.1 157.2 216.7 159.1 215.9 160.3 216.6 161.9 217.5 161.7 217.9 160.3 217.2 158.1 219.7 157.3 220.1 155.7 223.6 158.9 227.5 158.7 230.2 159.9 231.4 158.7 236.2 158.6 234.5 159.2 235.2 160.1 238.3 161.2 238.7 162.8 241.8 164 243.1 166.3 245.7 168.1 252.1 168.5 257.4 171.6 259 176.2 260.1 176.5 260.1 177.9 258.6 179.6 259.2 180.2 262.8 180.5 262.8 182.5 264.4 181.2 270.2 183.1 271.2 184.3 270.8 185.4 273.2 184.8 280 185.8 285.6 189.6 288.8 190.3 290.5 194.7 289.7 198 282.7 206.1 281.5 215.7 278.1 223.9 276 225.9 270.7 226.7 264.7 229.8 263 231.8 262.2 237.4 252.4 248.8 250.1 249.9 247.6 249.7 243.2 247.8 243 248.9 245.6 250.6 245.3 252 246.5 252.8 246.4 253.8 244.5 256.4 241.5 257.4 235.3 257.7 235.7 261.4 234.5 262.1 229.8 262.1 230 264.1 231.4 264.7 232.5 264.1 233.1 265.1 229.6 267 228.9 270.1 225.4 271.1 224.8 272.6 228.7 274.5 228 276.3 225.7 277.4 224.4 279.7 221.7 281.5 223.7 284.7 221.1 284.6 218.3 285.8 218 287.7 214.9 287.1 210.1 284.5 208.8 277.4 209.6 275.4 211.8 273.9 208.7 273.3 210.6 271.5 211.3 268.2 213.5 268.9 214.6 264.8 213.2 264.2 212.6 266.7 211.3 266.5 213.6 258.5 212.8 254.3 213.7 254.3 217.1 244.8 217 237.7 218.2 235.3 219.7 219.5 219.3 216.7 217.1 214.7 208 209.3 200.5 194.4 197.5 192.3 198.2 191.4 197.2 189.5 200.5 185.3 200 184.4 199.3 185.4 198.1 184.5 198.1 182.1 199.8 178.5 202.3 177.2 203.1 174.7 204.1 174.6 205.7 172.3 205 171.8 205.1 166.6 203.6 165 203.6 163.4 200.9 162.1 199 163.8 200 164.9 198.2 165.6 197.9 164.4 193 163.1 192.7 161.9 190.1 159.8 189.8 160.9 188.7 160.1 188.6 157.8 184.7 154.2 185.4 154 185 153.4 183 153.7 177.5 152.1 170.6 147.6 166.9 148.7 153 143.4 149 140.1 148.5 139.1 149.5 137.2 147.9 134.5 141.5 128.8 141.4 127.1 139.2 125.7 138.7 124.3 135.5 122.1 133.7 117.7 130.5 116.4 130.7 119.7 136.8 126.7 138.7 131.4 139.7 131.5 141.1 133.6 139.9 134.4 135.6 130.5 135.4 128 129.9 124.6 130.9 124.5 131.7 122.9 129 120.9 125.4 113.9 123 111.9 118.8 110.8 111.2 99.4 110.9 94.5 112.2 89 110.6 83.6 113.8 83.9 114.8 85.8 114.3 82 105.1 78.3 104 76.6 104.3 75.3 101.7 74.5 101.4 72.9 96.1 69 95.5 67.3 92.9 65.6 91.8 63.8 86.7 63.6 80.3 60.9 72.1 60 65.8 58.2 63.6 58.7 64 60 56.6 61.7 57.2 58.6 59.3 57.9 58.8 57.4 52 61.3 53.4 62.3 51.5 63.7 47.4 65.2 43.1 68 30.4 71.2 44.6 64.9 45.9 62.2 41.9 63.2 39.3 61.9 36.1 62.7 36.3 60.7 35 60 32.4 60.4 29.3 59 29.3 57.9 27.8 57 30.9 53.7 33.9 53.9 38.5 52.5 37 51.2 38.4 50.4 34.5 51.3 30.1 51.1 27.2 50.6 23.8 48.7 31.1 46.9 32.7 46.9 32.4 47.9 36.6 47.8 26.5 43.3 27.6 42.2 33.7 41.3 36.2 39.3 46.8 37.3 51.3 38.6 72.8 39.7 87 42.2 91.2 40.7 94.1 41 100.4 39.6 101.8 40.4 103.7 39 108.5 41 111.2 39.7 111.4 41.2 117.1 40.4 132.2 43.2 129.4 44.2 140.1 44 142.2 45.2 144.4 44.2 142.4 43.4 143.7 42.7 147.7 42.4 151.3 44 157.1 44.7 163.1 44.4 162.9 43.2 164.7 42.8 167.8 43.5 167.8 45.4 169 43.8 170.6 43.9 171.5 41.9 167.1 39.8 167.2 37.6 169.6 36.2 174.2 37.4 177 39.6 175.2 40.6 178.9 41ZM131.7 33.8 130.7 34.7 135.1 34.1 137.9 35.1 140.2 34.1 142 34.7 143.6 36.7 144.6 35.9 143.2 33.8 147 33.9 149.2 34.7 151.1 38 158 40 157.8 40.8 154.5 41 155.8 41.8 155.1 42.5 148.1 41.6 133.4 42.9 132.3 42 127.8 41.7 125.3 40.1 135.2 39.3 124.2 38.9 123.1 38.2 127.8 37.4 121.2 36.9 124.3 34.6 129.6 33.4 131.7 33.8ZM151 33.2 149.2 34.5 146.1 33.1 151 33.2ZM207.3 33.8 207.5 34.4 201 34.5 198.3 33.3 199.3 32.5 203.9 32.7 207.3 33.8ZM186.9 33.7 188.5 34.9 190.3 33.3 195.4 32.5 198.8 34.6 198.5 35.9 204.4 34.5 211.5 36.5 211.8 37.3 215.5 36.9 217.6 38.2 222.4 39 226.1 41.6 222.4 42.6 230.3 44.3 233.2 46.1 236.3 46.3 235.7 47.7 232.2 50 226.6 47.2 224 47.5 223.7 48.6 229.4 51.2 230.7 53.2 230 54.7 222.4 52.5 227.7 56.1 218 54.2 215.5 53.2 216.2 52.6 210.3 50.6 210.4 51.2 204.6 51.5 202.9 50.9 204.2 49.4 212.1 49.1 211.4 48.4 214.7 45.4 214.2 44.6 206.3 42.2 207.5 41.7 202.1 39.7 197.4 40.5 190.1 40.1 182.6 39.2 181 38.5 183.1 37.6 180.2 37.6 179.6 35.5 181.1 33.7 188.4 32.4 186.9 33.7ZM159.3 32.3 165.2 32.5 165.8 33.1 163.9 34 166.9 34.9 166.6 36.7 161.4 37.3 155 35 155 34.3 159.1 34.6 156.9 33.3 159.3 32.3ZM647.2 33.6 639.7 33.3 644.1 32.3 647.2 33.6ZM173.6 34.5 171.5 36 169.2 35.9 168 33.1 171 31.7 179 32.3 173.6 34.5ZM119.1 37.2 113.8 38.2 108.1 36.3 112.1 32.6 110.2 31.4 124.9 31.6 129 33.1 121.6 35 119.1 36.4 119.1 37.2ZM661.5 29.8 659.2 30.6 652.2 29.7 652.7 29 661.5 29.8ZM172.8 30 171.7 30.8 166.4 30.1 170.3 28.7 172.8 30ZM650.2 28.9 648.6 30.4 637.9 30.8 634 29.5 635 28.1 637.7 27.7 650.2 28.9ZM163 26.6 164.5 27.5 163.7 30 160.4 30.2 158.2 29.9 158.3 28.7 155 28.9 154.9 27.3 163 26.6ZM143.6 27.6 144.4 28.3 148.2 28.1 148.6 29 147.4 30 135.6 31.2 132.5 31.2 132.3 30.6 136.4 29.7 124.6 29.6 129.2 27 141.9 29.1 139 27.1 140.8 26.4 142.9 26.6 143.6 27.6ZM475.1 38.6 467.4 38.5 466.8 37.6 463.2 37.1 462.9 36 465 35.5 464.9 34.5 468.9 32.7 467 32.5 471.8 30.8 471.3 29.8 492.4 26.4 496.3 26.1 497.7 26.9 477 31.4 470.8 35.3 471.3 36.9 475.1 38.6ZM170.6 25.8 176.8 26.4 178.5 27.1 178.1 27.9 181.6 28.8 197.7 28.6 200.3 30.2 196.1 31.1 180.5 31 175.2 30.3 174.2 28.2 172.2 27.4 165.8 26.5 166.5 25.7 170.6 25.8ZM127.6 24.7 127.3 26.3 125.8 26.9 117 28.2 114.3 27.8 121.8 25 127.6 24.7ZM573.9 26.1 574.5 27 582.2 26.6 588.3 28.3 587.8 29.3 578.8 31.6 586 32.1 587.1 33.3 591.1 32.5 606.4 34.1 606.5 32.5 614 32.9 617.2 33.9 618.1 35.2 616.9 36 622.6 38.4 624.5 36.3 627.7 37.2 639.7 37 638.3 35.2 640.9 34.3 659 35.6 665.9 38.3 678 38.3 679.7 39.1 679.4 40.6 681.9 41.1 695.7 40.8 699.2 42.6 701.6 42 700 40.7 700.9 39.8 711.5 40.3 720 42.1 720 50 714.8 50.8 718.7 54 718.5 55.4 714.7 55 707.4 56.7 700.7 60.2 697.8 58.9 692.6 60.4 691.7 59.7 689.8 60.5 687.1 60.3 684 63.5 684.1 64.3 686.4 64.8 686.1 67.7 684.3 67.8 683.4 69.4 684.2 70.3 680.7 71.3 680 73.6 677.1 74.1 676.5 76.1 673.6 78 670.9 69.2 671.8 66.5 673.6 64.3 676.7 63.9 687.3 57.7 689 54.9 686.5 55.1 685.3 56.7 680.2 58.9 678.6 56.5 673.4 57.1 668.4 60.5 670.1 61.7 662.5 62.4 662.7 61 659.6 60.7 657.1 61.7 644.4 61.9 630.3 70.5 633.4 70.8 634.4 72.1 636.3 72.5 637.6 71.5 639.8 71.6 642.7 73.8 642.8 75.5 641.2 77.5 640.1 83.1 636.4 87.4 629.7 93.2 627.1 94.4 624.6 93.4 619.9 96.1 619.4 98.2 615.1 100.5 614.8 101.6 616.7 102.8 618.9 106.4 618.2 109.8 613 111.2 612.2 106.6 613.7 106.2 612.4 104.5 610.6 104.7 609.4 103.8 610.6 100.9 608.5 100.1 602.1 102.2 604.3 99.2 603.3 98.1 598.1 101.5 596.1 101.6 595.1 102.5 596.1 103.9 597.8 104.2 597.8 105.1 599.4 105.7 601.7 104.3 604.7 105.1 605 106.1 602.2 106.7 598.3 110.2 600.5 111.3 603.8 116.6 603.8 118.1 602.5 118.7 604.2 120.3 603.4 123.6 602.3 123.7 597.3 130.9 591.8 134.4 588.3 135.6 587.6 134.9 581.6 137.2 580.9 139.3 579.8 139.4 579.7 137.2 577.1 136.6 571.8 140.5 571.3 141.9 577.8 149.5 578.7 153.2 578.4 156.7 570.3 162.8 569.6 161.5 570.2 160.2 567 158.7 565.2 155.6 561.7 154.8 562 153.2 560.2 153.2 558.4 161.5 559.8 161.6 560.9 165.1 565.9 169 568.5 177.4 567 177.6 562.8 174.5 560.2 167.1 557 163.2 556.7 164.4 557.5 157.1 554.3 146.1 550.7 148.6 548.4 147.9 548.7 143.6 547.3 140.6 544.7 138.7 542.8 134.5 541 134.4 540.6 136.3 538.1 135.9 537.8 136.6 534 137 534.1 138.5 533 139.7 530.1 141 524.4 146 524.4 146.9 520.7 148.2 519.7 159.3 518.7 159.4 517.8 160.9 518.4 161.6 516.6 162.1 515.1 164.1 513.2 162.2 508.9 150.8 507.1 148 505.3 137.3 500.9 138.3 498.3 135.8 499.3 135.1 498.7 134.3 494.9 132.1 492.8 129.2 483 129.8 474.8 128.5 473.9 126.1 473 125.7 469.4 127 463 124.3 460.2 119.7 456 120.1 457.6 124.6 460.3 126.6 461.6 130.5 462 128 463.2 128.4 462.8 130.7 463.6 132 468 131.8 472.7 127.2 472.8 130.2 473.7 131.5 477.5 132.9 479.6 135.4 477 139.1 475.7 139.5 475.4 142.1 470.5 144.7 470.6 145.5 464.8 147.2 464.3 148.8 457.4 152 451.3 153.4 450 154.6 447 154.7 445.2 149.6 445.3 146.5 441.9 141 438.3 137.4 437 132.6 435 131.4 430.3 123.9 429.3 123.9 429.9 121 427.8 124.7 424.9 120.3 428.2 127.7 431.4 132.2 431.1 133.8 433.7 136 435 142.8 436.8 144 438.5 148.2 446.6 155.2 445.4 156.5 449.2 159.1 462.2 156 462.1 158.7 458.9 166.4 455.5 171.6 440.5 185.2 438.4 189.4 437.6 193 438.9 193.7 438.4 197 441 201.5 441.6 209.4 438.9 213.4 434.8 215.2 429.6 219.6 429.4 221 431.1 224.2 431.2 227.4 430.1 229 425.2 231.5 425.8 232.4 424.4 237.5 416.4 245.5 411.6 247.9 405.2 247.7 399.2 249.6 396.8 248.3 395.9 245.2 396.4 243.3 390.4 234.2 388.5 224.2 383.6 216.1 383.6 211.6 385 207.1 387.3 204.1 387.4 201.5 385.8 198.3 386.5 197.1 383.8 190.1 377.6 182.2 379.6 173.9 378.8 172.5 377 170.5 371.8 171.5 368.7 167.5 363.7 167.7 356.1 170.6 350.7 169.7 345 171.3 342 170.3 335.1 165.5 330.3 158.3 326.8 155.7 326.6 152.8 324.8 150.5 327.1 147.7 327.7 143.8 327.4 139.8 325.9 138 326.1 136.2 329.8 131 331.1 127.5 334.8 123.9 336.6 123.7 340.9 120.1 340.4 117.6 341.4 114.9 346.2 111.8 348.1 108.5 355.7 109.7 362.9 106.8 376.8 106.1 379 105.3 380.4 105.5 380.4 106.6 382.2 106.2 381.2 107.2 381.9 108.6 381.6 110.3 380.3 111.3 380.7 112.4 390.5 115.5 391.4 117.3 398.2 119.5 400.1 118 400.3 115.5 403.1 114.3 410.3 116.9 417.8 118.3 422 116.9 423.9 118.1 424.4 117.5 427.6 118.1 429.1 116.9 432 110.7 432.3 108.4 431.6 107.5 432.3 106.7 429.4 106.4 428.1 107.6 425 107.8 423.4 106.7 421.2 106.6 419.4 107.7 415.3 106.7 412.6 103.6 413.6 102 412.3 101.1 414.6 99.2 417.6 99.1 418.5 97.6 422.3 97.8 427 96 430.3 95.9 436.7 98.1 440.8 98 443.4 96.1 442.9 94.7 433.4 89.5 436.5 87.5 435.4 86.7 438.2 85.5 429.9 87.5 430 88.7 433.1 89.1 432.7 89.8 427.8 91.3 426.7 90.9 427.1 89.9 424.9 89.3 427.2 88.3 426.6 87.8 423.5 87.3 423.4 86.6 421.5 86.8 419.3 89.9 417.7 90.2 417.1 92.6 415.4 94.8 416.2 96.8 418 97.4 417.6 97.9 415.2 98 412.7 99.7 412.1 98.4 409.9 98.1 407.4 98.6 408.8 99.8 407.8 100.1 405.3 99.5 406.7 101.6 406 102.1 408.1 103.6 408.1 104.7 406.2 104.2 406.8 105.2 405.6 105.4 406.3 107.2 405 107.2 403.3 106.3 402.2 103.4 398.8 99.5 399.1 96.6 392 93 389.8 89.9 388.5 89.5 387.9 90.4 387.3 89.7 387.9 88.8 386.3 88.5 384.7 89.2 385.2 91.8 390.3 96.1 391.9 96.1 391.8 96.9 397 99.7 396.6 100.4 393.7 99.1 392.9 100.4 394.3 101.2 394.1 102.2 392.2 104 391.4 104.2 392.2 102.1 390.8 99.9 384.2 96.6 381 94.1 380.4 92.2 377.8 91.3 373.1 93.7 369.1 93.2 366.2 93.9 366.1 96.2 361.6 98 359.4 101.4 360.2 102.5 355.7 106.7 351.3 106.6 349.3 108.1 347 106.1 342.2 106.3 342.3 103.5 341 102.5 342.5 98.5 341.2 94 344 92.5 356.2 93.2 357.2 92 357.6 88 354.1 84.9 351 84.1 350.8 82.6 356.8 82.7 356.1 80.5 358 81.3 362.7 79.8 363.3 78.1 367.7 76.8 369.4 73.8 374.2 72.6 376.2 72.9 377.6 72 376.2 69 376.2 66.9 377.1 65.8 381.2 64.5 380.5 66.2 381.8 67.1 379.3 69.1 379.9 70.8 381.9 71.3 381.9 72 385 71.1 388.2 72.5 395.3 70.3 399.3 71.2 399.8 70.3 402.5 69.6 402.2 66.4 403.2 65.2 405.1 64.5 406.6 66 408.2 66 408.9 63.2 406.9 62.8 406.7 61.6 416 61.1 418.2 59.9 416.1 59 405.7 60.3 402.6 58.6 403.1 56.6 402.1 54.8 403.1 53.6 410.8 49.8 410.6 48.9 407.8 48 404.4 48.6 402.4 50 402.7 51.2 395.7 54.5 394.2 57.3 397.6 59.8 395.7 62.1 393.7 62.6 391.8 67.8 389.3 67.6 388.2 69.2 385.9 69.3 380.7 61.1 376.8 63.4 374.1 63.8 371.3 62.8 370 56.1 381.1 51 389.5 44.4 398.4 40.4 406.1 39.6 409.1 37.9 416.3 37.6 422.6 39.1 420 39.6 422.2 40.9 424.3 40.2 427.6 41.4 433 41.9 442.1 45.1 442.3 46.4 436.8 48 426.4 46.7 429.6 48.2 429.9 51.2 434 52.3 434.3 51.3 433 50.4 434.4 49.7 439.2 51 440.9 50.5 439.5 49 444.2 47.1 447.9 47.9 449.1 46.5 447.4 45.3 448.4 44.1 446.9 42.9 452.5 43.5 453.6 44.6 451.1 44.9 451.1 46 452.7 46.7 455.8 46.2 456.3 45 467.4 42.3 468.9 42.4 467 43.6 477.6 42.2 479.9 43.4 482.2 42.1 480.1 41 481.1 40.3 487 40.9 497 43.8 498.4 42.8 496.3 41.3 493.9 41.1 494.5 40.1 493.4 37.9 497.1 36.1 498.4 34.3 505.2 34.5 505.6 35.6 503.7 37.2 505.6 39.2 505.1 42 507.3 43.2 502.6 47.4 504.9 47.7 510.1 44.5 508.9 43.3 509.9 42 507.7 41.9 507.2 40.7 508.8 38.7 506.2 37.1 509.8 35.8 509.3 34.3 511.4 35.4 510.6 37.3 512.7 37.7 511.8 36.3 515.2 35.5 519.3 35.4 523 36.5 521.2 34.8 521 32.7 533.6 32.1 532 31.1 534.3 29.8 546.5 27.9 553.4 28.2 561.5 27.1 564 25.4 568.7 24.6 572.1 25.3 569.4 25.7 573.9 26.1ZM458.2 97.4 460.8 99.5 459.1 99.7 457.7 102.4 458.4 104.8 461.7 106.3 467.7 106.1 467.8 102.1 466.2 101.4 466.7 100.1 465.4 99.9 465.8 98.3 469.5 98.1 467.4 95.8 465.8 96.3 465.6 97.7 465 94.4 462.7 93.7 460.6 90.8 462.6 91 462.6 89.5 466.1 89.5 466.1 86.3 462.4 85.9 458.2 87.2 453.4 90.8 455.2 92.7 455 94 458.2 97.4ZM139.6 24.6 135.9 25.2 132.9 24.5 137.5 23.7 140.3 24 139.6 24.6ZM409.5 24.3 405 25.1 401.5 24.7 402.8 24.1 401.6 23.5 405.8 23.1 409.5 24.3ZM140.7 22.8 134.9 23.2 137 22.3 140.7 22.8ZM168.3 23.9 163.8 23.8 162.7 22.3 168.9 23.2 168.3 23.9ZM159.9 23.4 160.7 24.2 149.7 23.2 151.6 22.7 149.2 22.2 149 21.4 158.4 22.4 159.9 23.4ZM570.2 23.4 558.9 24.2 562.5 21.5 564.2 21.3 570.7 22.6 570.2 23.4ZM396.5 20.6 403.1 22.1 398.1 22.9 396.9 24.4 395.2 24.7 394.2 26.4 391.8 26.5 387.5 25.2 389.3 24.5 382.4 22.3 380.9 20.7 394 19.9 396.5 20.6ZM410.9 19.2 414.8 19.9 411.9 21 406.1 21.2 400.2 20.9 394.7 19.4 410.9 19.2ZM462.3 18.9 455.2 20 453 19.5 454.1 18.9 449.7 18.8 463.1 18.6 462.3 18.9ZM559.9 22.2 550 21.9 542.4 19.3 551.9 17.5 560.4 20.4 559.9 22.2ZM186 20.7 188.4 21.3 181.9 23.4 178.4 23.6 174.3 23.3 172.1 22.5 173.7 21.2 170.1 21.3 166.6 19.7 171.4 18.1 170.5 17.6 175.2 17.5 184.4 19.4 186 20.7ZM223 13.8 236.3 14.7 224.7 17 229 17 221.1 18.8 217.6 20.4 206.2 21.4 208.9 21.6 207.6 22 209.2 23 200.5 25.6 204.2 26.4 198.9 27.6 181 27.1 180.8 26.1 184.5 25.6 183.5 24.2 190.1 24.9 184.1 23.3 189.8 21.3 186.1 19.5 193.2 19.8 196.3 19.1 184.8 19 176.8 16.2 189 14.7 193.6 15.4 195.2 14.3 201.4 13.7 223 13.8ZM305.8 13 318.3 14.6 314.6 15.3 296.2 15.6 310.3 16.4 314.2 15.8 315.9 16.5 313.7 17.7 328.5 16.2 334.5 16.6 335.6 17.4 319.9 19.7 324.5 19.7 320.6 22.5 320.7 24.7 323.1 26 316.6 26.7 320.3 27.8 320.8 29.5 318.7 29.7 321.3 31.4 316.8 31.6 319.1 32.4 318.5 33.1 312.9 33.4 315.4 34.7 315.4 35.6 311.4 34.8 310.4 35.3 315.7 37.1 316.5 38.7 312.9 39.1 308.9 37.1 309.6 38.5 307.3 39.6 315.3 39.7 304.5 43.1 296.5 43.8 291.6 46.6 280.4 49.1 278.7 50.3 277.6 53 274.4 54.6 275.2 56.2 273.2 59.8 270.4 59.9 267.5 58.3 263.5 58.3 256.7 52.8 255.5 49.7 252.7 47.8 253.4 46.3 252.1 45.6 254 43.3 257.1 42.5 258.3 40.1 253.1 41.4 250.6 40.8 251.3 38.4 257.2 38.9 252 36.9 248.3 36.7 250.6 34.8 245.4 30.6 242.8 29.8 242.8 29 237.5 27.8 223 27.9 217.2 26 226.5 25.3 213.4 23.9 213.7 23.1 228.6 21.2 229.4 20.5 224 19.8 235.5 17.4 234.7 16.5 245.6 15.6 253.9 16.2 259.2 15.1 271 16.7 266.2 15.6 266.5 14.7 282.8 12.9 305.8 13Z';
  root.classList.add('ledger-section','compact-section');
  root.setAttribute('aria-labelledby','world-map-title');
  root.innerHTML = `
    <div class="section-lead">
      <h2 id="world-map-title">${local('세계 지도','World map')}</h2>
      <p>${local('행사 개최지와 특허 등록 지역을 선택해 원문을 확인하세요. 표시는 개인 방문 여부와 무관합니다.',
        'Select an event city or patent jurisdiction to view sources. Locations do not imply personal attendance.')}</p>
    </div>
    <div class="world-frame">
      <div class="world-atlas">
        <div class="world-choices" role="group" aria-label="${local('지도 분류','Map layer')}">
          <button type="button" data-world-layer="0">${local('행사 개최지','Event cities')} <span>${layers[0].length}</span></button>
          <button type="button" data-world-layer="1">${local('등록 특허','Patent grants')} <span>${grants.reduce((sum,p)=>sum+p.records.length,0)}</span></button>
        </div>
        <div class="world-chart" role="group" aria-label="${local('지역 선택','Select a location')}">
          <svg viewBox="0 0 720 360" aria-hidden="true" focusable="false">
            <defs>
              <pattern id="world-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M0 60V0h60" stroke="currentColor" fill="none" opacity=".22"/>
              </pattern>
            </defs>
            <rect width="720" height="360" fill="url(#world-grid)"/>
            <path class="world-land" d="${land}"/>
            <g class="world-anchors"></g>
          </svg>
        </div>
        <small>Natural Earth · 1:110m</small>
      </div>
      <div class="world-details">
        <h3 id="world-location" aria-live="polite" aria-atomic="true"></h3>
        <div class="world-sources" role="region" aria-labelledby="world-location"></div>
      </div>
    </div>`;
  const chart = root.querySelector('.world-chart');
  const pins = chart.querySelector('.world-anchors');
  const tabs = [...root.querySelectorAll('[data-world-layer]')];
  const sources = root.querySelector('.world-sources');
  const chosen = [0,0];
  let layer = 0;

  function sourceLink(url, label, className) {
    const link = document.createElement('a');
    link.className = className;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.href = url;
    link.textContent = label;
    return link;
  }
  function choose(index) {
    chosen[layer] = index;
    const place = layers[layer][index];
    for (const el of chart.querySelectorAll('[data-place]')) {
      const active = +el.dataset.place === index;
      if (el.matches('button')) el.setAttribute('aria-pressed',String(active));
      else el.classList.toggle('is-chosen',active);
    }
    root.querySelector('#world-location').textContent = place.name + ' · ' + count(place.records.length);
    sources.replaceChildren();
    for (const item of place.records) {
      const row = document.createElement('div');
      const meta = document.createElement('span');
      meta.textContent = [item.date?.replaceAll('-','.'),item.type].filter(Boolean).join(' · ');
      row.append(meta,sourceLink(item.href,item.title,'world-original'));
      if (item.subtitle) {
        const detail = document.createElement('p');
        detail.textContent = item.subtitle;
        row.append(detail);
      }
      if (item.venue) row.append(sourceLink(item.venue,local('개최지 자료','Venue source'),'world-venue'));
      sources.append(row);
    }
    sources.scrollTop = 0;
  }
  function show(next) {
    layer = next;
    tabs.forEach((button,i) => button.setAttribute('aria-pressed',String(i===layer)));
    chart.querySelectorAll('button').forEach(el=>el.remove());
    pins.replaceChildren();
    layers[layer].forEach(({name,point:[lng,lat],label:[x,y]},i)=>{
      const cx=(lng+180)*2,cy=(90-lat)*2;
      pins.insertAdjacentHTML('beforeend',`<g data-place="${i}">
        <path d="M${cx} ${cy}L${x} ${y}"/><circle cx="${cx}" cy="${cy}" r="5"/>
      </g>`);
      const button=document.createElement('button');
      button.type='button';
      button.dataset.place=String(i);
      button.style.left=(x/7.2)+'%';
      button.style.top=(y/3.6)+'%';
      const label=document.createElement('span');
      label.textContent=name;
      button.append(label);
      chart.append(button);
    });
    choose(chosen[layer]);
  }
  tabs.forEach((button,i)=>button.addEventListener('click',()=>show(i)));
  chart.addEventListener('click',event=>{
    const place=event.target.closest('[data-place]');
    if (place) choose(+place.dataset.place);
  });
  show(0);
  root.hidden = false;
})();

;(() => {
  'use strict';
  const open = document.getElementById('openSpeaker');
  const dialog = document.getElementById('speaker-kit');
  const photo = document.querySelector('#photo-gallery-3 a[data-lightbox]');
  if (!open || !dialog?.showModal || !photo || photo.origin !== location.origin) return;

  const ko = document.documentElement.lang.startsWith('ko');
  const local = (a, b) => ko ? a : b;
  const bios = {
    ko: '김민수는 Samsung Research AI Center 소속 AI Research Engineer입니다. 빅스비와 가우스에 적용할 AI 에이전트와 언어 모델 학습 기술을 연구합니다. 2026년 AI Summit Seoul과 Physical AI Night에서 AI가 학습 데이터를 생성하고 검증하는 과정을 발표했습니다.',
    en: 'Minsoo Kim is an AI Research Engineer at Samsung Research AI Center. He studies AI agents and language model training for Bixby and Gauss. At AI Summit Seoul and Physical AI Night in 2026, he presented how AI systems can generate and verify their own training data.'
  };
  const talks = [...document.querySelectorAll('#talks a[data-media-kind="event"], #talks a[data-media-kind="program"]')]
    .filter(link => link.protocol === 'https:')
    .map(link => {
      const row = link.closest('.ledger-row');
      const date = row.querySelector('time').dateTime;
      const venue = row.querySelector('strong + span').textContent.trim().replace(/ · (발표 완료|delivered)$/, '');
      return {date, venue, title:row.querySelector('strong').textContent.trim(), url:link.href};
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  // A small ZIP32 archive, stored without recompressing the WebP and PDF files.
  // Each central directory entry points to the corresponding local header.
  function archive(files) {
    const body = [], directory = [];
    let offset = 0, size = 0;
    const date = new Date();
    const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
    const encoder = new TextEncoder();
    for (const [filename, bytes] of files) {
      const name = encoder.encode(filename);
      let crc = 0xffffffff;
      for (const byte of bytes) {
        crc ^= byte;
        for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
      }
      const localHeader = new DataView(new ArrayBuffer(30));
      localHeader.setUint32(0, 0x04034b50, true);
      localHeader.setUint16(4, 20, true);
      localHeader.setUint16(6, 0x0800, true);
      localHeader.setUint16(12, day, true);
      localHeader.setUint32(14, ~crc, true);
      localHeader.setUint32(18, bytes.length, true);
      localHeader.setUint32(22, bytes.length, true);
      localHeader.setUint16(26, name.length, true);
      body.push(localHeader, name, bytes);
      const entry = new DataView(new ArrayBuffer(46));
      entry.setUint32(0, 0x02014b50, true);
      entry.setUint16(4, 20, true);
      new Uint8Array(entry.buffer, 6, 26).set(new Uint8Array(localHeader.buffer, 4));
      entry.setUint32(42, offset, true);
      directory.push(entry, name);
      offset += localHeader.byteLength + name.length + bytes.length;
      size += entry.byteLength + name.length;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, size, true);
    end.setUint32(16, offset, true);
    return new Blob([...body, ...directory, end], {type:'application/zip'});
  }

  async function resource(url, type) {
    const response = await fetch(url, {mode:'same-origin', redirect:'error'});
    if (!response.ok) throw new Error('Missing asset');
    const data = new Uint8Array(await response.arrayBuffer());
    const signature = String.fromCharCode(...data.subarray(0, 12));
    if (type === 'webp' ? !/^RIFF....WEBP$/s.test(signature) : !signature.startsWith('%PDF-')) {
      throw new Error('Unexpected file format');
    }
    return data;
  }

  const panel = selector => dialog.querySelector(selector);
  function build() {
    dialog.setAttribute('aria-labelledby', 'speaker-title');
    dialog.innerHTML =
      '<header><h2 id="speaker-title">' + local('발표자 소개 자료', 'Speaker kit') + '</h2>' +
        '<button type="button" class="sk-close" aria-label="' + local('닫기', 'Close') + '">×</button></header>' +
      '<div class="sk-content" tabindex="0"><div class="sk-profile">' +
        '<figure><img width="1600" height="1067" alt="">' +
          '<a class="sk-photo" download="Minsoo-Kim-Cloud-AI-Summit-2026.webp">' +
            local('원본 사진 저장', 'Save full-size photo') + '</a>' +
          '<figcaption>Cloud &amp; AI Summit 2026<br>1600 × 1067 · WebP</figcaption></figure>' +
        '<div class="sk-copy"><div role="group" aria-label="' + local('약력 언어', 'Bio language') + '">' +
          '<button lang="ko" type="button">한국어</button><button lang="en" type="button">English</button></div>' +
          '<p id="speaker-bio"></p><button type="button" class="sk-clipboard">' +
            local('약력 복사', 'Copy bio') + '</button> ' +
          '<button type="button" class="sk-link sk-clipboard">' + local('자료 링크 복사', 'Copy kit link') + '</button>' +
          '<input hidden readonly class="sk-address" aria-label="' + local('자료 링크', 'Kit link') + '"></div></div>' +
        '<h3>' + local('발표 이력', 'Speaking history') + '</h3><ol></ol></div>' +
      '<footer><div><span>' + local('한영 약력과 이력서, 사진, 발표 목록', 'Korean and English bios and CVs, photo and talks') +
        '</span><span class="sk-status" role="status"></span></div>' +
        '<button type="button" class="sk-zip">' + local('모두 받기', 'Download kit') + ' · ZIP</button></footer>';
    panel('img').src = photo.href;
    panel('img').alt = photo.querySelector('img').alt;
    panel('.sk-photo').href = photo.href;
    const status = panel('.sk-status');
    const bio = panel('#speaker-bio');
    const languages = [...dialog.querySelectorAll('[lang]')];
    function select(language) {
      panel('.sk-address').hidden = true;
      bio.lang = language;
      bio.textContent = bios[language];
      for (const button of languages) button.setAttribute('aria-pressed', String(button.lang === language));
      status.textContent = '';
    }
    for (const button of languages) button.onclick = () => select(button.lang);
    select(ko ? 'ko' : 'en');
    for (const talk of talks) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      const meta = document.createElement('span');
      meta.textContent = talk.date + ' · ' + talk.venue;
      link.href = talk.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.append(talk.title + ' ↗', meta);
      item.append(link);
      panel('ol').append(item);
    }
    panel('.sk-close').onclick = () => dialog.close();
    panel('.sk-clipboard').onclick = async () => {
      const text = bio.textContent;
      let copied = false;
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        if (text !== bio.textContent) return;
        const range = document.createRange();
        range.selectNodeContents(bio);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        try { copied = document.execCommand('copy'); } catch {}
        if (copied) selection.removeAllRanges();
      }
      if (text === bio.textContent) status.textContent = copied ? local('약력을 복사했습니다.', 'Bio copied.') :
        local('선택한 약력을 직접 복사해 주세요.', 'Copy the selected bio manually.');
    };
    const address = panel('.sk-address');
    panel('.sk-link').onclick = async () => {
      const lang = bio.lang;
      const link = 'https://33modeling.github.io/me/' + (lang === 'ko' ? '' : 'english') + '#speaker-kit';
      try {
        await navigator.clipboard.writeText(link);
        if (bio.lang === lang) status.textContent = local('링크를 복사했습니다.', 'Kit link copied.');
      } catch {
        if (!dialog.open || bio.lang !== lang) return;
        address.hidden = false;
        address.value = link;
        address.focus();
        address.select();
        status.textContent = local('선택한 링크를 직접 복사해 주세요.', 'Copy the selected link manually.');
      }
    };
    dialog.addEventListener('close', () => { address.hidden = true; });
    const zip = panel('.sk-zip');
    zip.onclick = async () => {
      zip.disabled = true;
      status.textContent = local('자료 준비 중입니다.', 'Preparing your kit…');
      try {
        const [image, korean, english] = await Promise.all([
          resource(photo.href, 'webp'), resource('./resume-ko.pdf', 'pdf'), resource('./resume-en.pdf', 'pdf')
        ]);
        const text = value => new TextEncoder().encode('\ufeff' + value + '\r\n');
        const history = talks.map(t => [t.date + ' · ' + t.venue, t.title, t.url].join('\r\n')).join('\r\n\r\n');
        const file = archive([
          ['Minsoo-Kim-bio-ko.txt', text(bios.ko)], ['Minsoo-Kim-bio-en.txt', text(bios.en)],
          ['Minsoo-Kim-talks.txt', text(history)], [panel('.sk-photo').download, image],
          ['Minsoo-Kim-CV-ko.pdf', korean], ['Minsoo-Kim-CV-en.pdf', english]
        ]);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(file);
        a.download = 'Minsoo-Kim-Speaker-Kit.zip';
        dialog.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        status.textContent = local('저장을 시작했습니다.', 'Download started.');
      } catch {
        status.textContent = local('자료를 준비하지 못했습니다. 다시 시도해 주세요.', 'Could not prepare the kit. Please try again.');
      } finally {
        zip.disabled = false;
      }
    };
  }
  open.setAttribute('aria-controls', dialog.id);
  open.setAttribute('aria-haspopup', 'dialog');
  open.hidden = false;
  open.addEventListener('click', () => {
    if (!panel('.sk-content')) build();
    panel('.sk-status').textContent = '';
    dialog.showModal();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
})();

;(() => {
  const shortcuts = document.querySelector('.portfolio-more');
  if (shortcuts) shortcuts.hidden = false;
  const pairs = [['digital-card', 'openCard'], ['speaker-kit', 'openSpeaker']];
  for (const [id, action] of pairs) {
    const dialog = document.getElementById(id);
    const trigger = document.getElementById(action);
    if (!dialog || !trigger || trigger.hidden) continue;
    const hash = '#' + id;
    let previousHash = '';
    trigger.addEventListener('click', () => {
      if (!dialog.open || location.hash === hash) return;
      previousHash = location.hash;
      history.replaceState(history.state, '', hash);
    });
    const sync = () => {
      if (location.hash === hash && !dialog.open) trigger.click();
      else if (location.hash !== hash && dialog.open) dialog.close();
    };
    dialog.addEventListener('close', () => {
      if (location.hash === hash) history.replaceState(history.state, '', location.pathname + location.search + previousHash);
      previousHash = '';
    });
    window.addEventListener('hashchange', sync);
    sync();
  }
})();
