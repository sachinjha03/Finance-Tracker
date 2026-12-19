import "@fontsource-variable/manrope/index.css";
import "./style.css";
import {
  createElement,
  Wallet,
  LayoutDashboard,
  ArrowLeftRight,
  Shapes,
  Download,
  Plus,
  ChevronRight,
  ChevronLeft,
  CalendarDays,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  BriefcaseBusiness,
  Gift,
  House,
  Receipt,
  Users,
  ShoppingBag,
  Utensils,
  Car,
  ChartPie,
  ChartCandlestick,
  Coins,
  HeartPulse,
  GraduationCap,
  Plane,
  Tag,
  X,
  Trash2,
  Pencil,
  Landmark,
  Laptop,
  Eye,
  EyeOff,
  ShoppingBasket,
} from "lucide";
import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
const icons = [
  BriefcaseBusiness,
  Gift,
  Laptop,
  House,
  Receipt,
  Users,
  ShoppingBag,
  Utensils,
  Car,
  ChartPie,
  ChartCandlestick,
  Coins,
  HeartPulse,
  GraduationCap,
  Plane,
  Tag,
  Landmark,
  ShoppingBasket,
];
const icon = (i) => createElement(i).outerHTML;
const types = ["Income", "Expense", "Investment"],
  pages = ["Dashboard", "Transactions", "Categories"];
const colors = [
  "#fa7849",
  "#449c91",
  "#8390dd",
  "#edb742",
  "#b785ce",
  "#e27b94",
  "#559ec9",
];
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const date = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const now = new Date(),
  today = date(now);
