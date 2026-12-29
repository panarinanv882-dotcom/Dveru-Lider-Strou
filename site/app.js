const catalog = window.CATALOG;
const PHONE = "+79775951119";
const MAX_URL = "https://max.ru/u/f9LHodD0cOK7bhJb2RtzfV-KRcrxQByGy4w02XY38k0RrmwpFbV-ZLyQTO0";
const DOOR_TOPS = new Set([3, 24, 198, 574, 300, 38]);

const themeToggle = document.querySelector("#theme-toggle");

function currentTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function applyTheme(theme) {
  const dark = theme === "dark";
  if (dark) document.documentElement.dataset.theme = "dark";
  else delete document.documentElement.dataset.theme;
  try {
    localStorage.setItem("lider-theme", dark ? "dark" : "light");
  } catch (error) {}
  if (themeToggle) {
    themeToggle.setAttribute("aria-label", dark ? "Включить светлую тему" : "Включить тёмную тему");
    themeToggle.title = dark ? "Светлая тема" : "Тёмная тема";
  }
}

if (themeToggle) {
  applyTheme(currentTheme());
  themeToggle.addEventListener("click", () => {
    applyTheme(currentTheme() === "dark" ? "light" : "dark");
  });
}

const menuToggle = document.querySelector("#menu-toggle");
if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    menuToggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  });
  const nav = document.querySelector("#site-nav");
  if (nav) {
    nav.addEventListener("click", (event) => {
      if (!event.target.closest("a")) return;
      document.body.classList.remove("nav-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Открыть меню");
    });
  }
}

if (!catalog) {
  // Страница без каталога, например политика по телефону.
} else {
  startCatalog();
}

function startCatalog() {
const cats = catalog.categories.slice().sort((a, b) => a.ord - b.ord);
const catOrd = new Map(cats.map((cat) => [cat.id, cat.ord]));
const products = catalog.products.slice().sort((a, b) => (catOrd.get(a.cat) || 0) - (catOrd.get(b.cat) || 0) || a.pos - b.pos || a.title.localeCompare(b.title, "ru"));
const children = new Map();
cats.forEach((cat) => {
  const key = cat.parent || 0;
  if (!children.has(key)) children.set(key, []);
  children.get(key).push(cat);
});
const tops = children.get(0) || [];
const catById = new Map(cats.map((cat) => [cat.id, cat]));

const state = {
  top: 3,
  sub: null,
  series: null,
  q: "",
  sale: false,
  color: "",
  price: "",
  sort: "catalog",
  shown: 24,
  mode: "cart",
  cart: loadCart(),
  draft: { name: "", phone: "", comment: "", address: "", time: "", channel: "call", consent: false },
};

const els = {
  catGrid: document.querySelector("#cat-grid"),
  catGridExtra: document.querySelector("#cat-grid-extra"),
  subcats: document.querySelector("#subcats"),
  series: document.querySelector("#series"),
  grid: document.querySelector("#grid"),
  more: document.querySelector("#more"),
  count: document.querySelector("#result-count"),
  search: document.querySelector("#search"),
  sale: document.querySelector("#sale-only"),
  color: document.querySelector("#color-filter"),
  price: document.querySelector("#price-filter"),
  sort: document.querySelector("#sort-filter"),
  cartCount: document.querySelector("#cart-count"),
  product: document.querySelector("#product-dialog"),
  productBody: document.querySelector("#product-body"),
  cart: document.querySelector("#cart-dialog"),
  drawerTitle: document.querySelector("#drawer-title"),
  drawerBody: document.querySelector("#drawer-body"),
  toast: document.querySelector("#toast"),
  heroPhoto: document.querySelector("#hero-photo"),
  heroCaption: document.querySelector("#hero-caption"),
  priceDate: document.querySelector("#price-date"),
};

function loadCart() {
  try {
    const raw = localStorage.getItem("lider-cart");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem("lider-cart", JSON.stringify(state.cart));
  renderCartCount();
}

function rub(value) {
  return new Intl.NumberFormat("ru-RU").format(value) + " ₽";
}

function plural(count, one, few, many) {
  const n = Math.abs(count) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return many;
  if (n1 === 1) return one;
  if (n1 >= 2 && n1 <= 4) return few;
  return many;
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char]));
}

