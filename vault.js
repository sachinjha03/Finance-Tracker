import {
  LockKeyhole,
  LockKeyholeOpen,
  Delete,
  ShieldCheck,
  Plus,
  Trash2,
  ChevronRight,
  ShieldAlert,
  ArrowLeft,
} from "lucide";
import "./vault.css";

const storage = "myca-worth-v1";
const encode = new TextEncoder();
const random = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)));
const defaults = [
  ["Mutual funds", 9],
  ["Stocks", 10],
  ["Provident fund", 47],
  ["Cash savings", 19],
  ["Emergency fund", 48],
].map(([name, icon]) => ({ name, icon, value: 0, debt: false }));
const palette = [
  "#178778",
  "#ef7947",
  "#8275ca",
  "#e4ab39",
  "#489ac4",
  "#cb6580",
  "#62b882",
];
const symbols = [
  9, 10, 47, 19, 48, 16, 11, 49, 50, 51, 52, 53, 54, 55, 18, 3, 8, 13,
];
async function derive(pin, salt) {
  const secret = window.YourCA?.deviceKey
    ? window.YourCA.deviceKey(salt.join(".") + ":" + pin)
    : pin;
  if (!secret) throw Error("Device key unavailable");
  const raw = await crypto.subtle.importKey(
    "raw",
    encode.encode(secret),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      iterations: 600000,
      salt: new Uint8Array(salt),
      hash: "SHA-256",
    },
    raw,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
async function seal(key, salt, items) {
  const iv = random(12);
  const bytes = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: new Uint8Array(iv) },
    key,
    encode.encode(JSON.stringify(items)),
  );
  return JSON.stringify({ iv, salt, data: Array.from(new Uint8Array(bytes)) });
}

