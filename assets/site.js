"use strict";

const pageSetting = (name) =>
  document.querySelector(`meta[name="elsa-${name}"]`).content.trim();

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const scene = document.getElementById("street-scene");
const overlays = document.getElementById("street-overlays");
const street = document.getElementById("street-figure");
const dba = document.getElementById("dba-demo");
const teaserWidth = 768;
const teaserHeight = 433;
const previewImage = pageSetting("preview-image");

if (previewImage) {
  const image = new Image(teaserWidth, teaserHeight);
  image.className = "street-image";
  image.alt = "Many pedestrians gather and cross at a busy New York City intersection.";
  image.addEventListener("load", () => scene.insertBefore(image, overlays));
  image.src = previewImage;

  const target = document.querySelector(".phone-art");
  const photoCrops = [
    ["target.jpg", (url) => dba.style.setProperty("--synonym-photo", url)],
    ["crosswalk.jpg", (url) => dba.style.setProperty("--conflict-photo", url)],
    ["phone.jpg", (url) => {
      target.style.backgroundImage = url;
      target.parentElement.classList.add("has-photo");
    }],
  ];
  for (const [filename, applyPhoto] of photoCrops) {
    const crop = new Image();
    crop.addEventListener("load", () => applyPhoto(`url("${crop.src}")`));
    crop.src = new URL(filename, image.src).href;
  }
}

// Final annotations for the teaser. The shortest callouts are reserved for
// representative regions so that the photo remains legible.
const regions = [
  [163, 91, 186, 130, "individual", "walking, crossing a crosswalk", "Crossing", "top"],
  [233, 113, 265, 207, "individual", "standing, crossing a crosswalk"],
  [228, 95, 273, 173, "group", "standing, crossing a crosswalk", "Group · at the crosswalk", "top"],
  [277, 99, 292, 155, "individual", "standing"],
  [271, 116, 298, 201, "individual", "standing, crossing a crosswalk"],
  [287, 88, 304, 125, "individual", "standing"],
  [292, 81, 306, 99, "individual", "standing"],
  [306, 70, 319, 88, "individual", "standing, crossing a crosswalk"],
  [305, 88, 322, 148, "individual", "standing"],
  [324, 73, 336, 89, "individual", "standing"],
  [319, 106, 342, 181, "individual", "walking, crossing a crosswalk"],
  [323, 87, 339, 106, "individual", "walking, crossing a crosswalk"],
  [324, 126, 358, 194, "individual", "walking, crossing a crosswalk"],
  [338, 79, 349, 98, "individual", "standing"],
  [329, 134, 359, 281, "individual", "walking, crossing a crosswalk", "Walking · crossing", "bottom"],
  [343, 98, 360, 127, "individual", "walking, crossing a crosswalk"],
  [350, 73, 364, 91, "individual", "standing"],
  [352, 109, 377, 186, "individual", "walking, crossing a crosswalk"],
  [381, 106, 404, 179, "individual", "standing"],
  [405, 84, 417, 103, "individual", "walking, crossing a crosswalk"],
  [405, 109, 428, 187, "individual", "standing"],
  [419, 81, 435, 118, "individual", "walking, crossing a crosswalk"],
  [429, 105, 444, 178, "individual", "standing"],
  [438, 100, 451, 167, "individual", "standing"],
  [453, 120, 492, 227, "individual", "walking, crossing a crosswalk", "Walking · crossing", "bottom"],
  [475, 102, 497, 173, "individual", "standing"],
  [549, 109, 572, 187, "individual", "standing"],
  [617, 80, 646, 140, "pair", "standing", "Pair · standing", "top"],
  [653, 91, 673, 129, "individual", "talking on the phone, walking"],
  [649, 80, 681, 125, "group", "walking", "Group · walking", "top"],
  [686, 78, 710, 135, "individual", "talking on the phone, walking"],
  [674, 92, 737, 158, "individual", "pushing a stroller, walking", "Pushing a stroller", "bottom"],
  [726, 85, 749, 146, "individual", "talking on the phone, walking"],
  [745, 89, 759, 141, "individual", "talking on the phone, walking"],
  [753, 93, 768, 152, "individual", "talking on the phone, walking", "On the phone", "top"],
];

const regionElements = regions.map(([x1, y1, x2, y2, kind, labels, caption, position], index) => {
  const box = document.createElement("div");
  box.className = "region";
  box.dataset.kind = kind;
  box.setAttribute("role", "img");
  box.setAttribute("aria-label", `Region ${index + 1}, ${kind}: ${labels}`);
  box.style.setProperty("--left", `${100 * x1 / teaserWidth}%`);
  box.style.setProperty("--top", `${100 * y1 / teaserHeight}%`);
  box.style.setProperty("--w", `${100 * (x2 - x1) / teaserWidth}%`);
  box.style.setProperty("--h", `${100 * (y2 - y1) / teaserHeight}%`);
  if (caption) {
    const tag = document.createElement("span");
    tag.textContent = caption;
    tag.setAttribute("aria-hidden", "true");
    box.dataset.position = position;
    box.toggleAttribute("data-right", x1 > 590);
    box.toggleAttribute("data-mobile", [14, 31].includes(index));
    box.append(tag);
  }
  overlays.append(box);
  return {box, left: x1};
});

const teaserAnimations = [];
let teaserInView = false;