const COLOR_TONES = [
  ["total black", "#1a1a1a"],
  ["black shell", "#1c1c1c"],
  ["black carbon", "#2b2b2b"],
  ["sblack", "#1f1f1f"],
  ["матчерн", "#222222"],
  ["муар черн", "#1a1a1a"],
  ["букле черн", "#1c1c1c"],
  ["черн", "#1a1a1a"],
  ["black", "#1c1c1c"],
  ["wenge", "#3b2a22"],
  ["венге", "#3b2a22"],
  ["шоколад", "#4a2f24"],
  ["cappuccino", "#8b6a4f"],
  ["latte", "#c4a882"],
  ["cream", "#ead9b8"],
  ["молочн", "#efe6d4"],
  ["ivory", "#f3ead6"],
  ["слонов", "#f3ead6"],
  ["жемчуг", "#ece6dc"],
  ["snow", "#f3f1ec"],
  ["super white", "#fafafa"],
  ["bianco", "#f4f1ea"],
  ["ash white", "#eceae4"],
  ["white", "#f6f3ee"],
  ["бел", "#f6f3ee"],
  ["grey", "#9a9690"],
  ["gray", "#9a9690"],
  ["сер", "#8e8a84"],
  ["graphite", "#4a4c4e"],
  ["графит", "#4a4c4e"],
  ["антрацит", "#3a3d40"],
  ["stormy", "#6d7276"],
  ["slate", "#6a6e72"],
  ["nordic oak", "#c4b49a"],
  ["golden oak", "#c4a05a"],
  ["dark oak", "#5c4030"],
  ["brown oak", "#6b4a32"],
  ["real oak", "#b08958"],
  ["natur oak", "#b8956a"],
  ["milk oak", "#d8c4a4"],
  ["organic oak", "#a67c52"],
  ["original oak", "#b08958"],
  ["thermo oak", "#8a623c"],
  ["oak", "#b08958"],
  ["дуб", "#b08958"],
  ["орех", "#6b4428"],
  ["almon", "#8d6a45"],
  ["pecan", "#8a5a32"],
  ["вишня", "#7a3b2e"],
  ["медов", "#c4923a"],
  ["виски", "#8a5a28"],
  ["макоре", "#8a4a32"],
  ["антик медн", "#8a5a38"],
  ["антик серебр", "#9aa0a4"],
  ["антик", "#7a5a40"],
  ["медн", "#b87333"],
  ["мед", "#b87333"],
  ["бронз", "#8c6239"],
  ["золот", "#c6a15b"],
  ["gold", "#c6a15b"],
  ["хром", "#c5c8cc"],
  ["chrome", "#c5c8cc"],
  ["никел", "#b7b3aa"],
  ["nickel", "#b7b3aa"],
  ["алюмин", "#c8ccd0"],
  ["inox", "#c0c4c8"],
  ["серебр", "#c0c4c8"],
  ["цинк", "#9aa0a4"],
  ["бетон", "#9b9892"],
  ["beton", "#9b9892"],
  ["look art", "#cfc6b8"],
  ["riviera", "#d5dde0"],
  ["clay", "#b7a394"],
  ["casablanca", "#e8e0d2"],
  ["букле графит", "#4a4c4e"],
  ["шагрень бел", "#f0eeea"],
  ["старк", "#3a3d40"],
  ["бежев", "#d8c4a4"],
  ["желт", "#d4b44a"],
  ["коричнев", "#6b4428"],
  ["грунт", "#cfc6b8"],
  ["без отделки", "#d9d0c3"],
  ["лунный", "#d8d4cc"],
  ["ясень", "#c2b49a"],
  ["лак", "#c4a574"],
];

function fallbackTone(text) {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return `hsl(${20 + (hash % 36)} 26% 58%)`;
}

function toneFor(part) {
  const key = String(part || "").toLowerCase().replace(/\s+/g, " ").trim();
  if (!key) return "#d9d0c3";
  const hit = COLOR_TONES.find(([name]) => key.includes(name));
  return hit ? hit[1] : fallbackTone(key);
}

function colorParts(color) {
  return String(color || "").split("/").map((part) => part.trim()).filter(Boolean).slice(0, 3);
}

function swatchHtml(color) {
  const parts = colorParts(color);
  if (!parts.length) return "";
  const dots = parts.map((part) => `<span class="swatch" style="background:${toneFor(part)}" title="${esc(part)}"></span>`).join("");
  return `<p class="swatch-line"><span class="swatches" aria-hidden="true">${dots}</span><span>${esc(color)}</span></p>`;
}

function cardMeta(product) {
  if (product.color) return swatchHtml(product.color);
  const path = categoryPath(product);
  const label = path[path.length - 1] || path[0] || "";
  return label ? `<p class="muted">${esc(label)}</p>` : "";
}

const FINISH = {
  "Эко Шпон": "экошпон",
  "ПЭТ": "ПЭТ",
  "Винил": "винил",
  "Эмаль": "эмаль",
  "Эмалит": "эмалит",
  "Шпон": "натуральный шпон",
  "Массив": "массив",
  "Финиш Флекс": "Finish Flex",
  "Хард Флекс": "Hard Flex",
  "CPL": "CPL",
  "ПВХ (гармошки)": "ПВХ",
  "Под покраску": "под покраску",
};

function categoryPath(product) {
  const path = [];
  let node = catById.get(product.cat);
  let guard = 0;
  while (node && guard < 6) {
    path.unshift(node.title);
    node = node.parent ? catById.get(node.parent) : null;
    guard += 1;
  }
  return path;
}

