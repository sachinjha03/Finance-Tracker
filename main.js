import { LockKeyhole } from "lucide";
import { createVault } from "./vault.js";
import brandIcon from "./wallet.svg?inline";
import {
  HandCoins,
  BadgeIndianRupee,
  Store,
  Percent,
  Trophy,
  KeyRound,
  FileCheck,
  BanknoteArrowDown,
  Fuel,
  Bus,
  TrainFront,
  Bike,
  Plug,
  Wifi,
  Smartphone,
  Shirt,
  Film,
  Dumbbell,
  Pill,
  PawPrint,
  Baby,
  Wrench,
  Coffee,
  Droplets,
  Scissors,
  ShieldCheck,
  PiggyBank,
  Vault,
  ChartNoAxesCombined,
  Building2,
  ScrollText,
  Sprout,
  Gem,
  CalendarClock,
} from "lucide";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import {
  CreditCard,
  Banknote,
  QrCode,
  ChevronDown,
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
// Stored icon IDs are positional. Append new entries to preserve existing records.
document.head.append(
  Object.assign(document.createElement("link"), {
    rel: "icon",
    href: brandIcon,
  }),
);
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
  CreditCard,
  Banknote,
  QrCode,
  Wallet,
  HandCoins,
  BadgeIndianRupee,
  Store,
  Percent,
  Trophy,
  KeyRound,
  FileCheck,
  BanknoteArrowDown,
  Fuel,
  Bus,
  TrainFront,
  Bike,
  Plug,
  Wifi,
  Smartphone,
  Shirt,
  Film,
  Dumbbell,
  Pill,
  PawPrint,
  Baby,
  Wrench,
  Coffee,
  Droplets,
  Scissors,
  ShieldCheck,
  PiggyBank,
  Vault,
  ChartNoAxesCombined,
  Building2,
  ScrollText,
  Sprout,
  Gem,
  CalendarClock,
];
const iconNames = [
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
  "Card",
  "Cash",
  "UPI",
  "Wallet",
  "Commission",
  "Bonus",
  "Business",
  "Interest",
  "Awards",
  "Rental income",
  "Reimbursement",
  "Payment received",
  "Fuel",
  "Bus",
  "Train",
  "Bike",
  "Electricity",
  "Internet",
  "Mobile",
  "Clothing",
  "Movies",
  "Fitness",
  "Medicine",
  "Pets",
  "Childcare",
  "Repairs",
  "Coffee",
  "Water",
  "Personal care",
  "Provident Fund (PF)",
  "Retirement savings",
  "Secure savings",
  "Growth funds",
  "Real estate",
  "Bonds",
  "Long-term savings",
  "Precious stones",
  "Recurring deposits",
];
const categoryIcons = [
  [0, 1, 2, 19, 22, 23, 24, 25, 26, 27, 28, 29],
  [
    3, 4, 5, 6, 7, 8, 12, 13, 14, 17, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39,
    40, 41, 42, 43, 44, 45, 46, 15,
  ],
  [47, 48, 49, 9, 10, 11, 16, 50, 51, 52, 53, 54, 55],
];

const icon = (i) => createElement(i).outerHTML;
const types = ["Income", "Expense", "Investment"],
  pages = ["Dashboard", "Transactions", "Categories", "Net worth"];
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
  return { cats, rows: [] };
}
const key = "ember-v1";
let db,
  temporary = false;
