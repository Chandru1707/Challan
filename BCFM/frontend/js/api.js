/* API helper module for Bank Challan Filling Machine
 * - When running on Flask (localhost / Render / Raspberry Pi), calls real REST APIs (/api/...).
 * - When hosted as a static site (e.g. GitHub Pages *.github.io), seamlessly falls back to a
 *   browser localStorage store so every feature still works without 404 errors.
 */

const IS_STATIC_HOST = /\.github\.io$/i.test(window.location.hostname || "");

const StaticStore = (() => {
  const KEY = "bcfm_static_db_v1";
  const SESSION_KEY = "bcfm_static_admin_session";
  const DENOMS = [500, 200, 100, 50, 20, 10];

  function fmtINR(num) {
    const val = Number(num || 0);
    return "₹ " + val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function nowParts() {
    const d = new Date();
    const pad = (x) => String(x).padStart(2, "0");
    const date_display = `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
    const time_display = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
    const created_at = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    const dateTag = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    return { date_display, time_display, created_at, dateTag };
  }

  function toWords(amount) {
    const n = Math.floor(Number(amount || 0));
    if (!n) return "Zero Rupees Only";
    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
      "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const two = (x) => x < 20 ? ones[x] : `${tens[Math.floor(x / 10)]} ${ones[x % 10]}`.trim();
    const three = (x) => {
      const h = Math.floor(x / 100), r = x % 100;
      return `${h ? ones[h] + " Hundred " : ""}${r ? two(r) : ""}`.trim();
    };
    let rem = n;
    const parts = [];
    const cr = Math.floor(rem / 10000000); rem %= 10000000;
    const lk = Math.floor(rem / 100000); rem %= 100000;
    const th = Math.floor(rem / 1000); rem %= 1000;
    if (cr) parts.push(`${three(cr)} Crore`);
    if (lk) parts.push(`${two(lk)} Lakh`);
    if (th) parts.push(`${two(th)} Thousand`);
    if (rem) parts.push(three(rem));
    return `${parts.join(" ")} Rupee${n === 1 ? "" : "s"} Only`;
  }

  function seedDB() {
    const t = nowParts();
    return {
      nextAccId: 6,
      nextChallanId: 3,
      nextLogId: 2,
      settings: {
        bank_name: "State Bank Self-Service",
        bank_tagline: "Automated Challan System",
        default_branch: "Main Branch, Chennai",
        default_ifsc: "SBIN0001234",
      },
      accounts: [
        { id: 1, account_no: "1234567890", barcode: "BC1234567890", holder_name: "Arun Kumar S", branch_name: "Main Branch, Chennai", ifsc_code: "SBIN0001234", account_type: "Savings", mobile: "9840123456", balance: 45000.00, status: "Active" },
        { id: 2, account_no: "2045891234", barcode: "BC2045891234", holder_name: "Priya Dharshini M", branch_name: "T. Nagar Branch, Chennai", ifsc_code: "SBIN0002045", account_type: "Savings", mobile: "9444234567", balance: 82500.50, status: "Active" },
        { id: 3, account_no: "3089124567", barcode: "BC3089124567", holder_name: "Karthik Raj R", branch_name: "Adyar Branch, Chennai", ifsc_code: "SBIN0003089", account_type: "Current", mobile: "9790345678", balance: 150000.00, status: "Active" },
        { id: 4, account_no: "4123567891", barcode: "BC4123567891", holder_name: "Meena Lakshmi V", branch_name: "Anna Nagar Branch", ifsc_code: "SBIN0004123", account_type: "Savings", mobile: "9940456789", balance: 12750.00, status: "Active" },
        { id: 5, account_no: "5234678912", barcode: "BC5234678912", holder_name: "Vigneshwaran P", branch_name: "Velachery Branch", ifsc_code: "SBIN0005234", account_type: "Salary", mobile: "9884567890", balance: 64300.00, status: "Active" },
      ],
      challans: [
        {
          id: 1, challan_no: `CHL-${t.dateTag}-0001`, account_id: 1, account_no: "1234567890", holder_name: "Arun Kumar S",
          transaction_type: "Deposit", amount: 5000, amount_in_words: "Five Thousand Rupees Only",
          denominations: { "500": 10, "200": 0, "100": 0, "50": 0, "20": 0, "10": 0 },
          balance_before: 40000, balance_after: 45000, branch_name: "Main Branch, Chennai", ifsc_code: "SBIN0001234",
          status: "Submitted", print_count: 1, created_at: t.created_at, date_display: t.date_display, time_display: t.time_display,
        },
        {
          id: 2, challan_no: `CHL-${t.dateTag}-0002`, account_id: 2, account_no: "2045891234", holder_name: "Priya Dharshini M",
          transaction_type: "Withdrawal", amount: 2000, amount_in_words: "Two Thousand Rupees Only",
          denominations: null,
          balance_before: 84500.5, balance_after: 82500.5, branch_name: "T. Nagar Branch, Chennai", ifsc_code: "SBIN0002045",
          status: "Printed", print_count: 1, created_at: t.created_at, date_display: t.date_display, time_display: t.time_display,
        },
      ],
      logs: [
        { id: 1, event_type: "SYSTEM_BOOT", source: "github_pages", message: "Running in static browser mode (for Python + MySQL backend, deploy on Render/Raspberry Pi).", created_at: t.created_at },
      ],
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const fresh = seedDB();
    save(fresh);
    return fresh;
  }

  function save(db) {
    localStorage.setItem(KEY, JSON.stringify(db));
  }

  function addLog(db, event_type, message, source = "machine") {
    const t = nowParts();
    db.logs.unshift({ id: db.nextLogId++, event_type, source, message, created_at: t.created_at });
    if (db.logs.length > 100) db.logs.length = 100;
  }

  function serAcc(a) {
    return { ...a, balance_formatted: fmtINR(a.balance) };
  }

  function serChallan(c) {
    return {
      ...c,
      amount_formatted: fmtINR(c.amount),
      balance_after_formatted: fmtINR(c.balance_after),
    };
  }

  function httpErr(message, status = 400) {
    const err = new Error(message);
    err.status = status;
    return err;
  }

  function requireAdmin() {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) throw httpErr("Admin login required.", 401);
    return JSON.parse(raw);
  }

  return {
    exportCsv() {
      requireAdmin();
      const db = load();
      const header = ["Challan No", "Account No", "Holder Name", "Type", "Amount", "Balance Before", "Balance After", "Branch", "IFSC", "Status", "Created At"];
      const rows = db.challans.map((c) => [
        c.challan_no, c.account_no, `"${(c.holder_name || "").replace(/"/g, '""')}"`, c.transaction_type,
        Number(c.amount).toFixed(2), Number(c.balance_before).toFixed(2), Number(c.balance_after).toFixed(2),
        `"${(c.branch_name || "").replace(/"/g, '""')}"`, c.ifsc_code, c.status, c.created_at,
      ].join(","));
      return [header.join(","), ...rows].join("\n");
    },

    async handle(path, options = {}) {
      const method = (options.method || "GET").toUpperCase();
      const body = options.body ? JSON.parse(options.body) : {};
      const [route, qs = ""] = path.split("?");
      const params = new URLSearchParams(qs);
      const db = load();

      if (route === "/api/health") {
        return {
          status: "ok",
          bank_name: db.settings.bank_name,
          bank_tagline: db.settings.bank_tagline,
          default_branch: db.settings.default_branch,
          default_ifsc: db.settings.default_ifsc,
          limits: { min_amount: 1, max_amount: 200000 },
          database: {
            engine: "browser_local_storage",
            engine_label: "Browser Demo Storage (GitHub Pages)",
            mysql_driver_installed: false,
            mysql_target: "Deploy BCFM on Render.com for Python + MySQL/SQLite",
            note: "GitHub Pages hosts static files only. Data is saved in this browser.",
            schema_file: "database/schema.sql",
          },
          hardware: {
            barcode_scanner: { status: "Ready (USB HID / Simulator)", port: "/dev/ttyACM0" },
            thermal_printer: { status: "Browser Print Preview", device: "/dev/usb/lp0" },
          },
        };
      }

      if (route === "/api/admin/me") {
        const admin = requireAdmin();
        return { authenticated: true, admin };
      }

      if (route === "/api/admin/login" && method === "POST") {
        const u = String(body.username || "").trim();
        const p = String(body.password || "");
        if (u === "admin" && p === "admin123") {
          const admin = { id: 1, username: "admin", full_name: "Bank Branch Manager", role: "admin" };
          sessionStorage.setItem(SESSION_KEY, JSON.stringify(admin));
          addLog(db, "ADMIN_LOGIN", "Admin 'admin' logged in.", "admin");
          save(db);
          return { admin, message: "Login successful." };
        }
        throw httpErr("Invalid username or password.", 401);
      }

      if (route === "/api/admin/logout" && method === "POST") {
        sessionStorage.removeItem(SESSION_KEY);
        return { message: "Logged out successfully." };
      }

      if (route === "/api/accounts/demo") {
        return { accounts: db.accounts.filter((a) => a.status === "Active").map(serAcc) };
      }

      if (route === "/api/accounts/lookup") {
        const code = String(params.get("code") || "").trim().toUpperCase();
        const acc = db.accounts.find((a) => a.barcode.toUpperCase() === code || a.account_no === code);
        if (!acc) throw httpErr(`No customer account found for '${code}'.`, 404);
        if (acc.status !== "Active") throw httpErr(`Account ${acc.account_no} is currently ${acc.status}.`, 403);
        addLog(db, "SCAN_OK", `Passbook scanned: ${code} -> A/C ${acc.account_no}`, "barcode_scanner");
        save(db);
        return { found: true, account: serAcc(acc) };
      }

      if (route === "/api/accounts" && method === "GET") {
        requireAdmin();
        const q = (params.get("search") || "").trim().toLowerCase();
        const list = q
          ? db.accounts.filter((a) =>
              a.account_no.includes(q) || a.barcode.toLowerCase().includes(q) ||
              a.holder_name.toLowerCase().includes(q) || a.branch_name.toLowerCase().includes(q)
            )
          : db.accounts;
        return { accounts: list.map(serAcc) };
      }

      if (route === "/api/accounts" && method === "POST") {
        requireAdmin();
        const account_no = String(body.account_no || "").replace(/\s+/g, "");
        if (!/^\d{8,20}$/.test(account_no)) throw httpErr("Account number must be 8 to 20 digits.");
        const barcode = String(body.barcode || "").trim().toUpperCase() || `BC${account_no}`;
        if (db.accounts.some((a) => a.account_no === account_no || a.barcode.toUpperCase() === barcode)) {
          throw httpErr("An account with this Account No or Barcode already exists.", 409);
        }
        const acc = {
          id: db.nextAccId++,
          account_no,
          barcode,
          holder_name: String(body.holder_name || "").trim(),
          branch_name: String(body.branch_name || db.settings.default_branch).trim(),
          ifsc_code: String(body.ifsc_code || db.settings.default_ifsc).trim().toUpperCase(),
          account_type: body.account_type || "Savings",
          mobile: String(body.mobile || "").replace(/\D/g, ""),
          balance: Math.max(0, Number(body.balance || 0)),
          status: "Active",
        };
        db.accounts.push(acc);
        addLog(db, "ACCOUNT_CREATED", `Added account ${acc.account_no} (${acc.holder_name}).`, "admin");
        save(db);
        return { account: serAcc(acc), message: "Account created successfully." };
      }

      const accMatch = route.match(/^\/api\/accounts\/(\d+)$/);
      if (accMatch && method === "PUT") {
        requireAdmin();
        const id = Number(accMatch[1]);
        const idx = db.accounts.findIndex((a) => a.id === id);
        if (idx === -1) throw httpErr("Account not found.", 404);
        const cur = db.accounts[idx];
        const updated = {
          ...cur,
          account_no: String(body.account_no || cur.account_no).trim(),
          barcode: String(body.barcode || cur.barcode).trim().toUpperCase(),
          holder_name: String(body.holder_name || cur.holder_name).trim(),
          branch_name: String(body.branch_name || cur.branch_name).trim(),
          ifsc_code: String(body.ifsc_code || cur.ifsc_code).trim().toUpperCase(),
          account_type: body.account_type || cur.account_type,
          mobile: String(body.mobile || cur.mobile).replace(/\D/g, ""),
          balance: Math.max(0, Number(body.balance ?? cur.balance)),
          status: body.status || cur.status,
        };
        db.accounts[idx] = updated;
        addLog(db, "ACCOUNT_UPDATED", `Updated account ${updated.account_no}.`, "admin");
        save(db);
        return { account: serAcc(updated), message: "Account updated." };
      }

      if (accMatch && method === "DELETE") {
        requireAdmin();
        const id = Number(accMatch[1]);
        const idx = db.accounts.findIndex((a) => a.id === id);
        if (idx === -1) throw httpErr("Account not found.", 404);
        if (db.challans.some((c) => c.account_id === id)) {
          throw httpErr("Cannot delete an account that already has challan history.", 409);
        }
        const [removed] = db.accounts.splice(idx, 1);
        addLog(db, "ACCOUNT_DELETED", `Deleted account ${removed.account_no}.`, "admin");
        save(db);
        return { message: "Account deleted." };
      }

      if (route === "/api/challans" && method === "GET") {
        requireAdmin();
        const t = params.get("type") || "";
        const q = (params.get("search") || "").trim().toLowerCase();
        const list = db.challans.filter((c) => {
          if (t && c.transaction_type !== t) return false;
          if (q && !(c.challan_no.toLowerCase().includes(q) || c.account_no.includes(q) || c.holder_name.toLowerCase().includes(q))) return false;
          return true;
        });
        return { challans: list.map(serChallan) };
      }

      if (route === "/api/challans" && method === "POST") {
        const code = String(body.account_no || body.barcode || "").trim().toUpperCase();
        const acc = db.accounts.find((a) => a.account_no === code || a.barcode.toUpperCase() === code);
        if (!acc) throw httpErr("Account not found.", 404);
        if (acc.status !== "Active") throw httpErr(`Account is ${acc.status}.`, 403);
        const type = body.transaction_type === "Withdrawal" ? "Withdrawal" : "Deposit";
        const amount = Number(body.amount || 0);
        if (amount < 1 || amount > 200000) throw httpErr("Amount must be between ₹ 1 and ₹ 2,00,000.");
        if (type === "Withdrawal" && amount > acc.balance) {
          throw httpErr(`Insufficient balance! Available balance is ${fmtINR(acc.balance)}.`);
        }
        const before = acc.balance;
        const after = type === "Deposit" ? before + amount : before - amount;
        acc.balance = Math.round(after * 100) / 100;
        const t = nowParts();
        const seq = String(db.nextChallanId).padStart(4, "0");
        const ch = {
          id: db.nextChallanId++,
          challan_no: `CHL-${t.dateTag}-${seq}`,
          account_id: acc.id,
          account_no: acc.account_no,
          holder_name: acc.holder_name,
          transaction_type: type,
          amount,
          amount_in_words: toWords(amount),
          denominations: type === "Deposit" ? body.denominations || null : null,
          balance_before: before,
          balance_after: acc.balance,
          branch_name: acc.branch_name,
          ifsc_code: acc.ifsc_code,
          status: "Generated",
          print_count: 0,
          created_at: t.created_at,
          date_display: t.date_display,
          time_display: t.time_display,
        };
        db.challans.unshift(ch);
        addLog(db, "CHALLAN_CREATED", `${ch.challan_no}: ${type} ${fmtINR(amount)} for A/C ${acc.account_no}`);
        save(db);
        return { challan: serChallan(ch), message: "Challan Generated Successfully!" };
      }

      const chPrint = route.match(/^\/api\/challans\/([^/]+)\/print$/);
      if (chPrint && method === "POST") {
        const cno = decodeURIComponent(chPrint[1]).toUpperCase();
        const ch = db.challans.find((c) => c.challan_no === cno);
        if (!ch) throw httpErr("Challan not found.", 404);
        ch.print_count += 1;
        if (ch.status !== "Submitted") ch.status = "Printed";
        save(db);
        return {
          challan: serChallan(ch),
          printer: { printed: true, mode: "browser_print", saved_file: "Browser Print", message: "Receipt ready for browser printing." },
        };
      }

      const chSubmit = route.match(/^\/api\/challans\/([^/]+)\/submit$/);
      if (chSubmit && method === "POST") {
        const cno = decodeURIComponent(chSubmit[1]).toUpperCase();
        const ch = db.challans.find((c) => c.challan_no === cno);
        if (!ch) throw httpErr("Challan not found.", 404);
        ch.status = "Submitted";
        addLog(db, "CHALLAN_SUBMITTED", `${ch.challan_no} submitted to bank.`);
        save(db);
        return { challan: serChallan(ch), message: "Challan submitted to bank counter!" };
      }

      const chOne = route.match(/^\/api\/challans\/([^/]+)$/);
      if (chOne && method === "GET") {
        const cno = decodeURIComponent(chOne[1]).toUpperCase();
        const ch = db.challans.find((c) => c.challan_no === cno);
        if (!ch) throw httpErr("Challan not found.", 404);
        return { challan: serChallan(ch) };
      }
      if (chOne && method === "DELETE") {
        requireAdmin();
        const cno = decodeURIComponent(chOne[1]).toUpperCase();
        const idx = db.challans.findIndex((c) => c.challan_no === cno);
        if (idx === -1) throw httpErr("Challan not found.", 404);
        db.challans.splice(idx, 1);
        addLog(db, "CHALLAN_DELETED", `Admin deleted challan ${cno}.`, "admin");
        save(db);
        return { message: `Challan ${cno} deleted.` };
      }

      if (route === "/api/stats") {
        requireAdmin();
        const dep = db.challans.filter((c) => c.transaction_type === "Deposit").reduce((s, c) => s + Number(c.amount), 0);
        const wth = db.challans.filter((c) => c.transaction_type === "Withdrawal").reduce((s, c) => s + Number(c.amount), 0);
        return {
          total_accounts: db.accounts.length,
          total_challans: db.challans.length,
          total_deposits: dep,
          total_deposits_formatted: fmtINR(dep),
          total_withdrawals: wth,
          total_withdrawals_formatted: fmtINR(wth),
          database: {
            engine: "browser_local_storage",
            engine_label: "Browser Demo Storage (GitHub Pages)",
            mysql_driver_installed: false,
            mysql_target: "Deploy BCFM on Render.com for Python + MySQL/SQLite",
            note: "GitHub Pages runs static HTML/CSS/JS only. Data persists in this browser.",
            schema_file: "database/schema.sql",
          },
          hardware: {
            barcode_scanner: { status: "Ready (USB HID / Simulator)", port: "/dev/ttyACM0" },
            thermal_printer: { status: "Browser Print Preview", device: "/dev/usb/lp0" },
          },
          recent_logs: db.logs.slice(0, 12),
        };
      }

      if (route === "/api/logs" && method === "DELETE") {
        requireAdmin();
        db.logs = [];
        save(db);
        return { message: "All logs cleared." };
      }

      const logDel = route.match(/^\/api\/logs\/(\d+)$/);
      if (logDel && method === "DELETE") {
        requireAdmin();
        const id = Number(logDel[1]);
        db.logs = db.logs.filter((l) => l.id !== id);
        save(db);
        return { message: "Log deleted." };
      }

      if (route === "/api/settings" && method === "GET") {
        requireAdmin();
        return { settings: { ...db.settings } };
      }

      if (route === "/api/settings" && method === "PUT") {
        requireAdmin();
        const name = String(body.bank_name || "").trim();
        if (name.length < 2) throw httpErr("Bank name must be at least 2 characters.");
        db.settings = {
          bank_name: name,
          bank_tagline: String(body.bank_tagline || "Automated Challan System").trim(),
          default_branch: String(body.default_branch || db.settings.default_branch).trim(),
          default_ifsc: String(body.default_ifsc || db.settings.default_ifsc).trim().toUpperCase(),
        };
        addLog(db, "SETTINGS_UPDATED", `Bank name updated to '${name}'.`, "admin");
        save(db);
        return { settings: { ...db.settings }, message: "Bank settings saved!" };
      }

      throw httpErr(`Endpoint not found: ${route}`, 404);
    },
  };
})();