function topIdOf(product) {
  let node = catById.get(product.cat);
  let guard = 0;
  while (node && node.parent && guard < 6) {
    node = catById.get(node.parent);
    guard += 1;
  }
  return node ? node.id : 0;
}

function sentence(parts) {
  const text = parts.filter(Boolean).join(", ");
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1) + ".";
}

function describe(product) {
  const path = categoryPath(product);
  const top = path[0] || "";
  const mid = path[1] || "";
  const series = path.length > 2 ? path[path.length - 1] : "";
  const finish = FINISH[mid] || "";
  const named = series && series !== mid ? series : "";
  const color = product.color ? `цвет ${product.color}` : "";
  const glass = product.glass ? `со стеклом ${product.glass}` : "";

  if (top === "Межкомнатные двери") {
    return sentence([`межкомнатная дверь${named ? " " + named : ""}`, finish ? `покрытие ${finish}` : "", color, glass]);
  }
  if (top === "Входные двери") {
    const line = named || mid;
    const place = line === "Bravo Thermo" ? "для дома с улицы" : "";
    return sentence([`входная дверь${line ? " " + line : ""}`, place, product.color ? `отделка ${product.color}` : ""]);
  }
  if (top === "Складные двери") {
    const kind = mid === "ПВХ (гармошки)" ? "дверь-гармошка" : "складная дверь";
    return sentence([`${kind}${named ? " " + named : ""}`, finish ? `покрытие ${finish}` : "", "ставится там, где створке некуда открыться"]);
  }
  if (top === "Скрытые двери") {
    return sentence(["скрытая дверь", "полотно в одной плоскости со стеной", color, glass]);
  }
  if (top === "Специальные двери") {
    if (path.includes("Противопожарные")) return "Противопожарная дверь. Предел огнестойкости смотрим по паспорту модели.";
    return sentence(["строительная дверь", color, glass]);
  }
  if (top === "Арки и порталы") return sentence(["портал или арка вместо дверного полотна", finish ? `покрытие ${finish}` : ""]);
  if (top === "Деко рейка") return sentence(["декоративная рейка", finish || mid]);
  if (top === "Плинтус") return sentence(["плинтус к двери", finish ? `покрытие ${finish}` : ""]);
  if (top === "Фурнитура и прочее") return sentence([series || mid || "фурнитура", "к двери подбираем на замере"]);
  if (top === "Монтаж и реставрация") return sentence([series || mid || "материал", "для установки двери"]);
  return product.title;
}

function descendants(id) {
  const ids = new Set([id]);
  const walk = (current) => {
    (children.get(current) || []).forEach((cat) => {
      ids.add(cat.id);
      walk(cat.id);
    });
  };
  walk(id);
  return ids;
}

function inScope(product) {
  if (state.series) return product.cat === state.series || descendants(state.series).has(product.cat);
  if (state.sub) return product.cat === state.sub || descendants(state.sub).has(product.cat);
  if (state.top) return descendants(state.top).has(product.cat);
  return true;
}

function inPrice(product) {
  if (!state.price) return true;
  const [minRaw, maxRaw] = state.price.split("-");
  const min = minRaw ? Number(minRaw) : 0;
  if (product.price < min) return false;
  if (maxRaw) return product.price <= Number(maxRaw);
  return true;
}

function matchesQuery(product, query) {
  if (!query) return true;
  const hay = `${product.title} ${product.sku} ${product.color} ${product.glass} ${describe(product)} ${categoryPath(product).join(" ")}`.toLowerCase();
  return hay.includes(query);
}

function baseList() {
  const query = state.q.trim().toLowerCase();
  return products.filter((product) => {
    if (query) {
      if (!matchesQuery(product, query)) return false;
    } else if (!inScope(product)) {
      return false;
    }
    if (state.sale && !(product.off > 0)) return false;
    if (!inPrice(product)) return false;
    return true;
  });
}

function filtered() {
  const list = baseList().filter((product) => !state.color || product.color === state.color);
  if (state.sort === "price-asc") return list.slice().sort((a, b) => a.price - b.price || a.title.localeCompare(b.title, "ru"));
  if (state.sort === "price-desc") return list.slice().sort((a, b) => b.price - a.price || a.title.localeCompare(b.title, "ru"));
  return list;
}

function priceHtml(price, old, from) {
  const prefix = from ? "от " : "";
  const oldHtml = old ? `<s>${rub(old)}</s>` : "";
  return `<span class="price">${prefix}${rub(price)}${oldHtml}</span>`;
}

