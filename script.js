"use strict";

// Keep the section menu reachable after jumping down the long portfolio.
const sectionMenu = document.querySelector(".nav-mast");
if (sectionMenu) {
  sectionMenu.id ||= "section-menu";
  const returnLink = document.createElement("a");
  returnLink.href = "#" + sectionMenu.id;
  returnLink.className = "section-return";
  returnLink.textContent = document.documentElement.lang === "ko" ? "목차로 이동" : "Back to top";
  document.body.append(returnLink);
}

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