try {
  db = JSON.parse(localStorage.getItem(key));
} catch {
  temporary = true;
}
db ??= initial();
db.rows = db.rows.filter((r) => !r.sample);
if (!db.pfAdded) {
  if (
    !db.cats.some(
      (c) =>
        c.type === 2 &&
        /^(pf|epf|provident fund|provident fund \(pf\))$/i.test(c.name),
    )
  )
    db.cats.push({ name: "Provident Fund (PF)", type: 2, id: 18, icon: 47 });
  db.pfAdded = true;
}
db.accounts ??= ["Card", "Cash", "UPI"].map((name, id) => ({
  name,
  id,
  icon: id + 18,
}));
const accountName = (r) =>
  db.accounts.find((a) => a.id === r.account)?.name || "Unassigned";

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
      [category(r.cat).name, r.note, accountName(r)]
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
          `${catBadge(c)}<div>${esc(r.note || c.name)}<small>${r.note ? esc(c.name) + " · " : ""}${label(new Date(r.date + "T12:00"), { month: "short", day: "numeric" })} · ${esc(accountName(r))}</small></div><strong class="t${c.type}">${["+", "−", "↗ "][c.type]}${show(r.amount)}</strong>`,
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
let accounts = false;
const vault = createVault({
  btn,
  icon,
  catBadge,
  esc,
  money,
  modal,
  popup,
  render,
  confirmDelete,
  active: () => page === 3,
});
window.lockVault = () => {
  if (page === 3) {
    vault.lock();
    render();
  }
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) window.lockVault();
});
function render() {
  window.YourCA?.privateScreen?.(page === 3);
  app.innerHTML = `<aside><header><img src="${brandIcon}" width="42" height="42" alt="">My CA</header><nav>${pages.map((p, i) => btn("page" + i, icon([LayoutDashboard, ArrowLeftRight, Shapes, LockKeyhole][i]) + p, page === i ? "active" : "")).join("")}</nav></aside>
<main>${temporary ? '<p class="warning">Temporary session. Storage is blocked. Changes will disappear on reload.</p>' : ""}
${
  page === 3
    ? vault.screen()
    : `
<div class="between heading"><h1>${pages[page] || "Export Excel"}</h1>
${page === 0 ? btn("export", icon(Download), "export", "Export Excel") : ""}
${page === 4 ? btn("page0", icon(ChevronLeft) + "Dashboard") : btn(page === 2 ? (accounts ? "account" : "cat") : "add", icon(Plus) + (page === 2 ? (accounts ? "Add account" : "Add category") : "Add transaction"), "primary add")}</div>
${
  page === 4
    ? exportScreen()
    : page === 2
      ? tabs([...types, "Accounts"], accounts ? 3 : group, "categorytab") +
        (accounts
          ? `<section>${db.accounts.map((c) => btn("bank" + c.id, catBadge(c) + esc(c.name) + icon(Pencil), "row")).join("")}</section>`
          : `<section>${db.cats
              .filter((c) => c.type === group)
              .map((c) =>
                btn(
                  "rename" + c.id,
                  catBadge(c) + esc(c.name) + icon(Pencil),
                  "row",
                ),
              )
              .join("")}</section>`)
      : `<div class="between controls">${tabs(["Monthly", "Yearly"], +yearly, "mode")}<div class="dates">${btn("prev", icon(ChevronLeft), "", "Previous period")}${btn("today", icon(CalendarDays) + (yearly ? month.getFullYear() : label(month, { month: "long", year: "numeric" })), "", "Current period")}${btn("next", icon(ChevronRight), "", "Next period")}</div></div>
${page ? `<section><input id="search" placeholder="Search category, account or note" value="${esc(query)}">${tabs(["All", ...types], filter + 1, "filter")}<div id="rows">${list()}</div></section>` : dashboard(current())}`
}
`
} </main>`;
  app.querySelector(".pinpanel")?.parentElement.classList.add("pin-screen");
}
function confirmDelete(title, message, remove) {
  const confirmation = document.createElement("dialog");
  confirmation.className = "confirmation";
  confirmation.innerHTML = `<h2>${title}</h2><p>${message}</p><div class="between"><button data-cancel>Cancel</button><button class="primary" data-confirm>Delete</button></div>`;
  document.body.append(confirmation);
  confirmation.onclose = () => confirmation.remove();
  confirmation.querySelector("[data-cancel]").onclick = () =>
    confirmation.close();
  confirmation.querySelector("[data-confirm]").onclick = () => {
    confirmation.close();
    remove();
  };
  confirmation.showModal();
}
function popup(title, body, save) {
  modal.innerHTML = `<div class="between"><h2>${title}</h2>${btn("close", icon(X), "", "Close")}</div><form>${body}<button type="button" data-do="save" class="primary">${save}</button></form>`;
  modal.showModal();
  modal.scrollTop = 0;
}
function commit() {
  try {
    if (!temporary) localStorage.setItem(key, JSON.stringify(db));
  } catch {
    temporary = true;
  }
  modal.close();
  render();
}
function picker(field, title, options, value, add) {
  const selected = options.find((x) => x.id === value) || options[0];
  const item = (c) => catBadge(c) + esc(c.name);
  return `<div class="picker"><div class="between">${title}${btn(add, "+ New " + title.toLowerCase(), "link")}</div>
<input type="hidden" name="${field}" value="${selected.id}">
<details name="pick"><summary><span>${item(selected)}</span>${icon(ChevronDown)}</summary>
<div class="options">${options.map((c) => btn("pick" + c.id, item(c))).join("")}</div></details></div>`;
}
function transaction(r = {}, type = r.cat != null ? category(r.cat).type : 1) {
  const cats = db.cats.filter((c) => c.type === type);
  popup(
    r.id == null ? "Add transaction" : "Edit transaction",
    tabs(types, type, "type") +
      `
<label>Amount (₹)<input required name="amount" type="number" inputmode="decimal" min="0.01" max="99999999999" step=".01" placeholder="0.00" value="${r.amount ? r.amount / 100 : ""}"></label>
${picker("cat", "Category", cats, r.cat, "custom")}
${picker("account", "Account", r.id != null && r.account == null ? [{ id: -1, name: "Unassigned", icon: 21 }, ...db.accounts] : db.accounts, r.account, "newbank")}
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
    account: form.account.value === "-1" ? null : +form.account.value,
  });
  modal.back = () => {};
  modal.change = (i) => transaction(read(), i);
  modal.newbank = () => {
    const draft = read();
    categoryForm({}, null, (id) =>
      transaction({ ...draft, account: id ?? draft.account }, type),
    );
  };
  modal.custom = () => {
    const draft = read();
    categoryForm({}, type, (id) =>
      transaction({ ...draft, cat: id ?? draft.cat }, type),
    );
  };
  modal.remove = () => {
    confirmDelete(
      "Delete transaction?",
      "This entry will be permanently removed from your records.",
      () => {
        db.rows = db.rows.filter((x) => x.id !== r.id);
        commit();
      },
    );
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const entry = { ...read(), id: r.id ?? Date.now() };
    db.rows = [entry, ...db.rows.filter((x) => x.id !== r.id)];
    month = new Date(entry.date.slice(0, 7) + "-01T12:00");
    filter = -1;
    query = "";
    commit();
  };
}
function categoryForm(c = {}, type = group, back) {
  const bank = type === null,
    collection = bank ? "accounts" : "cats",
    kind = bank ? "account" : "category";
  const options = bank ? [18, 19, 20, 16, 21, 11] : [...categoryIcons[type]];
  if (c.icon != null && !options.includes(c.icon)) options.push(c.icon);
  const selected = c.icon ?? (bank ? 16 : options[0]);
  popup(
    (c.id == null ? "Add " : "Edit ") + kind,
    `<p>${bank ? "Choose a name and icon" : types[type]}</p><label>Name<input name="titleText" required maxlength="28" value="${esc(c.name || "")}"></label><div class="choices">${options.map((i) => `<label title="${iconNames[i]}"><input aria-label="${iconNames[i]}" type="radio" name="symbol" value="${i}" ${i === selected ? "checked" : ""}>${catBadge({ icon: i })}</label>`).join("")}</div><p id="iconName">${iconNames[selected]}</p>`,
    "Save " + kind,
  );
  modal.back = back;
  modal.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target),
      name = f.get("titleText").trim();
    if (
      !name ||
      db[collection].some(
        (x) =>
          (bank || x.type === type) &&
          x.id !== c.id &&
          x.name.toLowerCase() === name.toLowerCase(),
      )
    )
      return alert("Enter a unique " + kind + " name.");
    const id = c.id ?? Date.now();
    db[collection] = [
      ...db[collection].filter((x) => x.id !== id),
      { name, id, type, icon: +f.get("symbol") },
    ];
    commit();
    back?.(id);
  };
}
let reportYear, reportMonth, annual;
function exportScreen() {
  const years = [
    ...new Set([
      reportYear,
      now.getFullYear(),
      ...db.rows.map((r) => Number(r.date.slice(0, 4))),
    ]),
  ].sort((a, b) => b - a);
  const count = reportRows().length;
  return `<section class="accounts"><h2>Choose a period</h2>${tabs(["Monthly", "Yearly"], +annual, "scope")}
<label>Year<select id="year">${years.map((y) => `<option ${y === reportYear ? "selected" : ""}>${y}</option>`).join("")}</select></label>
${annual ? "" : `<label>Month<select id="month">${Array.from({ length: 12 }, (_, i) => `<option value="${i}" ${i === reportMonth ? "selected" : ""}>${label(new Date(2020, i, 1), { month: "long" })}</option>`).join("")}</select></label>`}
<p>${count} transaction${count === 1 ? "" : "s"} · All accounts</p>
${count ? btn("download", icon(Download) + "Download Excel", "primary") : "No transactions for this period."}</section>`;
}
const reportPeriod = () =>
  String(reportYear) +
  (annual ? "" : "-" + String(reportMonth + 1).padStart(2, "0"));
const reportRows = () =>
  db.rows.filter((r) => r.date.startsWith(reportPeriod()));
async function download() {
  const rows = reportRows(),
    stamp = reportPeriod();

  const { default: Excel } = await import("exceljs");
  const book = new Excel.Workbook(),
    sheet = book.addWorksheet("Transactions");
  sheet.columns = [
    "Date",
    "Type",
    "Category",
    "Amount (INR)",
    "Note",
    "Account",
  ].map((header, i) => ({ header, width: [16, 18, 30, 20, 45, 30][i] }));
  for (const r of rows) {
    const c = category(r.cat);
    sheet.addRow([
      r.date,
      types[c.type],
      c.name,
      r.amount / 100,
      r.note,
      accountName(r),
    ]);
  }
  sheet.getRow(1).font = { bold: true };
  sheet.getColumn(4).numFmt = "#,##0.00";
  sheet.autoFilter = "A1:F1";
  const data = await book.xlsx.writeBuffer(),
    path = "My-CA-" + stamp + ".xlsx";
  if (window.YourCA?.saveExcel) {
    const reader = new FileReader();
    reader.onload = () =>
      window.YourCA.saveExcel(path, reader.result.split(",")[1]);
    reader.onerror = () => alert("Unable to prepare workbook");
    reader.readAsDataURL(new Blob([data]));
  } else if (Capacitor.isNativePlatform()) {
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
const screens = [];
function navigate(next) {
  if (page === 3 && next !== 3) vault.lock();
  if (next === 0) screens.length = 0;
  else if (page !== next) {
    screens.push({ page, filter, query, group, scroll: window.scrollY });
  }
  page = next;
}
window.yourCABack = () => {
  const question = document.querySelector("dialog.confirmation[open]");
  if (question) {
    question.close();
    return true;
  }
  if (page === 3 && vault.back()) return true;
  if (modal.open) {
    const picker = modal.querySelector("details[open]");
    if (picker) picker.open = false;
    else {
      modal.close();
      modal.back?.();
    }
    return true;
  }
  const previous = screens.pop();
  if (!previous) return false;
  ({ page, filter, query, group } = previous);
  render();
  window.scrollTo(0, previous.scroll);
  return true;
};
document.onclick = (e) => {
  const action = e.target.closest("button")?.dataset.do;
  if (!action) return;
  const [, op, num] = action.match(/^([a-z]+)(\d*)$/),
    n = +num;
  switch (op) {
    case "categorytab":
      accounts = n === 3;
      if (!accounts) group = n;
      break;
    case "page":
      navigate(n);
      filter = -1;
      query = "";
      break;
    case "stat":
      navigate(1);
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
    case "save": {
      const form = modal.querySelector("form");
      if (form.reportValidity())
        form.dispatchEvent(new Event("submit", { cancelable: true }));
      return;
    }
    case "pick": {
      const button = e.target.closest("button"),
        picker = button.closest(".picker");
      picker.querySelector("input").value = n;
      picker.querySelector("span").innerHTML = button.innerHTML;
      picker.querySelector("details").open = false;
      return;
    }
    case "newbank":
      return modal.newbank();
    case "account":
      return categoryForm({}, null);
    case "bank":
      return categoryForm(
        db.accounts.find((a) => a.id === n),
        null,
      );
    case "export":
      navigate(4);
      annual = yearly;
      reportYear = month.getFullYear();
      reportMonth = month.getMonth();
      break;
    case "scope":
      annual = !!n;
      break;
    case "download":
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
  if (e.target.name === "symbol")
    document.querySelector("#iconName").textContent = iconNames[e.target.value];
  if (e.target.id === "year") {
    reportYear = +e.target.value;
    render();
  }
  if (e.target.id === "month") {
    reportMonth = +e.target.value;
    render();
  }
  if (e.target.id === "group") {
    group = +e.target.value;
    render();
  }
};
render();