function categoryPriceLabel(list) {
  if (!list.length) return "";
  const currentMin = list.reduce((acc, product) => Math.min(acc, product.price), Infinity);
  const regularMin = list.reduce((acc, product) => Math.min(acc, product.old || product.price), Infinity);
  if (currentMin < regularMin) return `от ${rub(regularMin)} · со скидкой от ${rub(currentMin)}`;
  return `от ${rub(currentMin)}`;
}

function catCard(cat) {
  const ids = descendants(cat.id);
  const list = products.filter((product) => ids.has(product.cat));
  const unit = DOOR_TOPS.has(cat.id) ? plural(list.length, "модель", "модели", "моделей") : plural(list.length, "позиция", "позиции", "позиций");
  return `<button class="cat-card${state.top === cat.id ? " active" : ""}" type="button" data-top="${cat.id}">
    <strong>${esc(cat.title)}</strong>
    <span>${list.length} ${unit}<br>${categoryPriceLabel(list)}</span>
  </button>`;
}

function renderCats() {
  if (!els.catGrid) return;
  els.catGrid.innerHTML = tops.filter((cat) => DOOR_TOPS.has(cat.id)).map(catCard).join("");
  if (els.catGridExtra) {
    els.catGridExtra.innerHTML = tops.filter((cat) => !DOOR_TOPS.has(cat.id)).map(catCard).join("");
  }
}

function renderSubcats() {
  if (!els.subcats) return;
  const subs = state.top ? (children.get(state.top) || []) : [];
  if (!subs.length) {
    els.subcats.innerHTML = "";
  } else {
    const chips = [`<button class="chip${state.sub ? "" : " active"}" type="button" data-sub="">Весь раздел</button>`]
      .concat(subs.map((cat) => `<button class="chip${state.sub === cat.id ? " active" : ""}" type="button" data-sub="${cat.id}">${esc(cat.title)}</button>`));
    els.subcats.innerHTML = chips.join("");
  }
  if (!els.series) return;
  const series = state.sub ? (children.get(state.sub) || []) : [];
  if (!series.length) {
    els.series.innerHTML = "";
    return;
  }
  const chips = [`<button class="chip${state.series ? "" : " active"}" type="button" data-series="">Все серии</button>`]
    .concat(series.map((cat) => `<button class="chip${state.series === cat.id ? " active" : ""}" type="button" data-series="${cat.id}">${esc(cat.title)}</button>`));
  els.series.innerHTML = chips.join("");
}

