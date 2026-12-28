const catalog = window.CATALOG;
const PHONE = "+79775951119";
const PHONE_TEXT = "8 977 595-11-19";
const MAX_URL = "https://max.ru/u/f9LHodD0cOK7bhJb2RtzfV-KRcrxQByGy4w02XY38k0RrmwpFbV-ZLyQTO0";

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

const state = {
  top: 3,
  sub: null,
  q: "",
  sale: false,
  shown: 24,
  mode: "cart",
  cart: loadCart(),
};

const els = {
  catGrid: document.querySelector("#cat-grid"),
  subcats: document.querySelector("#subcats"),
  grid: document.querySelector("#grid"),
  more: document.querySelector("#more"),
  count: document.querySelector("#result-count"),
  search: document.querySelector("#search"),
  sale: document.querySelector("#sale-only"),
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
  let node = cats.find((cat) => cat.id === product.cat);
  let guard = 0;
  while (node && guard < 6) {
    path.unshift(node.title);
    node = node.parent ? cats.find((cat) => cat.id === node.parent) : null;
    guard += 1;
  }
  return path;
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
  if (state.sub) return product.cat === state.sub || descendants(state.sub).has(product.cat);
  if (state.top) return descendants(state.top).has(product.cat);
  return true;
}

function filtered() {
  const query = state.q.trim().toLowerCase();
  return products.filter((product) => {
    if (!inScope(product)) return false;
    if (state.sale && !(product.off > 0)) return false;
    if (!query) return true;
    const hay = `${product.title} ${product.sku} ${product.color} ${product.glass} ${describe(product)}`.toLowerCase();
    return hay.includes(query);
  });
}

function priceHtml(price, old, from) {
  const prefix = from ? "от " : "";
  const oldHtml = old ? `<s>${rub(old)}</s>` : "";
  return `<span class="price">${prefix}${rub(price)}${oldHtml}</span>`;
}

function renderCats() {
  els.catGrid.innerHTML = tops.map((cat) => {
    const ids = descendants(cat.id);
    const list = products.filter((product) => ids.has(product.cat));
    const min = list.reduce((acc, product) => Math.min(acc, product.price), Infinity);
    const price = Number.isFinite(min) ? `от ${rub(min)}` : "";
    return `<button class="cat-card${state.top === cat.id ? " active" : ""}" type="button" data-top="${cat.id}">
      <strong>${esc(cat.title)}</strong>
      <span>${list.length} моделей<br>${price}</span>
    </button>`;
  }).join("");
}

function renderSubcats() {
  const subs = state.top ? (children.get(state.top) || []) : [];
  if (!subs.length) {
    els.subcats.innerHTML = "";
    return;
  }
  const chips = [`<button class="chip${state.sub ? "" : " active"}" type="button" data-sub="">Весь раздел</button>`]
    .concat(subs.map((cat) => `<button class="chip${state.sub === cat.id ? " active" : ""}" type="button" data-sub="${cat.id}">${esc(cat.title)}</button>`));
  els.subcats.innerHTML = chips.join("");
}

function renderGrid() {
  const list = filtered();
  const slice = list.slice(0, state.shown);
  els.count.textContent = list.length ? `${list.length} позиций` : "Ничего не нашлось";
  els.more.hidden = slice.length >= list.length;
  if (!slice.length) {
    els.grid.innerHTML = `<p class="empty">В этом разделе нет моделей под выбранные условия. Снимите фильтр или выберите другой раздел.</p>`;
    return;
  }
  els.grid.innerHTML = slice.map((product) => `
    <article class="card">
      <div class="card-photo" data-open="${product.id}">
        ${product.off ? `<span class="badge">−${product.off}%</span>` : ""}
        ${product.img ? `<img src="${esc(product.img)}" alt="${esc(product.title)}" loading="lazy">` : ""}
      </div>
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
        ${cardMeta(product)}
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

function feedbackText(form) {
  const kind = form.kind.value === "feedback" ? "Обратная связь" : "Заказ";
  const modelSku = form.model.value;
  const product = products.find((item) => item.sku === modelSku);
  const lines = [
    `${kind} со страницы «Берут чаще всего»`,
    `Имя: ${form.name.value.trim()}`,
    `Телефон: ${form.phone.value.trim()}`,
    "Город: Воронеж",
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

function sendByChannel(channel, text) {
  if (channel === "call") {
    copyText(text, "Заявка скопирована. Сейчас откроется звонок.");
    window.location.href = `tel:${PHONE}`;
    return;
  }
  if (channel === "telegram") {
    copyText(text, "Текст заявки скопирован. Вставьте его в Telegram.");
    window.open(`https://t.me/${PHONE}`, "_blank", "noopener");
    return;
  }
  copyText(text, "Текст заявки скопирован. Вставьте его в MAX.");
  window.open(MAX_URL, "_blank", "noopener");
}

function onFeedbackSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  sendByChannel(form.channel.value, feedbackText(form));
}

function optionPrice(product, option) {
  if (!option) return { price: product.price, old: product.old, from: product.from };
  return { price: option.p, old: option.old, from: false };
}

function openProduct(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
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

function orderText(name, phone, comment) {
  const lines = [
    "Заявка с сайта ЛИДЕР",
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    "Город: Воронеж",
  ];
  if (state.mode === "measure") lines.push("Нужен замер и расчёт установки.");
  if (state.cart.length && state.mode === "cart") {
    lines.push("Товары:");
    state.cart.forEach((item) => {
      const size = item.opt ? `, ${item.opt}` : "";
      lines.push(`- ${item.title}${size}, арт. ${item.sku}, ${item.qty} шт. × ${rub(item.price)}`);
    });
    const total = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    lines.push(`Сумма изделий: ${rub(total)}`);
  }
  if (comment) lines.push(`Комментарий: ${comment}`);
  return lines.join("\n");
}

function openDrawer(mode, preset) {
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
            <button type="button" data-minus="${esc(item.key)}">−</button>
            <span>${item.qty}</span>
            <button type="button" data-plus="${esc(item.key)}">+</button>
            <button class="remove" type="button" data-remove="${esc(item.key)}">Убрать</button>
          </div>
        </div>
        <strong>${rub(item.price * item.qty)}</strong>
      </div>
    `).join("") : `<p class="note">Оставьте телефон, и мы согласуем выезд на замер по Воронежу или области.</p>`;
    const empty = state.mode === "cart" && !state.cart.length
      ? `<p class="empty">Корзина пустая. Добавьте двери из каталога или оставьте заявку на замер.</p>`
      : `<div class="cart-list">${items}</div>`;
    const total = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    els.drawerBody.innerHTML = `
      ${empty}
      ${state.mode === "cart" && state.cart.length ? `<p><strong>Изделия: ${rub(total)}</strong></p>` : ""}
      <form class="form" id="order-form">
        <label class="field">Имя<input name="name" required autocomplete="name"></label>
        <label class="field">Телефон<input name="phone" required autocomplete="tel" placeholder="8 977 000-00-00"></label>
        <label class="field">Комментарий<textarea name="comment" rows="3">${esc(preset || "")}</textarea></label>
        <div class="choices">
          <label><input type="radio" name="channel" value="call" checked> Звонок</label>
          <label><input type="radio" name="channel" value="telegram"> Telegram</label>
          <label><input type="radio" name="channel" value="max"> MAX</label>
        </div>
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
        state.cart = state.cart.filter((entry) => entry.key !== button.dataset.remove);
        saveCart();
        openDrawer("cart");
      });
    });
    els.drawerBody.querySelector("#order-form").addEventListener("submit", onSubmit);
  if (!els.cart.open) els.cart.showModal();
}

function changeQty(key, delta) {
  const item = state.cart.find((entry) => entry.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter((entry) => entry.key !== key);
  saveCart();
  openDrawer("cart");
}

function onSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  const comment = form.comment.value.trim();
  const channel = form.channel.value;
  if (state.mode === "cart" && !state.cart.length && channel !== "call") {
    toast("Сначала добавьте товар или выберите звонок");
    return;
  }
  sendByChannel(channel, orderText(name, phone, comment));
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
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 3200);
}

function setTop(id) {
  state.top = id || null;
  state.sub = null;
  state.shown = 24;
  renderAll();
  document.querySelector(".catalog-block").scrollIntoView({ behavior: "smooth", block: "start" });
}

if (els.catGrid) {
  els.catGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-top]");
    if (!button) return;
    const id = Number(button.dataset.top);
    setTop(state.top === id ? null : id);
  });
}

if (els.subcats) {
  els.subcats.addEventListener("click", (event) => {
    const button = event.target.closest("[data-sub]");
    if (!button) return;
    state.sub = button.dataset.sub ? Number(button.dataset.sub) : null;
    state.shown = 24;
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
    state.shown = 24;
    renderGrid();
  });
}
if (els.sale) {
  els.sale.addEventListener("change", () => {
    state.sale = els.sale.checked;
    state.shown = 24;
    renderGrid();
  });
}
if (els.more) {
  els.more.addEventListener("click", () => {
    state.shown += 24;
    renderGrid();
  });
}
document.querySelector("#open-cart").addEventListener("click", () => openDrawer("cart"));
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
    dialog.close();
  });
});
[els.product, els.cart].forEach((dialog) => {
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

els.priceDate.textContent = catalog.updated;
const modelCount = document.querySelector("#model-count");
if (modelCount) modelCount.textContent = new Intl.NumberFormat("ru-RU").format(products.length);
renderAll();