function updateTeaserVisibility(visible) {
  teaserInView = visible;
  if (visible && !reducedMotion.matches && teaserAnimations.length === 0) {
    const ordered = [...regionElements].sort((a, b) => a.left - b.left);
    ordered.forEach(({box}, index) => {
      const start = 0.03 + index * 0.016;
      teaserAnimations.push(box.animate([
        {offset: 0, opacity: 0},
        {offset: start, opacity: 0},
        {offset: start + 0.045, opacity: 1},
        {offset: start + 0.1, opacity: 0.46},
        {offset: 0.88, opacity: 0.46},
        {offset: 0.96, opacity: 0},
        {offset: 1, opacity: 0},
      ], {duration: 6700, iterations: Infinity}));
    });
  }
  for (const animation of teaserAnimations) {
    if (reducedMotion.matches) {
      animation.cancel();
    } else if (visible) {
      animation.play();
    } else {
      animation.pause();
    }
  }
}

reducedMotion.addEventListener("change", () => updateTeaserVisibility(teaserInView));

const dbaOutcome = dba.querySelector(".dba-panel").querySelector(".panel-outcome");
let dbaTimer;

function playDba() {
  window.clearTimeout(dbaTimer);
  const finish = () => {
    dba.dataset.stage = "result";
  };
  if (reducedMotion.matches) {
    finish();
    return;
  }
  dba.dataset.stage = "input";
  dbaTimer = window.setTimeout(finish, 960);
}

const dbaExampleLabel = document.getElementById("dba-example");
const dbaExamples = [
  {
    kind: "synonym",
    caption: dbaExampleLabel.textContent,
    labels: ["A person standing", "An individual standing"],
  },
  {
    kind: "conflict",
    caption: "DBA rejects both descriptions because they disagree on whether the person is standing or walking.",
    labels: ["Someone standing", "Someone walking"],
  },
];
let dbaExampleIndex = 0;

for (const arrow of dba.querySelectorAll("[data-dba-step]")) {
  arrow.addEventListener("click", () => {
    const count = dbaExamples.length;
    dbaExampleIndex = (dbaExampleIndex + Number(arrow.dataset.dbaStep) + count) % count;
    const example = dbaExamples[dbaExampleIndex];
    dba.dataset.case = example.kind;
    dbaOutcome.textContent = example.kind === "conflict" ? "Both false positives" : "Both true positives";
    dbaExampleLabel.textContent = example.caption;
    for (const label of dba.querySelectorAll("[data-dba-label]")) {
      label.textContent = example.labels[Number(label.dataset.dbaLabel)];
    }
    playDba();
  });
}

const scoreDemo = document.getElementById("score-demo");
const promptRanking = document.getElementById("prompt-ranking");
const mean = (values) => values.reduce((total, value) => total + value, 0) / values.length;
const descriptions = [...promptRanking.querySelectorAll(".prompt-card")].map((card) => {
  const labelGroups = new Map();
  const tokens = [...card.querySelectorAll(".token-score")];
  const tokenScores = tokens.map((token) => {
    const score = Number(token.querySelector("strong").textContent);
    const label = token.dataset.label;
    if (label) {
      if (!labelGroups.has(label)) labelGroups.set(label, []);
      labelGroups.get(label).push(score);
    }
    return score;
  });
  const maxScore = Math.max(...tokenScores);
  tokens.forEach((token, index) => token.toggleAttribute("data-peak", tokenScores[index] === maxScore));
  return {card, maxScore, labelScores: [...labelGroups.values()].map(mean)};
});

let rankingAnimations = [];

function setRanking(mode) {
  if (scoreDemo.dataset.mode === mode) return;

  const canAnimate = !reducedMotion.matches && typeof promptRanking.animate === "function";
  const before = canAnimate
    ? new Map(descriptions.map(({card}) => [card, card.getBoundingClientRect().top]))
    : null;
  rankingAnimations.forEach((animation) => animation.cancel());
  rankingAnimations = [];

  const ranked = descriptions.map(({card, maxScore, labelScores}) => ({
    card,
    score: mode === "max" ? maxScore : Math.log(mean(labelScores.map((score) => Math.exp(score)))),
  })).sort((a, b) => b.score - a.score);

  ranked.forEach(({card, score}, index) => {
    card.querySelector("h3").textContent = `Rank ${index + 1}`;
    card.querySelector("output").textContent = score.toFixed(2);
  });
  promptRanking.replaceChildren(...ranked.map(({card}) => card));

  scoreDemo.dataset.mode = mode;
  for (const button of scoreDemo.querySelectorAll("button[data-mode]")) {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  }

  if (before) {
    for (const {card} of ranked) {
      const shift = before.get(card) - card.getBoundingClientRect().top;
      if (shift) {
        rankingAnimations.push(card.animate(
          [{transform: `translateY(${shift}px)`}, {transform: "translateY(0)"}],
          {duration: 300, easing: "ease-out"},
        ));
      }
    }
  }
}

for (const button of scoreDemo.querySelectorAll("button[data-mode]")) {
  button.addEventListener("click", () => setRanking(button.dataset.mode));
}

const stats = document.getElementById("dataset-stats");
if ("IntersectionObserver" in window) {
  const teaserObserver = new IntersectionObserver(([entry]) => updateTeaserVisibility(entry.isIntersecting), {threshold: 0.24});
  teaserObserver.observe(street);
}

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const animations = new Map([
    [stats, () => stats.classList.add("playing")],
    [dba, playDba],
  ]);
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      animations.get(entry.target)();
    }
  }, {threshold: 0.24});
  for (const figure of animations.keys()) observer.observe(figure);
}

for (const button of document.querySelectorAll("[data-copy]")) {
  const code = document.getElementById(button.dataset.copy);
  const label = button.textContent;
  let timer;
  button.addEventListener("click", async () => {
    window.clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = "Copied";
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = "Text selected";
    }
    timer = window.setTimeout(() => { button.textContent = label; }, 1800);
  });
}

for (const control of document.querySelectorAll("[data-interactive]")) control.hidden = false;