function renderColorFilter() {
  if (!els.color) return;
  const colors = [...new Set(baseList().map((product) => product.color).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ru"));
  const current = colors.includes(state.color) ? state.color : "";
  state.color = current;
  els.color.innerHTML = `<option value="">Любой цвет</option>` + colors.map((color) => `<option value="${esc(color)}">${esc(color)}</option>`).join("");
  els.color.value = current;
}

function renderGrid() {
  if (!els.grid) return;
  const list = filtered();
  const slice = list.slice(0, state.shown);
  const query = state.q.trim();
  if (els.count) {
    const unit = query || !DOOR_TOPS.has(state.top)
      ? plural(list.length, "позиция", "позиции", "позиций")
      : plural(list.length, "модель", "модели", "моделей");
    els.count.textContent = list.length
      ? `${list.length} ${unit}${query ? " по всему каталогу" : ""}`
      : "Ничего не нашлось";
  }
  if (els.more) els.more.hidden = slice.length >= list.length;
  if (!slice.length) {
    els.grid.innerHTML = `<p class="empty">Нет моделей под выбранные условия. Снимите фильтр, измените поиск или выберите другой раздел.</p>`;
    return;
  }
  els.grid.innerHTML = slice.map((product) => `
    <article class="card">
      <button class="card-photo" type="button" data-open="${product.id}" aria-label="Открыть ${esc(product.title)}">
        ${product.off ? `<span class="badge">−${product.off}%</span>` : ""}
        ${product.img ? `<img src="${esc(product.img)}" alt="${esc(product.title)}" loading="lazy">` : ""}
      </button>
      <div class="card-body">
        <h3>${esc(product.title)}</h3>
        ${cardMeta(product)}
        ${priceHtml(product.price, product.old, product.from)}
        <div class="card-actions">
          <button class="btn btn-ghost" type="button" data-open="${product.id}">Подробнее</button>
          <button class="btn btn-primary" type="button" data-add="${product.id}">В корзину</button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderCartCount() {
  if (!els.cartCount) return;
  const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
  els.cartCount.textContent = String(count);
}

function hitCard(item) {
  const product = products.find((entry) => entry.sku === item.sku);
  if (!product) return "";
  return `
    <article class="hit-card">
      <button class="hit-photo" type="button" data-open="${product.id}">
        <span class="hit-rank">${esc(item.badge || "")}</span>
        ${product.img ? `<img src="${esc(product.img)}" alt="${esc(product.title)}" loading="lazy">` : ""}
      </button>
      <div class="hit-body">
        <h3>${esc(product.title)}</h3>
        ${item.note ? `<p class="muted">${esc(item.note)}</p>` : cardMeta(product)}
        ${priceHtml(product.price, product.old, product.from)}
        <button class="btn btn-primary" type="button" data-add="${product.id}">В корзину</button>
      </div>
    </article>
  `;
}

function renderHits() {
  const list = document.querySelector("#hit-list");
  if (!list) return;
  const sections = Array.isArray(window.HITS) ? window.HITS : [];
  list.innerHTML = sections.map((section) => {
    const rows = (section.rows || []).map((row) => `
      <div class="hit-row">
        <div class="hit-meta">
          <span>${esc(row.place || "")}</span>
          <strong>${esc(row.series)}</strong>
          <p>${esc(row.text || "")}</p>
        </div>
        <div class="hit-models">${(row.items || []).map(hitCard).join("")}</div>
      </div>
    `).join("");
    const colors = (section.colors || []).map((color) => `
      <p class="color-line"><strong>${esc(color.finish)}.</strong> ${esc(color.text)}</p>
    `).join("");
    return `
      <section class="hit-section">
        <h3>${esc(section.heading)}</h3>
        ${section.text ? `<p class="muted">${esc(section.text)}</p>` : ""}
        ${rows}
        ${colors ? `<div class="color-box">${colors}</div>` : ""}
      </section>
    `;
  }).join("");
}

function renderAll() {
  renderHits();
  if (els.catGrid) {
    renderCats();
    renderSubcats();
    renderColorFilter();
    renderGrid();
  }
  renderCartCount();
}

function fillFeedbackModels() {
  const select = document.querySelector("#feedback-model");
  if (!select) return;
  const seen = new Set();
  const options = [];
  (Array.isArray(window.HITS) ? window.HITS : []).forEach((section) => {
    (section.rows || []).forEach((row) => {
      (row.items || []).forEach((item) => {
        if (seen.has(item.sku)) return;
        const product = products.find((entry) => entry.sku === item.sku);
        if (!product) return;
        seen.add(item.sku);
        options.push(`<option value="${esc(product.sku)}">${esc(product.title)}</option>`);
      });
    });
  });
  select.insertAdjacentHTML("beforeend", options.join(""));
}

function digits(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function validPhone(phone) {
  const value = digits(phone);
  return (value.length === 11 && (value[0] === "7" || value[0] === "8")) || value.length === 10;
}

function consentHtml() {
  return `<label class="consent"><input type="checkbox" name="consent" required ${state.draft.consent ? "checked" : ""}><span>Согласен на обработку имени и телефона, чтобы ответить на заявку. <a href="privacy.html">Подробнее</a></span></label>`;
}

function channelHtml() {
  return `<div class="choices">
    <label><input type="radio" name="channel" value="call" ${state.draft.channel === "call" ? "checked" : ""}> Звонок</label>
    <label><input type="radio" name="channel" value="telegram" ${state.draft.channel === "telegram" ? "checked" : ""}> Telegram</label>
    <label><input type="radio" name="channel" value="max" ${state.draft.channel === "max" ? "checked" : ""}> MAX</label>
  </div>`;
}

function readDraft(form) {
  if (!form) return;
  state.draft.name = form.name ? form.name.value : "";
  state.draft.phone = form.phone ? form.phone.value : "";
  state.draft.comment = form.comment ? form.comment.value : "";
  state.draft.address = form.address ? form.address.value : "";
  state.draft.time = form.time ? form.time.value : "";
  state.draft.channel = form.channel ? form.channel.value : "call";
  state.draft.consent = form.consent ? form.consent.checked : false;
}

function feedbackText(form) {
  const kind = form.kind.value === "feedback" ? "Обратная связь" : "Заказ";
  const modelSku = form.model.value;
  const product = products.find((item) => item.sku === modelSku);
  const lines = [
    `${kind} со страницы «Берут чаще всего»`,
    `Имя: ${form.name.value.trim()}`,
    `Телефон: ${form.phone.value.trim()}`,
    "Город: Воронеж",
    `Связь: ${channelLabel(form.channel.value)}`,
  ];
  if (product) lines.push(`Модель: ${product.title}, арт. ${product.sku}`);
  if (state.cart.length) {
    lines.push("Товары в корзине:");
    state.cart.forEach((item) => {
      const size = item.opt ? `, ${item.opt}` : "";
      lines.push(`- ${item.title}${size}, арт. ${item.sku}, ${item.qty} шт. × ${rub(item.price)}`);
    });
  }
  const comment = form.comment.value.trim();
  if (comment) lines.push(`Сообщение: ${comment}`);
  return lines.join("\n");
}

function channelLabel(channel) {
  if (channel === "telegram") return "Telegram";
  if (channel === "max") return "MAX";
  return "звонок";
}

function sendByChannel(channel, text) {
  if (channel === "call") {
    copyText(text, "Заявку не удалось отправить автоматически. Текст скопирован, сейчас откроется звонок.");
    window.location.href = `tel:${PHONE}`;
    return;
  }
  if (channel === "telegram") {
    copyText(text, "Заявку не удалось отправить автоматически. Текст скопирован, вставьте его в Telegram.");
    window.open(`https://t.me/${PHONE}`, "_blank", "noopener");
    return;
  }
  copyText(text, "Заявку не удалось отправить автоматически. Текст скопирован, вставьте его в MAX.");
  window.open(MAX_URL, "_blank", "noopener");
}

async function deliverLead(text, channel) {
  try {
    const response = await fetch("lead.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.ok) {
      toast("Заявка ушла, мы перезвоним.");
      return true;
    }
  } catch (error) {}
  sendByChannel(channel, text);
  return false;
}

async function onFeedbackSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!validPhone(form.phone.value)) {
    toast("Проверьте номер телефона");
    return;
  }
  const sent = await deliverLead(feedbackText(form), form.channel.value);
  if (sent) form.reset();
}