const label = (d, options) => d.toLocaleDateString("en-US", options);
const money = (n) =>
  (n < 0 ? "−" : "") +
  "₹" +
  (Math.abs(n) / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
function initial() {
  const cats = [
    "Salary",
    "Cashback",
    "Freelance",
    "Rent",
    "Bills",
    "Family",
    "Shopping",
    "Dining",
    "Transport",
    "Mutual funds",
    "Stocks",
    "Gold",
    "Health",
    "Education",
    "Travel",
    "Other",
    "Deposits",
    "Groceries",
  ].map((name, id) => ({
    name,
    id,
    type: [0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 2, 1][id],
    icon: id,
  }));
  const rows = [];
  if (!Capacitor.isNativePlatform())
    for (let m = 0; m < 12; m++) {
      [
        [0, 82000],
        [3, 15000],
        [9, 12000],
        [4, 3200],
        [8, 1450],
        [10, 6000],
        [6, 4800],
        [17, 2860],
        [2, 8500],
        [7, 960],
      ].forEach(([cat, value], i) => {
        rows.unshift({
          id: rows.length,
          cat,
          amount: value * 100 + m * i * 4700,
          date: date(
            new Date(
              now.getFullYear(),
              now.getMonth() - m,
              Math.min(1 + i * 2, m ? 28 : now.getDate()),
            ),
          ),
          note: "",
          sample: true,
        });
      });
    }
  return { cats, rows };
}
const key = "ember-v1",
  db = JSON.parse(localStorage.getItem(key) || "null") || initial();
const category = (id) => db.cats.find((c) => c.id === id);
let page = 0,
  yearly = false,
  month = new Date(now.getFullYear(), now.getMonth(), 1),
  filter = -1,
  group = 1,
  hidden = false,
  query = "";
const app = document.querySelector("#app"),
  modal = document.querySelector("dialog");
const btn = (action, body, cls = "", title = "") =>
  `<button type="button" data-do="${action}" class="${cls}" aria-label="${title || body.replace(/<[^>]*>/g, "").trim()}">${body}</button>`;
const badge = (i, color) => `<i style="--c:${color}">${icon(i)}</i>`;
const catBadge = (c) => badge(icons[c.icon], colors[c.icon % colors.length]);
const period = () => date(month).slice(0, yearly ? 4 : 7);
const current = () =>
  db.rows
    .filter((r) => r.date.startsWith(period()))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
const show = (n) => (hidden ? "••••" : money(n));
const tabs = (items, index, action) =>
  `<div class="tabs">${items.map((x, i) => btn(action + i, x, index === i ? "selected" : "")).join("")}</div>`;
function list() {
  const rows = current().filter(
    (r) =>
      (filter < 0 || category(r.cat).type === filter) &&
      [category(r.cat).name, r.note]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    (page ? rows : rows.slice(0, 5))
      .map((r) => {
        const c = category(r.cat);
        return btn(
          "edit" + r.id,
          `${catBadge(c)}<div>${esc(r.note || c.name)}<small>${r.note ? esc(c.name) + " · " : ""}${label(new Date(r.date + "T12:00"), { month: "short", day: "numeric" })}</small></div><strong class="t${c.type}">${["+", "−", "↗ "][c.type]}${show(r.amount)}</strong>`,
          "row",
          "Edit " + esc(c.name),
        );
      })
      .join("") || "<p>No transactions found.</p>"
  );
}
function breakdown(rows, total) {
  const values = db.cats
    .filter((c) => c.type === group)
    .map((c) => [
      c,
      rows.reduce((s, r) => s + (r.cat === c.id ? r.amount : 0), 0),
    ])
    .filter((x) => x[1])
    .sort((a, b) => b[1] - a[1]);
  let pos = 0;
  const stops = values
    .map(
      ([, v], i) =>
        colors[i % 7] + " " + pos + "% " + (pos += (v / total) * 100) + "%",
    )
    .join(",");
  return `<section><div class="between"><h2>Breakdown</h2><select id="group" aria-label="Breakdown type">${types.map((t, i) => `<option value="${i}" ${i === group ? "selected" : ""}>${t}</option>`).join("")}</select></div>
<div class="ring" style="background:conic-gradient(${stops || "#eee 0% 100%"})"><div><small>Total ${types[group].toLowerCase()}</small><b>${show(total)}</b></div></div>
${values.map(([c, v], i) => `<div class="legend"><em style="background:${colors[i % 7]}"></em>${esc(c.name)}<small>${Math.round((v / total) * 100)}%</small><b>${show(v)}</b></div>`).join("") || "<p>No entries this period.</p>"}</section>`;
}
function dashboard(rows) {
  const totals = types.map((_, i) =>
    rows.reduce((s, r) => s + (category(r.cat).type === i ? r.amount : 0), 0),
  );
  return `<article><div>Available balance ${btn("hide", icon(hidden ? EyeOff : Eye), "", "Toggle amounts")}</div><h1>${show(totals[0] - totals[1] - totals[2])}</h1><span>Income less expenses and investments</span></article>
<div class="stats">${types.map((t, i) => btn("stat" + i, badge([ArrowDownLeft, ArrowUpRight, TrendingUp][i], ["#159477", "#ed663f", "#7264c4"][i]) + `<div>${t}<b>${show(totals[i])}</b></div>`)).join("")}</div>
<div class="grid">${breakdown(rows, totals[group])}<section><div class="between"><h2>Recent transactions</h2>${btn("page1", "View all " + icon(ChevronRight), "link")}</div>${list()}</section></div>`;
}
function render() {
  app.innerHTML = `<aside><header><i>${icon(Wallet)}</i>Ember</header><nav>${pages.map((p, i) => btn("page" + i, icon([LayoutDashboard, ArrowLeftRight, Shapes][i]) + p, page === i ? "active" : "")).join("")}${btn("export", icon(Download) + "Export Excel")}</nav>${db.rows.some((r) => r.sample) ? btn("clean", "Clear sample data", "clean") : ""}</aside>
<main><div class="between"><h1>${pages[page]}</h1>${btn(page === 2 ? "cat" : "add", icon(Plus) + (page === 2 ? "Add category" : "Add transaction"), "primary add")}</div>
${
  page === 2
    ? tabs(types, group, "group") +
      `<section>${db.cats
        .filter((c) => c.type === group)
        .map((c) =>
          btn("rename" + c.id, catBadge(c) + esc(c.name) + icon(Pencil), "row"),
        )
        .join("")}</section>`
    : `<div class="between controls">${tabs(["Monthly", "Yearly"], +yearly, "mode")}<div class="dates">${btn("prev", icon(ChevronLeft), "", "Previous period")}${btn("today", icon(CalendarDays) + (yearly ? month.getFullYear() : label(month, { month: "long", year: "numeric" })), "", "Current period")}${btn("next", icon(ChevronRight), "", "Next period")}</div></div>
${page ? `<section><input id="search" placeholder="Search category or note" value="${esc(query)}">${tabs(["All", ...types], filter + 1, "filter")}<div id="rows">${list()}</div></section>` : dashboard(current())}`
}
${db.rows.some((r) => r.sample) ? btn("clean", "Clear sample data", "mobileClean") : ""}</main>`;
}
function popup(title, body, save) {
  modal.innerHTML = `<div class="between"><h2>${title}</h2>${btn("close", icon(X), "", "Close")}</div><form>${body}<button class="primary">${save}</button></form>`;
  modal.showModal();
}
function commit() {
  try {
    localStorage.setItem(key, JSON.stringify(db));
  } catch {
    alert("Storage unavailable. Change was not saved.");
    location.reload();
    return;
  }
  modal.close();
  render();
}
function transaction(r = {}, type = r.cat != null ? category(r.cat).type : 1) {
  const cats = db.cats.filter((c) => c.type === type);
  popup(
    r.id == null ? "Add transaction" : "Edit transaction",
    tabs(types, type, "type") +
      `
<label>Amount (₹)<input required name="amount" type="number" inputmode="decimal" min="0.01" max="99999999999" step=".01" placeholder="0.00" value="${r.amount ? r.amount / 100 : ""}"></label>
<label>Category<select name="cat">${cats.map((c) => `<option value="${c.id}" ${c.id === r.cat ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>${btn("custom", "+ New category", "link")}
<label>Date<input name="date" type="date" required min="1900-01-01" max="9999-12-31" value="${r.date || (today.startsWith(period()) ? today : date(month))}"></label>
<label>Note<input name="note" maxlength="80" placeholder="Optional" value="${esc(r.note || "")}"></label>${r.id != null ? btn("delete", icon(Trash2) + "Delete transaction", "danger") : ""}`,
    "Save transaction",
  );
  const form = modal.querySelector("form");
  const read = () => ({
    ...r,
    ...Object.fromEntries(new FormData(form)),
    amount: Math.round(form.amount.value * 100),
    cat: +form.cat.value,
  });
  modal.back = () => {};
  modal.change = (i) => transaction(read(), i);
  modal.custom = () => {
    const draft = read();
    categoryForm({}, type, (id) =>
      transaction({ ...draft, cat: id ?? draft.cat }, type),
    );
  };
  modal.remove = () => {
    if (confirm("Delete this transaction?")) {
      db.rows = db.rows.filter((x) => x.id !== r.id);
      commit();
    }
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const entry = { ...read(), id: r.id ?? Date.now(), sample: false };
    db.rows = [entry, ...db.rows.filter((x) => x.id !== r.id)];
    month = new Date(entry.date.slice(0, 7) + "-01T12:00");
    filter = -1;
    query = "";
    commit();
  };
}
function categoryForm(c = {}, type = group, back) {
  popup(
    c.id == null ? "Add category" : "Edit category",
    `<p>${types[type]}</p><label>Name<input name="titleText" required maxlength="28" value="${esc(c.name || "")}"></label><div class="choices">${icons.map((x, i) => `<label><input type="radio" name="symbol" value="${i}" ${i === (c.icon ?? 15) ? "checked" : ""}>${catBadge({ icon: i })}</label>`).join("")}</div>`,
    "Save category",
  );
  modal.back = back;
  modal.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target),
      name = f.get("titleText").trim();
    if (
      !name ||
      db.cats.some(
        (x) =>
          x.type === type &&
          x.id !== c.id &&
          x.name.toLowerCase() === name.toLowerCase(),
      )
    )
      return alert("Enter a unique category name.");
    const id = c.id ?? Date.now();
    db.cats = [
      ...db.cats.filter((x) => x.id !== id),
      { name, id, type, icon: +f.get("symbol") },
    ];
    commit();
    back?.(id);
  };
}
async function download() {
  const { default: Excel } = await import("exceljs");
  const book = new Excel.Workbook(),
    sheet = book.addWorksheet("Transactions");
  sheet.columns = [
    "Date",
    "Type",
    "Category",
    "Amount (INR)",
    "Note",
    "Sample",
  ].map((header, i) => ({ header, width: [16, 18, 30, 20, 45, 12][i] }));
  for (const r of db.rows) {
    const c = category(r.cat);
    sheet.addRow([
      r.date,
      types[c.type],
      c.name,
      r.amount / 100,
      r.note,
      r.sample ? "Yes" : "No",
    ]);
  }
  sheet.getRow(1).font = { bold: true };
  sheet.getColumn(4).numFmt = "#,##0.00";
  sheet.autoFilter = "A1:F1";
  const data = await book.xlsx.writeBuffer(),
    path = "Ember-" + today + ".xlsx";
  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({
      directory: Directory.Cache,
      path,
      data: await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(new Blob([data]));
      }),
    });
    await Share.share({ files: [uri] });
  } else {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([data]));
    a.download = path;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
}
document.onclick = (e) => {
  const action = e.target.closest("button")?.dataset.do;
  if (!action) return;
  const [, op, num] = action.match(/^([a-z]+)(\d*)$/),
    n = +num;
  switch (op) {
    case "clean":
      if (
        confirm("Remove all sample transactions? Your own entries will stay.")
      ) {
        db.rows = db.rows.filter((r) => !r.sample);
        commit();
      }
      return;
    case "page":
      page = n;
      filter = -1;
      query = "";
      break;
    case "stat":
      page = 1;
      filter = n;
      break;
    case "mode":
      yearly = !!n;
      break;
    case "prev":
    case "next":
      month.setMonth(
        month.getMonth() + (op === "prev" ? -1 : 1) * (yearly ? 12 : 1),
      );
      break;
    case "today":
      month = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case "hide":
      hidden = !hidden;
      break;
    case "filter":
      filter = n - 1;
      break;
    case "group":
      group = n;
      break;
    case "add":
      return transaction({}, filter < 0 ? 1 : filter);
    case "edit":
      return transaction(db.rows.find((r) => r.id === n));
    case "rename":
      return categoryForm(category(n));
    case "cat":
      return categoryForm();
    case "custom":
      return modal.custom();
    case "type":
      return modal.change(n);
    case "close":
      modal.close();
      modal.back?.();
      return;
    case "delete":
      return modal.remove();
    case "export":
      return download().catch((err) => alert(err.message));
  }
  render();
  window.scrollTo(0, 0);
};
document.oninput = (e) => {
  if (e.target.id === "search") {
    query = e.target.value;
    document.querySelector("#rows").innerHTML = list();
  }
};
document.onchange = (e) => {
  if (e.target.id === "group") {
    group = +e.target.value;
    render();
  }
};
render();
