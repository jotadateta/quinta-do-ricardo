const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ===== Vinhos (EDITAR: nomes, notas e cores à vontade) =====
const WINES = [
  { id: "branco", name: "Branco 2024", type: "Vinho Branco", glass: "#cfd8a0", label: "#f4ecd6",
    notes: "Notas de citrinos, piscina e churrasco de domingo. Fresco como o Ricardo quando diz que «só bebe um»." },
  { id: "tinto", name: "Tinto 2022", type: "Vinho Tinto", glass: "#3a0d18", label: "#e9dcc3",
    notes: "Encorpado, persistente e teimoso. Tal como o dono quando discute futebol." },
  { id: "rose", name: "Rosé 2023", type: "Vinho Rosé", glass: "#e7a3a6", label: "#fbefe9",
    notes: "Cor da casa do vizinho. Leve, frutado, perfeito para fingir que se está de férias." },
  { id: "reserva", name: "Tinto Reserva 2019", type: "Reserva", glass: "#2a0811", label: "#d9c08c",
    notes: "Reservado para ocasiões especiais. Foi bebido numa terça-feira qualquer." },
  { id: "encruzado", name: "Encruzado 2023", type: "Branco Monocasta", glass: "#d9cf86", label: "#f1e8cf",
    notes: "Mineral, elegante e com final longo. Como as despedidas do Ricardo à porta." },
  { id: "touriga", name: "Touriga Nacional 2021", type: "Tinto Monocasta", glass: "#4a1020", label: "#e4d3b0",
    notes: "Violeta, amora e orgulho nacional. Harmoniza com bacalhau, leitão e opiniões fortes." },
];

const VERDICTS = [
  [0, "Vinagre. Vai para a salada."],
  [5, "Bebe-se… com gasosa."],
  [9, "Honesto. Como o vinho do garrafão do sogro."],
  [12, "Bom! Repete-se ao jantar."],
  [15, "Muito bom. Já está escondido dos convidados."],
  [18, "Divinal. Merece medalha e foto no Instagram."],
  [20, "Obra-prima. Vende-se a casa para comprar mais."],
];
const verdictFor = (v) => VERDICTS.filter(([min]) => v >= min).pop()[1];

const KEY = "quinta-ricardo-notas";
const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
const grid = document.getElementById("wines");
const tpl = document.getElementById("wineTpl");
const total = document.getElementById("scoreTotal");

function updateTotal() {
  const vals = WINES.map((w) => saved[w.id]).filter((v) => v !== undefined);
  if (!vals.length) { total.textContent = "Ainda sem notas do enólogo-chefe."; return; }
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  total.textContent = `Média do enólogo-chefe: ${avg.toFixed(1).replace(".", ",")}/20 em ${vals.length} de ${WINES.length} vinhos.`;
}

WINES.forEach((w) => {
  const el = tpl.content.firstElementChild.cloneNode(true);
  el.style.setProperty("--glass", w.glass);
  el.style.setProperty("--label", w.label);
  el.querySelector(".wine__name").textContent = w.name;
  el.querySelector(".wine__type").textContent = w.type;
  el.querySelector(".wine__notes").textContent = w.notes;
  const input = el.querySelector("input");
  const out = el.querySelector(".score__val");
  const verdict = el.querySelector(".score__verdict");
  const label = el.querySelector(".score__label");
  input.id = "nota-" + w.id;
  label.htmlFor = input.id;
  label.textContent = "A minha pontuação";
  out.htmlFor = input.id;
  const show = (v) => {
    out.firstChild.nodeValue = v;
    verdict.textContent = verdictFor(v);
    input.style.setProperty("--p", (v / 20) * 100 + "%");
    input.setAttribute("aria-valuetext", `${v} em 20: ${verdictFor(v)}`);
  };
  if (saved[w.id] !== undefined) { input.value = saved[w.id]; el.classList.add("is-scored"); }
  show(+input.value);
  input.addEventListener("input", () => show(+input.value));
  input.addEventListener("change", () => {
    saved[w.id] = +input.value;
    localStorage.setItem(KEY, JSON.stringify(saved));
    el.classList.add("is-scored");
    updateTotal();
  });
  grid.appendChild(el);
});
updateTotal();

// ===== Visita guiada: marcadores na foto =====
document.querySelectorAll(".pin").forEach((pin) => {
  pin.addEventListener("click", () => {
    const open = pin.classList.toggle("is-open");
    document.querySelectorAll(".pin").forEach((p) => p !== pin && p.classList.remove("is-open"));
    pin.setAttribute("aria-expanded", String(open));
  });
});

// ===== Revelar ao fazer scroll =====
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