function optionPrice(product, option) {
  if (!option) return { price: product.price, old: product.old, from: product.from };
  return { price: option.p, old: option.old, from: false };
}

function openProduct(id) {
  const product = products.find((item) => item.id === id);
  if (!product || !els.product) return;
  const options = product.opts || [];
  const sizes = options.map((option, index) => `
    <button type="button" data-size="${index}" class="${index === 0 ? "active" : ""}">${esc(option.t)}<br>${rub(option.p)}</button>
  `).join("");
  els.productBody.innerHTML = `
    <div class="sheet-photo">${product.img ? `<img src="${esc(product.img)}" alt="${esc(product.title)}">` : ""}</div>
    <div>
      <p class="eyebrow">${esc(product.sku || "BRAVO")}</p>
      <h2>${esc(product.title)}</h2>
      ${product.color ? swatchHtml(product.color) : ""}
      <p class="about">${esc(describe(product))}</p>
      <p id="product-price" style="margin-top:14px">${priceHtml(options[0] ? options[0].p : product.price, options[0] ? options[0].old : product.old, !options.length && product.from)}</p>
      ${options.length ? `<div class="sizes" id="sizes">${sizes}</div>` : ""}
      <p class="note">Цена изделия. Короб, наличники, доставка и установка считаются после замера проёма.</p>
      <div class="hero-actions">
        <button class="btn btn-primary" type="button" id="add-current">В корзину</button>
        <button class="btn btn-ghost" type="button" id="measure-from-product">Нужен замер</button>
      </div>
    </div>
  `;
  let selected = 0;
  const priceBox = els.productBody.querySelector("#product-price");
  els.productBody.querySelectorAll("[data-size]").forEach((button) => {
    button.addEventListener("click", () => {
      selected = Number(button.dataset.size);
      els.productBody.querySelectorAll("[data-size]").forEach((item) => item.classList.toggle("active", item === button));
      const option = options[selected];
      priceBox.innerHTML = priceHtml(option.p, option.old, false);
    });
  });
  els.productBody.querySelector("#add-current").addEventListener("click", () => {
    addItem(product, options[selected] || null, 1);
    els.product.close();
    openDrawer("cart");
  });
  els.productBody.querySelector("#measure-from-product").addEventListener("click", () => {
    els.product.close();
    openDrawer("measure", product.title);
  });
  if (!els.product.open) els.product.showModal();
}

function addItem(product, option, qty) {
  const picked = optionPrice(product, option);
  const opt = option ? option.t : "";
  const key = `${product.id}|${opt}`;
  const existing = state.cart.find((item) => item.key === key);
  if (existing) existing.qty += qty;
  else {
    state.cart.push({
      key,
      id: product.id,
      title: product.title,
      sku: product.sku,
      opt,
      price: picked.price,
      img: product.img,
      qty,
    });
  }
  saveCart();
  toast("Добавили в корзину");
}

function orderText(form) {
  const lines = [
    "Заявка с сайта ЛИДЕР",
    `Имя: ${form.name.value.trim()}`,
    `Телефон: ${form.phone.value.trim()}`,
    "Город: Воронеж",
    `Связь: ${channelLabel(form.channel.value)}`,
  ];
  if (state.mode === "measure") {
    lines.push("Нужен замер и расчёт установки.");
    if (form.address && form.address.value.trim()) lines.push(`Адрес: ${form.address.value.trim()}`);
    if (form.time && form.time.value.trim()) lines.push(`Удобное время: ${form.time.value.trim()}`);
  }
  if (state.cart.length && state.mode === "cart") {
    lines.push("Товары:");
    state.cart.forEach((item) => {
      const size = item.opt ? `, ${item.opt}` : "";
      lines.push(`- ${item.title}${size}, арт. ${item.sku}, ${item.qty} шт. × ${rub(item.price)}`);
    });
    const total = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    lines.push(`Сумма изделий: ${rub(total)}`);
  }
  const comment = form.comment.value.trim();
  if (comment) lines.push(`Комментарий: ${comment}`);
  return lines.join("\n");
}