const API = {
  isStatic: IS_STATIC_HOST,

  async request(url, options = {}) {
    if (IS_STATIC_HOST) {
      return StaticStore.handle(url, options);
    }
    const config = {
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      ...options,
    };
    const res = await fetch(url, config);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  },

  exportCsvStatic() {
    return StaticStore.exportCsv();
  },

  adminMe() { return this.request("/api/admin/me"); },
  adminLogin(username, password) {
    return this.request("/api/admin/login", { method: "POST", body: JSON.stringify({ username, password }) });
  },
  adminLogout() { return this.request("/api/admin/logout", { method: "POST" }); },
  listDemoAccounts() { return this.request("/api/accounts/demo"); },
  health() { return this.request("/api/health"); },
  stats() { return this.request("/api/stats"); },
  listAccounts(search = "") {
    return this.request(search ? `/api/accounts?search=${encodeURIComponent(search)}` : "/api/accounts");
  },
  lookupAccount(code) { return this.request(`/api/accounts/lookup?code=${encodeURIComponent(code)}`); },
  createAccount(payload) {
    return this.request("/api/accounts", { method: "POST", body: JSON.stringify(payload) });
  },
  updateAccount(id, payload) {
    return this.request(`/api/accounts/${id}`, { method: "PUT", body: JSON.stringify(payload) });
  },
  deleteAccount(id) { return this.request(`/api/accounts/${id}`, { method: "DELETE" }); },
  listChallans(type = "", search = "") {
    const p = new URLSearchParams();
    if (type) p.set("type", type);
    if (search) p.set("search", search);
    return this.request(p.toString() ? `/api/challans?${p.toString()}` : "/api/challans");
  },
  getChallan(challanNo) { return this.request(`/api/challans/${encodeURIComponent(challanNo)}`); },
  deleteChallan(challanNo) { return this.request(`/api/challans/${encodeURIComponent(challanNo)}`, { method: "DELETE" }); },
  deleteLog(logId) { return this.request(`/api/logs/${logId}`, { method: "DELETE" }); },
  clearLogs() { return this.request("/api/logs", { method: "DELETE" }); },
  getSettings() { return this.request("/api/settings"); },
  updateSettings(payload) {
    return this.request("/api/settings", { method: "PUT", body: JSON.stringify(payload) });
  },
  createChallan(payload) {
    return this.request("/api/challans", { method: "POST", body: JSON.stringify(payload) });
  },
  printChallan(challanNo) {
    return this.request(`/api/challans/${encodeURIComponent(challanNo)}/print`, { method: "POST" });
  },
  submitChallan(challanNo) {
    return this.request(`/api/challans/${encodeURIComponent(challanNo)}/submit`, { method: "POST" });
  },
};
