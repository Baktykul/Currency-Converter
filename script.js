const API_URL = "https://open.er-api.com/v6/latest/";
const HISTORY_URL = "https://api.frankfurter.dev/v1/";

const POPULAR = ["USD", "EUR", "GBP", "JPY", "CNY", "RUB", "KZT", "TRY"];
const SHOWN = ["USD", "EUR", "GBP", "JPY", "CNY", "KZT"];

const $ = (id) => document.getElementById(id);

const el = {
  amount: $("amount"),
  from: $("from"),
  to: $("to"),
  swap: $("swap"),
  result: $("result"),
  rate: $("rate"),
  meta: $("meta"),
  error: $("error"),
  chips: $("chips"),
  grid: $("grid"),
  chart: $("chart"),
  copy: $("copy"),
  flagFrom: $("flagFrom"),
  flagTo: $("flagTo"),
  nameFrom: $("nameFrom"),
  nameTo: $("nameTo"),
  burger: $("burger"),
  nav: $("nav"),
};

const currencyNames = new Intl.DisplayNames(["ru"], { type: "currency" });

let rates = {};


function getFlag(code) {
  const country = code === "EUR" ? "EU" : code.slice(0, 2);
  const points = [...country].map((letter) => 127397 + letter.charCodeAt(0));
  return String.fromCodePoint(...points);
}

function getName(code) {
  try {
    return currencyNames.of(code);
  } catch {
    return code;
  }
}

function format(number, digits = 4) {
  return number.toLocaleString("ru-RU", { maximumFractionDigits: digits });
}

function showError(message) {
  el.error.textContent = message;
  el.error.hidden = !message;
}


async function loadRates(base) {
  showError("");

  try {
    const response = await fetch(API_URL + base);

    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const data = await response.json();

    if (data.result !== "success") {
      throw new Error("API error");
    }

    rates = data.rates;

    const updated = new Date(data.time_last_update_utc);
    el.meta.textContent = "Курсы обновлены: " + updated.toLocaleString("ru-RU");

    return true;
  } catch {
    showError("Не удалось получить курсы. Проверьте интернет и попробуйте снова.");
    el.rate.textContent = "";

    return false;
  }
}


function fillSelect(select, codes, value) {
  select.innerHTML = codes
    .map((code) => `<option value="${code}">${code}</option>`)
    .join("");

  select.value = value;
}

function renderChips() {
  el.chips.innerHTML = POPULAR
    .filter((code) => rates[code])
    .map((code) => {
      return `<button class="chip" type="button" data-c="${code}">${getFlag(code)} ${code}</button>`;
    })
    .join("");
}

function renderTiles(amount) {
  el.grid.innerHTML = SHOWN
    .filter((code) => code !== el.from.value && rates[code])
    .map((code) => {
      return `
        <div class="tile">
          <b>${format(amount * rates[code], 2)} ${code}</b>
          <span>${getFlag(code)} ${getName(code)}</span>
        </div>`;
    })
    .join("");
}

function convert() {
  const amount = parseFloat(el.amount.value);
  const rate = rates[el.to.value];

  el.flagFrom.textContent = getFlag(el.from.value);
  el.flagTo.textContent = getFlag(el.to.value);
  el.nameFrom.textContent = getName(el.from.value);
  el.nameTo.textContent = getName(el.to.value);

  [...el.chips.children].forEach((chip) => {
    chip.classList.toggle("on", chip.dataset.c === el.to.value);
  });

  if (!rate || isNaN(amount) || amount < 0) {
    el.result.textContent = "—";
    el.grid.innerHTML = "";
    return;
  }

  el.result.textContent = `${format(amount * rate)} ${el.to.value}`;
  el.rate.textContent = `1 ${el.from.value} = ${format(rate, 6)} ${el.to.value}`;

  renderTiles(amount);
}


function toDateString(date) {
  return date.toISOString().slice(0, 10);
}