function openDrawer(mode, preset) {
  if (!els.cart) return;
  const currentForm = els.drawerBody.querySelector("#order-form");
  if (currentForm) readDraft(currentForm);
  if (preset) state.draft.comment = preset;
  state.mode = mode;
  const titles = { cart: "Корзина", measure: "Заявка на замер" };
  els.drawerTitle.textContent = titles[mode] || "Заявка";
  const items = state.mode === "cart" ? state.cart.map((item) => `
      <div class="line">
        ${item.img ? `<img src="${esc(item.img)}" alt="">` : ""}
        <div>
          <p>${esc(item.title)}</p>
          <p class="muted">${esc(item.opt || item.sku)}</p>
          <div class="qty">
            <button type="button" data-minus="${esc(item.key)}" aria-label="Уменьшить количество">−</button>
            <span>${item.qty}</span>
            <button type="button" data-plus="${esc(item.key)}" aria-label="Увеличить количество">+</button>
            <button class="remove" type="button" data-remove="${esc(item.key)}">Убрать</button>
          </div>
        </div>
        <strong>${rub(item.price * item.qty)}</strong>
      </div>
    `).join("") : `<p class="note">Оставьте телефон, адрес и удобное время. Согласуем выезд по Воронежу или области.</p>`;
  const empty = state.mode === "cart" && !state.cart.length
    ? `<p class="empty">Корзина пустая. Добавьте двери из каталога или оставьте заявку на замер.</p>`
    : `<div class="cart-list">${items}</div>`;
  const total = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const measureFields = state.mode === "measure" ? `
        <label class="field">Адрес<input name="address" required autocomplete="street-address" value="${esc(state.draft.address)}"></label>
        <label class="field">Удобное время<input name="time" autocomplete="off" placeholder="Например, завтра после 18:00" value="${esc(state.draft.time)}"></label>
  ` : "";
  els.drawerBody.innerHTML = `
      ${empty}
      ${state.mode === "cart" && state.cart.length ? `<p><strong>Изделия: ${rub(total)}</strong></p><p class="note">Это сумма изделий. Короб, доставка и установка считаются после замера.</p>` : ""}
      <form class="form" id="order-form">
        <label class="field">Имя<input name="name" required autocomplete="name" value="${esc(state.draft.name)}"></label>
        <label class="field">Телефон<input name="phone" required autocomplete="tel" inputmode="tel" placeholder="8 977 000-00-00" value="${esc(state.draft.phone)}"></label>
        ${measureFields}
        <label class="field">Комментарий<textarea name="comment" rows="3">${esc(state.draft.comment)}</textarea></label>
        ${channelHtml()}
        ${consentHtml()}
        <button class="btn btn-primary" type="submit">Отправить заявку</button>
      </form>
    `;
  els.drawerBody.querySelectorAll("[data-minus]").forEach((button) => {
    button.addEventListener("click", () => changeQty(button.dataset.minus, -1));
  });
  els.drawerBody.querySelectorAll("[data-plus]").forEach((button) => {
    button.addEventListener("click", () => changeQty(button.dataset.plus, 1));
  });
  els.drawerBody.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      readDraft(els.drawerBody.querySelector("#order-form"));
      state.cart = state.cart.filter((entry) => entry.key !== button.dataset.remove);
      saveCart();
      openDrawer("cart");
    });
  });
  els.drawerBody.querySelector("#order-form").addEventListener("submit", onSubmit);
  if (!els.cart.open) els.cart.showModal();
}

function changeQty(key, delta) {
  readDraft(els.drawerBody.querySelector("#order-form"));
  const item = state.cart.find((entry) => entry.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter((entry) => entry.key !== key);
  saveCart();
  openDrawer("cart");
}

async function onSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  readDraft(form);
  if (!validPhone(form.phone.value)) {
    toast("Проверьте номер телефона");
    return;
  }
  if (state.mode === "cart" && !state.cart.length) {
    toast("Сначала добавьте товар или оставьте заявку на замер");
    return;
  }
  const sent = await deliverLead(orderText(form), form.channel.value);
  if (sent) {
    if (state.mode === "cart") {
      state.cart = [];
      saveCart();
    }
    state.draft = { name: "", phone: "", comment: "", address: "", time: "", channel: "call", consent: false };
    els.cart.close();
  }
}

function copyText(text, message) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast(message)).catch(() => fallbackCopy(text, message));
  } else fallbackCopy(text, message);
}

function fallbackCopy(text, message) {
  const area = document.createElement("textarea");
  area.value = text;
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  area.remove();
  toast(message);
}

let toastTimer = 0;
function toast(message) {
  if (!els.toast) return;
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 3200);
}