export function createVault({
  icon,
  catBadge,
  esc,
  money,
  modal,
  popup,
  render,
  confirmDelete,
  active,
}) {
  let key,
    items,
    salt,
    first = "",
    digits = "",
    message = "",
    state = "",
    epoch = 0,
    busy = false,
    side = false;
  const action = (id, label, cls = "", aria = "") =>
    `<button type="button" class="${cls}" data-v="${id}" ${aria ? 'aria-label="' + aria + '"' : ""}>${label}</button>`;
  function lock() {
    epoch++;
    key = items = salt = null;
    first = digits = state = message = "";
    busy = side = false;
    if (!active()) return;
    document.querySelector("dialog.confirmation[open]")?.close();
    modal.close();
    modal.replaceChildren();
    modal.back = modal.remove = null;
  }
  function leave() {
    if (!items) lock();
  }
  function back() {
    if (modal.open) {
      modal.close();
      modal.replaceChildren();
      return true;
    }
    if (first && !busy) {
      lock();
      render();
      return true;
    }
    leave();
    return false;
  }
  function screen() {
    if (items) return dashboard();
    let saved;
    try {
      saved = !!localStorage.getItem(storage);
    } catch {
      return "<section>Enable local storage to use net worth.</section>";
    }
    if (!crypto.subtle)
      return "<section>Secure storage is unavailable in this browser.</section>";
    const title =
      state === "success"
        ? "Unlocked"
        : saved
          ? "Enter your PIN"
          : first
            ? "Confirm your PIN"
            : "Create a PIN";
    return `<div class="pinpanel ${state}">
   <div class="security">${icon(ShieldCheck)} PRIVATE NET WORTH</div>
   <div class="seal">${icon(state === "success" ? LockKeyholeOpen : state === "wrong" ? ShieldAlert : LockKeyhole)}</div>
   <h1>${title}</h1>
   <p role="status">${message || (saved ? "Unlock your assets and liabilities." : first ? "Enter the same four digits again." : "Choose four digits to protect your balances.")}</p>
   <div class="dots">${[0, 1, 2, 3].map((i) => `<i class="${i < digits.length ? "filled" : ""}"></i>`).join("")}</div>
   <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => action(n, n)).join("")}
   ${first ? action("restart", icon(ArrowLeft), "", "Start over") : "<span></span>"}${action(0, 0)}${action("erase", icon(Delete), "", "Erase digit")}</div>
   <small>${saved ? "Locks when you minimise or close My CA." : "Keep this PIN safe. It cannot be recovered."}</small></div>`;
  }
  async function type(n) {
    if (busy) return;
    state = message = "";
    if (n === "restart") {
      first = digits = "";
      render();
      return;
    }
    digits = n === "erase" ? digits.slice(0, -1) : digits + n;
    if (digits.length < 4) {
      render();
      return;
    }
    const version = epoch;
    busy = true;
    try {
      const saved = JSON.parse(localStorage.getItem(storage));
      if (!saved && !first) {
        first = digits;
        digits = "";
        render();
        return;
      }
      if (!saved && digits !== first) {
        digits = "";
        state = "wrong";
        message = "PINs differ. Repeat your first PIN.";
        render();
        return;
      }
      const until = Number(localStorage.getItem(storage + "-wait"));
      if (until > Date.now()) {
        digits = "";
        message =
          "Try again in " +
          Math.ceil((until - Date.now()) / 1000) +
          " seconds.";
        render();
        return;
      }
      message = saved ? "Checking PIN…" : "Securing your balances…";
      render();
      const seed = saved?.salt || random(16);
      const candidate = await derive(digits, seed);
      if (version !== epoch) return;
      let data = defaults;
      if (saved) {
        try {
          const plain = await crypto.subtle.decrypt(
            { name: "AES-GCM", iv: new Uint8Array(saved.iv) },
            candidate,
            new Uint8Array(saved.data),
          );
          data = JSON.parse(new TextDecoder().decode(plain));
        } catch {
          if (version !== epoch) return;
          const fails = Number(localStorage.getItem(storage + "-fails")) + 1;
          localStorage.setItem(storage + "-fails", fails);
          if (fails >= 5)
            localStorage.setItem(storage + "-wait", Date.now() + 30000);
          digits = "";
          state = "wrong";
          message =
            fails >= 5
              ? "Too many attempts. Wait 30 seconds."
              : "Incorrect PIN. Try again.";
          render();
          return;
        }
      } else {
        const record = await seal(candidate, seed, data);
        if (version !== epoch) return;
        localStorage.setItem(storage, record);
      }
      if (version !== epoch) return;
      localStorage.removeItem(storage + "-fails");
      localStorage.removeItem(storage + "-wait");
      state = "success";
      message = "Your balances are ready.";
      first = digits = "";
      render();
      await new Promise((r) => setTimeout(r, 550));
      if (version !== epoch) return;
      key = candidate;
      salt = seed;
      items = data;
      render();
      window.scrollTo(0, 0);
    } catch {
      if (version === epoch) {
        digits = "";
        state = "wrong";
        message = "Unable to access encrypted storage.";
        render();
      }
    } finally {
      if (version === epoch) busy = false;
    }
  }
  function dashboard() {
    const sum = (debt) =>
      items.reduce((s, x) => s + (x.debt === debt ? x.value : 0), 0);
    const assets = sum(false),
      debts = sum(true),
      total = side ? debts : assets;
    const rows = items
      .map((x, id) => ({ ...x, id }))
      .filter((x) => x.debt === side)
      .sort((a, b) => b.value - a.value);
    let offset = 0;
    const stops = rows
      .filter((x) => x.value)
      .map(
        (x) =>
          palette[x.id % palette.length] +
          " " +
          offset +
          "% " +
          (offset += (x.value / total) * 100) +
          "%",
      )
      .join(",");
    return `<div class="worth"><div class="between"><h1>Net worth</h1>${action("lock", icon(LockKeyhole) + "Lock", "locknow")}</div>
   <article><span>Total net worth</span><h1>${money(assets - debts)}</h1><div class="sums"><div>Assets<b>${money(assets)}</b></div><div>Liabilities<b>${money(debts)}</b></div></div></article>
   <div class="tabs">${action("assets", "Assets", side ? "" : "selected")}${action("debts", "Liabilities", side ? "selected" : "")}</div>
   <section><div class="between"><h2>${side ? "Liability" : "Asset"} breakdown</h2>${action("new", icon(Plus) + "Add", "primary")}</div>
   <div class="ring" style="background:conic-gradient(${stops || "#e9eeee 0% 100%"})"><div><small>${side ? "Owed" : "Owned"}</small><b>${money(total)}</b></div></div>
   <p>${total ? "Tap a category to update its balance." : "Enter current balances to see your allocation."}</p>
   ${rows
     .map((x) => {
       const pct = total ? (x.value / total) * 100 : 0;
       return action(
         "edit" + x.id,
         catBadge(x) +
           `<div class="share">${esc(x.name)}<div><span style="width:${pct}%;background:${palette[x.id % palette.length]}"></span></div></div><div>${money(x.value)}<small>${+pct.toFixed(1)}%</small></div>` +
           icon(ChevronRight),
         "row",
       );
     })
     .join(
       "",
     )}</section><p>Balances are entered manually and kept separate from transactions.</p></div>`;
  }
  async function save(next) {
    if (busy) return;
    busy = true;
    const version = epoch;
    try {
      const record = await seal(key, salt, next);
      if (version !== epoch) return;
      localStorage.setItem(storage, record);
      items = next;
      modal.close();
      modal.replaceChildren();
      render();
    } catch {
      if (version === epoch)
        modal.querySelector("p").textContent =
          "Could not save. Check device storage.";
    } finally {
      if (version === epoch) busy = false;
    }
  }
  function edit(id) {
    const row = items[id] || {
      name: "",
      icon: side ? 18 : 9,
      value: 0,
      debt: side,
    };
    popup(
      (items[id] ? "Edit " : "Add ") + (side ? "liability" : "asset"),
      `<label>Category name<input autocomplete="off" required maxlength="32" name="titleText" value="${esc(row.name)}"></label>
   <label>Current balance (₹)<input autocomplete="off" required name="amount" type="number" min="0" step=".01" max="99999999999" inputmode="decimal" placeholder="0.00" value="${row.value ? row.value / 100 : ""}"></label>
   <div class="choices">${symbols.map((i) => `<label><input type="radio" aria-label="Icon ${i}" name="assetIcon" value="${i}" ${row.icon === i ? "checked" : ""}>${catBadge({ icon: i })}</label>`).join("")}</div>
   <p role="alert"></p>${items[id] ? action("remove", icon(Trash2) + "Delete category", "danger") : ""}`,
      "Save balance",
    );
    modal.back = () => modal.replaceChildren();
    const form = modal.querySelector("form");
    form.onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(form),
        name = f.get("titleText").trim();
      if (
        !name ||
        items.some(
          (x, i) =>
            i !== id &&
            x.debt === side &&
            x.name.toLowerCase() === name.toLowerCase(),
        )
      ) {
        form.querySelector("p").textContent = "Choose a unique name.";
        return;
      }
      const next = items.slice();
      next[id] = {
        name,
        icon: +f.get("assetIcon"),
        value: Math.round(+f.get("amount") * 100),
        debt: side,
      };
      save(next);
    };
    form
      .querySelector("[data-v=remove]")
      ?.addEventListener("click", () =>
        confirmDelete(
          "Delete category?",
          "This will remove " +
            esc(row.name) +
            " and its balance from net worth.",
          () => save(items.filter((_, i) => i !== id)),
        ),
      );
  }
  document.addEventListener("click", (e) => {
    const id = e.target.closest("[data-v]")?.dataset.v;
    if (!active() || !id || busy) return;
    if (!items) return type(id);
    if (id === "lock") lock();
    else if (id === "new") return edit(items.length);
    else if (id.startsWith("edit")) return edit(+id.slice(4));
    else if (id === "assets" || id === "debts") side = id === "debts";
    else return;
    render();
  });
  document.addEventListener("keydown", (e) => {
    if (!active() || items || busy) return;
    if (/^\d$/.test(e.key) || e.key === "Backspace") {
      e.preventDefault();
      type(e.key === "Backspace" ? "erase" : e.key);
    }
  });
  return { screen, lock, leave, back };
}