function buildChart(points, from, to) {
  const values = points.map((point) => point[1]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  const width = 320;
  const height = 140;
  const pad = 14;

  const coords = points.map((point, index) => {
    const x = pad + (index * (width - 2 * pad)) / (points.length - 1);
    const y = height - pad - ((point[1] - min) / span) * (height - 2 * pad);
    return [x, y];
  });

  const line = coords.map((point) => point.join(",")).join(" ");
  const dots = coords
    .map((point) => `<circle cx="${point[0]}" cy="${point[1]}" r="3.5" fill="#fff"/>`)
    .join("");

  const firstDate = points[0][0].slice(5);
  const lastDate = points.at(-1)[0].slice(5);
  const current = values.at(-1);

  return `
    <svg viewBox="0 0 ${width} ${height + 18}" role="img" aria-label="График курса ${from}/${to}">
      <defs>
        <linearGradient id="g" x1="0" x2="1">
          <stop offset="0" stop-color="#ffd166"/>
          <stop offset="1" stop-color="#06d6a0"/>
        </linearGradient>
      </defs>
      <polyline
        points="${line}"
        fill="none"
        stroke="url(#g)"
        stroke-width="3"
        stroke-linejoin="round"
        stroke-linecap="round"/>
      ${dots}
      <text x="${pad}" y="${height + 14}" fill="#fff" font-size="10" opacity=".7">${firstDate}</text>
      <text x="${width - pad}" y="${height + 14}" fill="#fff" font-size="10" opacity=".7" text-anchor="end">${lastDate}</text>
    </svg>
    <p class="muted">
      Мин: ${format(min)} · Макс: ${format(max)} · Сейчас: ${format(current)} ${to}
    </p>`;
}

async function drawChart() {
  const from = el.from.value;
  const to = el.to.value;

  if (from === to) {
    el.chart.innerHTML = '<p class="muted">Выберите разные валюты.</p>';
    return;
  }

  const end = new Date();
  const start = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const url = `${HISTORY_URL}${toDateString(start)}..${toDateString(end)}?base=${from}&symbols=${to}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const data = await response.json();
    const points = Object.entries(data.rates).map(([date, value]) => [date, value[to]]);

    if (points.length < 2) {
      throw new Error("Not enough data");
    }

    el.chart.innerHTML = buildChart(points, from, to);
  } catch {
    el.chart.innerHTML = '<p class="muted">История для этой пары недоступна.</p>';
  }
}


async function onFromChange() {
  const loaded = await loadRates(el.from.value);

  if (loaded) {
    convert();
    drawChart();
  }
}

function onToChange() {
  convert();
  drawChart();
}

async function copyResult() {
  try {
    await navigator.clipboard.writeText(el.result.textContent);
    el.copy.textContent = "Скопировано ✓";
  } catch {
    el.copy.textContent = "Не удалось";
  }

  setTimeout(() => {
    el.copy.textContent = "Копировать";
  }, 1500);
}

function swapCurrencies() {
  [el.from.value, el.to.value] = [el.to.value, el.from.value];
  onFromChange();
}

function pickChip(event) {
  const chip = event.target.closest(".chip");

  if (!chip) {
    return;
  }

  el.to.value = chip.dataset.c;
  onToChange();
}


const tabs = [...document.querySelectorAll(".tab")];
const panes = [...document.querySelectorAll(".pane")];

function setMenu(open) {
  el.nav.classList.toggle("open", open);
  el.burger.setAttribute("aria-expanded", open);
}

function setActiveTab(id) {
  tabs.forEach((tab) => {
    tab.classList.toggle("on", tab.dataset.tab === id);
  });
}

function onNavClick(event) {
  const tab = event.target.closest(".tab");

  if (!tab) {
    return;
  }

  document.getElementById(tab.dataset.tab).scrollIntoView({
    behavior: "smooth",
    block: "start",
  });

  setActiveTab(tab.dataset.tab);
  setMenu(false);
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setActiveTab(entry.target.id);
      }
    });
  },
  { rootMargin: "-30% 0px -55% 0px" }
);


async function init() {
  const loaded = await loadRates("USD");

  if (!loaded) {
    return;
  }

  const codes = Object.keys(rates).sort();

  fillSelect(el.from, codes, "USD");
  fillSelect(el.to, codes, "EUR");
  renderChips();

  convert();
  drawChart();
}

el.amount.addEventListener("input", convert);
el.from.addEventListener("change", onFromChange);
el.to.addEventListener("change", onToChange);
el.chips.addEventListener("click", pickChip);
el.swap.addEventListener("click", swapCurrencies);
el.copy.addEventListener("click", copyResult);
el.burger.addEventListener("click", () => setMenu(!el.nav.classList.contains("open")));
el.nav.addEventListener("click", onNavClick);

panes.forEach((pane) => observer.observe(pane));

init();