function resetShown() {
  state.shown = 24;
}

function setTop(id) {
  state.top = id || null;
  state.sub = null;
  state.series = null;
  state.color = "";
  resetShown();
  renderAll();
  const block = document.querySelector(".catalog-block");
  if (block) block.scrollIntoView({ behavior: "smooth", block: "start" });
}

function bindCatGrid(grid) {
  if (!grid) return;
  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-top]");
    if (!button) return;
    const id = Number(button.dataset.top);
    setTop(state.top === id ? null : id);
  });
}

bindCatGrid(els.catGrid);
bindCatGrid(els.catGridExtra);

if (els.subcats) {
  els.subcats.addEventListener("click", (event) => {
    const button = event.target.closest("[data-sub]");
    if (!button) return;
    state.sub = button.dataset.sub ? Number(button.dataset.sub) : null;
    state.series = null;
    state.color = "";
    resetShown();
    renderAll();
  });
}

if (els.series) {
  els.series.addEventListener("click", (event) => {
    const button = event.target.closest("[data-series]");
    if (!button) return;
    state.series = button.dataset.series ? Number(button.dataset.series) : null;
    state.color = "";
    resetShown();
    renderAll();
  });
}

const hitList = document.querySelector("#hit-list");
if (hitList) hitList.addEventListener("click", onCardClick);
if (els.grid) els.grid.addEventListener("click", onCardClick);
function onCardClick(event) {
  const opener = event.target.closest("[data-open]");
  const adder = event.target.closest("[data-add]");
  if (opener) openProduct(Number(opener.dataset.open));
  if (adder) {
    const product = products.find((item) => item.id === Number(adder.dataset.add));
    if (!product) return;
    if ((product.opts || []).length > 1) openProduct(product.id);
    else addItem(product, (product.opts || [])[0] || null, 1);
  }
}

if (els.search) {
  els.search.addEventListener("input", () => {
    state.q = els.search.value;
    state.color = "";
    resetShown();
    renderColorFilter();
    renderGrid();
  });
}
if (els.sale) {
  els.sale.addEventListener("change", () => {
    state.sale = els.sale.checked;
    state.color = "";
    resetShown();
    renderColorFilter();
    renderGrid();
  });
}
if (els.color) {
  els.color.addEventListener("change", () => {
    state.color = els.color.value;
    resetShown();
    renderGrid();
  });
}
if (els.price) {
  els.price.addEventListener("change", () => {
    state.price = els.price.value;
    state.color = "";
    resetShown();
    renderColorFilter();
    renderGrid();
  });
}
if (els.sort) {
  els.sort.addEventListener("change", () => {
    state.sort = els.sort.value;
    resetShown();
    renderGrid();
  });
}
if (els.more) {
  els.more.addEventListener("click", () => {
    state.shown += 24;
    renderGrid();
  });
}
const openCart = document.querySelector("#open-cart");
if (openCart) openCart.addEventListener("click", () => openDrawer("cart"));
const welcomeMeasure = document.querySelector("#welcome-measure");
if (welcomeMeasure) welcomeMeasure.addEventListener("click", () => openDrawer("measure"));
const measureBtn = document.querySelector("#measure-btn");
if (measureBtn) measureBtn.addEventListener("click", () => openDrawer("measure"));
const feedbackForm = document.querySelector("#feedback-form");
if (feedbackForm) {
  fillFeedbackModels();
  feedbackForm.addEventListener("submit", onFeedbackSubmit);
}
if (location.hash === "#hits" && document.body.dataset.page !== "hits") {
  location.replace("hits.html");
}
document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => {
    const dialog = button.dataset.close === "product" ? els.product : els.cart;
    if (dialog) dialog.close();
  });
});
[els.product, els.cart].forEach((dialog) => {
  if (!dialog) return;
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

const hero = products.find((product) => product.sku === "169-1300" && product.img) || products.find((product) => product.img);
if (hero && els.heroPhoto && els.heroCaption) {
  els.heroPhoto.src = hero.img;
  const heroSwatch = hero.color
    ? `<span class="swatches" aria-hidden="true">${colorParts(hero.color).map((part) => `<span class="swatch" style="background:${toneFor(part)}"></span>`).join("")}</span>`
    : "";
  els.heroCaption.innerHTML = `${heroSwatch}<span>${esc(hero.title)}${hero.color ? " · " + esc(hero.color) : ""} · ${hero.from ? "от " : ""}${rub(hero.price)}</span>`;
}

if (els.priceDate) els.priceDate.textContent = catalog.updated;
const modelCount = document.querySelector("#model-count");
if (modelCount) {
  const doors = products.filter((product) => DOOR_TOPS.has(topIdOf(product))).length;
  modelCount.textContent = new Intl.NumberFormat("ru-RU").format(doors);
}
renderAll();
}
