function doctorAvatar(name) {
  const initials = name.split(" ").slice(0, 2).map(w => w[0]).join("");
  return `<div class="doctor-card__avatar">${initials}</div>`;
}

const popularBox = document.getElementById("popular-procedures");
if (popularBox) {
  popularBox.innerHTML = PROCEDURES.slice(0, 3).map(p => `
    <div class="card">
      <h3>${p.name}</h3>
      <p>${p.desc}</p>
      <p class="price">от ${p.price.toLocaleString("ru-RU")} ₽</p>
      <a href="запись.html" class="btn btn--outline">Записаться</a>
    </div>
  `).join("");
}

const doctorsGrid = document.getElementById("doctors-grid");
if (doctorsGrid) {
  const specs = [...new Set(DOCTORS.map(d => d.spec))];
  const filterBox = document.getElementById("doctor-filter");

  specs.forEach(s => {
    const b = document.createElement("button");
    b.className = "filter__btn";
    b.dataset.spec = s;
    b.textContent = s;
    filterBox.appendChild(b);
  });

  function renderDoctors(spec) {
    const list = spec === "all" ? DOCTORS : DOCTORS.filter(d => d.spec === spec);
    doctorsGrid.innerHTML = list.map(d => `
      <div class="card doctor-card">
        ${doctorAvatar(d.name)}
        <h3>${d.name}</h3>
        <p class="tag">${d.spec}</p>
        <p>Стаж ${d.exp} лет</p>
        <p class="muted">${d.bio}</p>
        <a href="запись.html" class="btn btn--small">Записаться</a>
      </div>
    `).join("");
  }

  filterBox.addEventListener("click", e => {
    if (!e.target.dataset.spec) return;
    filterBox.querySelectorAll(".filter__btn").forEach(b => b.classList.remove("active"));
    e.target.classList.add("active");
    renderDoctors(e.target.dataset.spec);
  });

  renderDoctors("all");
}

const procGrid = document.getElementById("procedures-grid");
if (procGrid) {
  const cats = [...new Set(PROCEDURES.map(p => p.cat))];
  const filterBox = document.getElementById("proc-filter");

  cats.forEach(c => {
    const b = document.createElement("button");
    b.className = "filter__btn";
    b.dataset.cat = c;
    b.textContent = c;
    filterBox.appendChild(b);
  });

  function renderProcs(cat) {
    const list = cat === "all" ? PROCEDURES : PROCEDURES.filter(p => p.cat === cat);
    procGrid.innerHTML = list.map(p => `
      <div class="card">
        <h3>${p.name}</h3>
        <p class="tag">${p.cat}</p>
        <p>${p.desc}</p>
        <p class="price">от ${p.price.toLocaleString("ru-RU")} ₽</p>
        <a href="запись.html" class="btn btn--small">Записаться</a>
      </div>
    `).join("");
  }

  filterBox.addEventListener("click", e => {
    if (!e.target.dataset.cat) return;
    filterBox.querySelectorAll(".filter__btn").forEach(b => b.classList.remove("active"));
    e.target.classList.add("active");
    renderProcs(e.target.dataset.cat);
  });

  renderProcs("all");
}

const articlesGrid = document.getElementById("articles-grid");
if (articlesGrid) {
  articlesGrid.innerHTML = ARTICLES.map(a => `
    <div class="card">
      <h3>${a.title}</h3>
      <p class="muted">${a.excerpt}</p>
      <button class="btn btn--outline js-read" data-id="${a.id}">Читать</button>
    </div>
  `).join("");

  const modal = document.getElementById("article-modal");
  const body = document.getElementById("article-body");

  articlesGrid.addEventListener("click", e => {
    const btn = e.target.closest(".js-read");
    if (!btn) return;
    const article = ARTICLES.find(a => a.id === Number(btn.dataset.id));
    body.innerHTML = `<h2>${article.title}</h2><p>${article.text}</p>`;
    modal.hidden = false;
  });

  document.getElementById("modal-close").addEventListener("click", () => modal.hidden = true);
  modal.addEventListener("click", e => { if (e.target === modal) modal.hidden = true; });
  document.addEventListener("keydown", e => { if (e.key === "Escape") modal.hidden = true; });
}

const current = location.pathname.split("/").pop() || "главная.html";
document.querySelectorAll(".nav a").forEach(a => {
  if (a.getAttribute("href") === current) a.classList.add("active-link");
});
