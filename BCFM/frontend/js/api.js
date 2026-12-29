/* API helper module for Bank Challan Filling Machine
 * Priority order:
 *   1. Supabase Cloud PostgreSQL (when SUPABASE_URL & SUPABASE_ANON_KEY are filled in below)
 *      -> Real cross-device sync across phones, PCs, browsers & refreshes!
 *   2. Flask REST API (when deployed with Python backend, or API_BASE_URL is set)
 *   3. Hardened browser localStorage demo store (fallback on GitHub Pages with no backend keys)
 */

// === FILL THESE 2 VALUES FROM: Supabase -> Project Settings -> API ===
// IMPORTANT: Use the "anon" / "publishable" PUBLIC key ONLY. NEVER put the "service_role" key here!
const SUPABASE_URL = "https://vgenqofkjbrngjsedfyf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_xivu5a0pAo4I13FKs7PFdg_Isz2zzu0";
const ADMIN_EMAIL_DOMAIN = "bcfm.local"; // fallback domain for other short usernames
const ADMIN_USERNAME_MAP = {
  admin: "chandruae1707@gmail.com",
  chandru: "chandruae1707@gmail.com",
};

// Optional: if using Flask backend on Render/Railway instead of Supabase:
const API_BASE_URL = ""; // e.g. "https://your-backend.onrender.com"

const HAS_SUPABASE = Boolean(SUPABASE_URL.trim() && SUPABASE_ANON_KEY.trim());
const IS_STATIC_HOST =
  !HAS_SUPABASE &&
  !API_BASE_URL &&
  (/\.github\.io$/i.test(window.location.hostname || "") ||
    window.location.protocol === "file:");

// Shared helpers
function fmtINR(num) {
  const val = Number(num || 0);
  return (
    "₹ " +
    val.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

function nowParts() {
  const d = new Date();
  const pad = (x) => String(x).padStart(2, "0");
  const date_display = `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
  const time_display = d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const created_at = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  const dateTag = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  return { date_display, time_display, created_at, dateTag };
}

function formatTimestamp(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  const pad = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function toWords(amount) {
  const n = Math.floor(Number(amount || 0));
  if (!n) return "Zero Rupees Only";
  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
  ];
  const two = (x) => (x < 20 ? ones[x] : `${tens[Math.floor(x / 10)]} ${ones[x % 10]}`.trim());
  const three = (x) => {
    const h = Math.floor(x / 100);
    const r = x % 100;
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

function httpErr(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function serAcc(a) {
  return { ...a, balance: Number(a.balance || 0), balance_formatted: fmtINR(a.balance) };
}

function serChallan(c) {
  return {
    ...c,
    amount: Number(c.amount || 0),
    balance_before: Number(c.balance_before || 0),
    balance_after: Number(c.balance_after || 0),
    created_at: formatTimestamp(c.created_at),
    amount_formatted: fmtINR(c.amount),
    balance_after_formatted: fmtINR(c.balance_after),
  };
}

function buildCsv(challans) {
  const header = [
    "Challan No", "Account No", "Holder Name", "Type", "Amount",
    "Balance Before", "Balance After", "Branch", "IFSC", "Status", "Created At",
  ];
  const rows = (challans || []).map((c) =>
    [
      c.challan_no,
      c.account_no,
      `"${(c.holder_name || "").replace(/"/g, '""')}"`,
      c.transaction_type,
      Number(c.amount).toFixed(2),
      Number(c.balance_before).toFixed(2),
      Number(c.balance_after).toFixed(2),
      `"${(c.branch_name || "").replace(/"/g, '""')}"`,
      c.ifsc_code,
      c.status,
      c.created_at,
    ].join(",")
  );
  return [header.join(","), ...rows].join("\n");
}

// =========================================================================
// 1. SUPABASE CLOUD STORE (Real-time cross-device persistence)
// =========================================================================
const SupabaseStore = (() => {
  const BASE = SUPABASE_URL.trim().replace(/\/+$/, "");
  const AUTH_KEY = "bcfm_supabase_auth_v1";
  let lastChallans = [];

  function readAuth() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function writeAuth(auth) {
    try {
      if (auth) localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
      else localStorage.removeItem(AUTH_KEY);
    } catch (_) {}
  }

  function formatAdmin(user) {
    const email = user?.email || "";
    return {
      id: user?.id || 1,
      username: email.split("@")[0] || "admin",
      full_name: user?.user_metadata?.full_name || "Bank Branch Manager",
      role: "admin",
      email,
    };
  }

  function headers(useAuth = false, extra = {}) {
    const key = SUPABASE_ANON_KEY.trim();
    const h = {
      apikey: key,
      "Content-Type": "application/json",
      ...extra,
    };
    const auth = readAuth();
    if (useAuth && auth?.access_token) {
      h.Authorization = `Bearer ${auth.access_token}`;
    } else if (!key.startsWith("sb_publishable_")) {
      // Legacy JWT anon key uses Bearer header; new sb_publishable_ keys only use apikey header
      h.Authorization = `Bearer ${key}`;
    }
    return h;
  }

  async function refreshTokenIfNeeded() {
    const auth = readAuth();
    if (!auth?.refresh_token) return false;
    const res = await fetch(`${BASE}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY.trim(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: auth.refresh_token }),
    });
    if (!res.ok) {
      writeAuth(null);
      return false;
    }
    const data = await res.json();
    writeAuth({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (data.expires_in || 3600) * 1000,
      user: data.user,
    });
    return true;
  }

  async function sbFetch(path, { method = "GET", body, useAuth = false, prefer } = {}, retried = false) {
    const auth = readAuth();
    if (useAuth && !auth?.access_token) {
      throw httpErr("Admin login required.", 401);
    }
    if (useAuth && auth?.expires_at && Date.now() > auth.expires_at - 30000 && !retried) {
      await refreshTokenIfNeeded();
    }

    const extra = prefer ? { Prefer: prefer } : {};
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers: headers(useAuth, extra),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (res.status === 401 && useAuth && !retried) {
      const ok = await refreshTokenIfNeeded();
      if (ok) return sbFetch(path, { method, body, useAuth, prefer }, true);
      writeAuth(null);
      throw httpErr("Session expired. Please log in again.", 401);
    }

    const text = await res.text();
    const data = text ? (() => { try { return JSON.parse(text); } catch (_) { return {}; } })() : null;

    if (!res.ok) {
      const msg =
        (data && (data.msg || data.message || data.error_description || data.error)) ||
        `Request failed (${res.status})`;
      const status =
        data?.code === "P0002" ? 404 :
        data?.code === "23505" ? 409 :
        data?.code === "23503" ? 409 :
        res.status;
      if (data?.code === "23505") {
        throw httpErr("An account with this Account No or Barcode already exists.", 409);
      }
      if (data?.code === "23503") {
        throw httpErr("Cannot delete an account that already has challan history.", 409);
      }
      throw httpErr(msg, status);
    }
    return data;
  }

  async function addLog(event_type, message, source = "admin") {
    try {
      await sbFetch("/rest/v1/logs", {
        method: "POST",
        useAuth: true,
        body: { event_type, source, message },
      });
    } catch (_) {}
  }

  async function fetchSettings(useAuth = false) {
    const rows = await sbFetch("/rest/v1/settings?id=eq.1&select=*", { useAuth });
    return (
      rows?.[0] || {
        bank_name: "State Bank Self-Service",
        bank_tagline: "Automated Challan System",
        default_branch: "Main Branch, Chennai",
        default_ifsc: "SBIN0001234",
      }
    );
  }

  return {
    storageKey: "bcfm_supabase_sync",
    exportCsv() {
      return buildCsv(lastChallans);
    },

    async handle(path, options = {}) {
      const method = (options.method || "GET").toUpperCase();
      const body = options.body ? JSON.parse(options.body) : {};
      const [route, qs = ""] = path.split("?");
      const params = new URLSearchParams(qs);

      if (route === "/api/health") {
        const s = await fetchSettings(false);
        return {
          status: "ok",
          bank_name: s.bank_name,
          bank_tagline: s.bank_tagline,
          default_branch: s.default_branch,
          default_ifsc: s.default_ifsc,
          limits: { min_amount: 1, max_amount: 200000 },
          database: {
            engine: "supabase_postgres",
            engine_label: "Supabase PostgreSQL (Cloud Sync)",
            mysql_driver_installed: false,
            mysql_target: "Supabase Cloud PostgreSQL",
            note: "All data syncs live across every browser and device.",
            schema_file: "supabase_setup.sql",
          },
          hardware: {
            barcode_scanner: { status: "Ready (USB HID / Simulator)", port: "/dev/ttyACM0" },
            thermal_printer: { status: "Browser Print Preview", device: "/dev/usb/lp0" },
          },
        };
      }

      if (route === "/api/admin/me") {
        const user = await sbFetch("/auth/v1/user", { useAuth: true });
        return { authenticated: true, admin: formatAdmin(user) };
      }

      if (route === "/api/admin/login" && method === "POST") {
        const rawUser = String(body.username || "").trim();
        const lowerUser = rawUser.toLowerCase();
        const email = rawUser.includes("@")
          ? rawUser
          : ADMIN_USERNAME_MAP[lowerUser] || `${rawUser}@${ADMIN_EMAIL_DOMAIN}`;
        const password = String(body.password || "");
        const res = await fetch(`${BASE}/auth/v1/token?grant_type=password`, {
          method: "POST",
          headers: {
            apikey: SUPABASE_ANON_KEY.trim(),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw httpErr(data.error_description || data.msg || "Invalid username or password.", 401);
        }
        writeAuth({
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          expires_at: Date.now() + (data.expires_in || 3600) * 1000,
          user: data.user,
        });
        const admin = formatAdmin(data.user);
        await addLog("ADMIN_LOGIN", `Admin '${admin.username}' logged in.`, "admin");
        return { admin, message: "Login successful." };
      }

      if (route === "/api/admin/logout" && method === "POST") {
        try {
          await sbFetch("/auth/v1/logout", { method: "POST", useAuth: true });
        } catch (_) {}
        writeAuth(null);
        return { message: "Logged out successfully." };
      }

      if (route === "/api/accounts/demo") {
        const rows = await sbFetch("/rest/v1/accounts?status=eq.Active&order=id.asc");
        return { accounts: (rows || []).map(serAcc) };
      }

      if (route === "/api/accounts/lookup") {
        const code = String(params.get("code") || "").trim();
        const acc = await sbFetch("/rest/v1/rpc/lookup_account", {
          method: "POST",
          body: { p_code: code },
        });
        return { found: true, account: serAcc(acc) };
      }

      if (route === "/api/accounts" && method === "GET") {
        const q = (params.get("search") || "").trim().toLowerCase();
        const rows = await sbFetch("/rest/v1/accounts?order=id.asc", { useAuth: true });
        const list = q
          ? (rows || []).filter(
              (a) =>
                a.account_no.includes(q) ||
                a.barcode.toLowerCase().includes(q) ||
                a.holder_name.toLowerCase().includes(q) ||
                a.branch_name.toLowerCase().includes(q)
            )
          : rows || [];
        return { accounts: list.map(serAcc) };
      }

      if (route === "/api/accounts" && method === "POST") {
        const account_no = String(body.account_no || "").replace(/\s+/g, "");
        if (!/^\d{8,20}$/.test(account_no)) throw httpErr("Account number must be 8 to 20 digits.");
        const holder_name = String(body.holder_name || "").trim();
        if (!holder_name) throw httpErr("Account holder name is required.");
        const barcode = String(body.barcode || "").trim().toUpperCase() || `BC${account_no}`;
        const parsedBal = Number(body.balance);
        const s = await fetchSettings(true);
        const rows = await sbFetch("/rest/v1/accounts", {
          method: "POST",
          useAuth: true,
          prefer: "return=representation",
          body: {
            account_no,
            barcode,
            holder_name,
            branch_name: String(body.branch_name || s.default_branch).trim(),
            ifsc_code: String(body.ifsc_code || s.default_ifsc).trim().toUpperCase(),
            account_type: body.account_type || "Savings",
            mobile: String(body.mobile || "").replace(/\D/g, ""),
            balance: Number.isFinite(parsedBal) ? Math.max(0, parsedBal) : 0,
            status: "Active",
          },
        });
        const acc = rows[0];
        await addLog("ACCOUNT_CREATED", `Added account ${acc.account_no} (${acc.holder_name}).`, "admin");
        return { account: serAcc(acc), message: "Account created successfully." };
      }

      const accMatch = route.match(/^\/api\/accounts\/(\d+)$/);
      if (accMatch && method === "PUT") {
        const id = Number(accMatch[1]);
        const curRows = await sbFetch(`/rest/v1/accounts?id=eq.${id}&select=*`, { useAuth: true });
        if (!curRows?.length) throw httpErr("Account not found.", 404);
        const cur = curRows[0];

        const nextAccNo = String(body.account_no || cur.account_no).replace(/\s+/g, "");
        if (!/^\d{8,20}$/.test(nextAccNo)) throw httpErr("Account number must be 8 to 20 digits.");
        const hasBalance = body.balance !== "" && body.balance !== undefined && body.balance !== null;
        const parsedBal = Number(body.balance);

        const rows = await sbFetch(`/rest/v1/accounts?id=eq.${id}`, {
          method: "PATCH",
          useAuth: true,
          prefer: "return=representation",
          body: {
            account_no: nextAccNo,
            barcode: String(body.barcode || cur.barcode).trim().toUpperCase(),
            holder_name: String(body.holder_name || cur.holder_name).trim(),
            branch_name: String(body.branch_name || cur.branch_name).trim(),
            ifsc_code: String(body.ifsc_code || cur.ifsc_code).trim().toUpperCase(),
            account_type: body.account_type || cur.account_type,
            mobile: body.mobile !== undefined ? String(body.mobile).replace(/\D/g, "") : cur.mobile,
            balance: hasBalance && Number.isFinite(parsedBal) ? Math.max(0, parsedBal) : Number(cur.balance),
            status: body.status || cur.status,
          },
        });
        const updated = rows[0];
        await addLog("ACCOUNT_UPDATED", `Updated account ${updated.account_no}.`, "admin");
        return { account: serAcc(updated), message: "Account updated." };
      }

      if (accMatch && method === "DELETE") {
        const id = Number(accMatch[1]);
        const rows = await sbFetch(`/rest/v1/accounts?id=eq.${id}`, {
          method: "DELETE",
          useAuth: true,
          prefer: "return=representation",
        });
        if (!rows?.length) throw httpErr("Account not found.", 404);
        await addLog("ACCOUNT_DELETED", `Deleted account ${rows[0].account_no}.`, "admin");
        return { message: "Account deleted." };
      }

      if (route === "/api/challans" && method === "GET") {
        const t = params.get("type") || "";
        const q = (params.get("search") || "").trim().toLowerCase();
        const rows = await sbFetch("/rest/v1/challans?order=id.desc", { useAuth: true });
        const list = (rows || []).filter((c) => {
          if (t && c.transaction_type !== t) return false;
          if (
            q &&
            !(
              c.challan_no.toLowerCase().includes(q) ||
              c.account_no.includes(q) ||
              c.holder_name.toLowerCase().includes(q)
            )
          ) {
            return false;
          }
          return true;
        });
        lastChallans = list.map(serChallan);
        return { challans: lastChallans };
      }

      if (route === "/api/challans" && method === "POST") {
        const code = String(body.account_no || body.barcode || "").trim();
        const type = body.transaction_type === "Withdrawal" ? "Withdrawal" : "Deposit";
        const amount = Number(body.amount || 0);
        const t = nowParts();
        const ch = await sbFetch("/rest/v1/rpc/create_challan", {
          method: "POST",
          body: {
            p_code: code,
            p_type: type,
            p_amount: amount,
            p_words: toWords(amount),
            p_denoms: type === "Deposit" ? body.denominations || null : null,
            p_date_display: t.date_display,
            p_time_display: t.time_display,
            p_date_tag: t.dateTag,
          },
        });
        return { challan: serChallan(ch), message: "Challan Generated Successfully!" };
      }

      const chPrint = route.match(/^\/api\/challans\/([^/]+)\/print$/);
      if (chPrint && method === "POST") {
        const cno = decodeURIComponent(chPrint[1]).toUpperCase();
        const ch = await sbFetch("/rest/v1/rpc/print_challan", {
          method: "POST",
          body: { p_challan_no: cno },
        });
        return {
          challan: serChallan(ch),
          printer: {
            printed: true,
            mode: "browser_print",
            saved_file: "Browser Print",
            message: "Receipt ready for browser printing.",
          },
        };
      }

      const chSubmit = route.match(/^\/api\/challans\/([^/]+)\/submit$/);
      if (chSubmit && method === "POST") {
        const cno = decodeURIComponent(chSubmit[1]).toUpperCase();
        const ch = await sbFetch("/rest/v1/rpc/submit_challan", {
          method: "POST",
          body: { p_challan_no: cno },
        });
        return { challan: serChallan(ch), message: "Challan submitted to bank counter!" };
      }

      const chOne = route.match(/^\/api\/challans\/([^/]+)$/);
      if (chOne && method === "GET") {
        const cno = decodeURIComponent(chOne[1]).toUpperCase();
        const rows = await sbFetch(
          `/rest/v1/challans?challan_no=eq.${encodeURIComponent(cno)}&select=*`,
          { useAuth: true }
        );
        if (!rows?.length) throw httpErr("Challan not found.", 404);
        return { challan: serChallan(rows[0]) };
      }

      if (chOne && method === "DELETE") {
        const cno = decodeURIComponent(chOne[1]).toUpperCase();
        const rows = await sbFetch(
          `/rest/v1/challans?challan_no=eq.${encodeURIComponent(cno)}`,
          { method: "DELETE", useAuth: true, prefer: "return=representation" }
        );
        if (!rows?.length) throw httpErr("Challan not found.", 404);
        await addLog("CHALLAN_DELETED", `Admin deleted challan ${cno}.`, "admin");
        return { message: `Challan ${cno} deleted.` };
      }

      if (route === "/api/stats") {
        const [accounts, challans, logs] = await Promise.all([
          sbFetch("/rest/v1/accounts?select=id", { useAuth: true }),
          sbFetch("/rest/v1/challans?select=transaction_type,amount", { useAuth: true }),
          sbFetch("/rest/v1/logs?order=id.desc&limit=12", { useAuth: true }),
        ]);
        const dep = (challans || [])
          .filter((c) => c.transaction_type === "Deposit")
          .reduce((s, c) => s + Number(c.amount), 0);
        const wth = (challans || [])
          .filter((c) => c.transaction_type === "Withdrawal")
          .reduce((s, c) => s + Number(c.amount), 0);

        return {
          total_accounts: (accounts || []).length,
          total_challans: (challans || []).length,
          total_deposits: dep,
          total_deposits_formatted: fmtINR(dep),
          total_withdrawals: wth,
          total_withdrawals_formatted: fmtINR(wth),
          database: {
            engine: "supabase_postgres",
            engine_label: "Supabase PostgreSQL (Cloud Sync)",
            mysql_driver_installed: false,
            mysql_target: "Supabase Cloud PostgreSQL",
            note: "Real-time cloud database synced across all devices & browsers.",
            schema_file: "supabase_setup.sql",
          },
          hardware: {
            barcode_scanner: { status: "Ready (USB HID / Simulator)", port: "/dev/ttyACM0" },
            thermal_printer: { status: "Browser Print Preview", device: "/dev/usb/lp0" },
          },
          recent_logs: (logs || []).map((l) => ({ ...l, created_at: formatTimestamp(l.created_at) })),
        };
      }

      if (route === "/api/logs" && method === "DELETE") {
        await sbFetch("/rest/v1/logs?id=gt.0", { method: "DELETE", useAuth: true });
        return { message: "All logs cleared." };
      }

      const logDel = route.match(/^\/api\/logs\/(\d+)$/);
      if (logDel && method === "DELETE") {
        await sbFetch(`/rest/v1/logs?id=eq.${Number(logDel[1])}`, {
          method: "DELETE",
          useAuth: true,
        });
        return { message: "Log deleted." };
      }

      if (route === "/api/settings" && method === "GET") {
        return { settings: await fetchSettings(true) };
      }

      if (route === "/api/settings" && method === "PUT") {
        const name = String(body.bank_name || "").trim();
        if (name.length < 2) throw httpErr("Bank name must be at least 2 characters.");
        const cur = await fetchSettings(true);
        const rows = await sbFetch("/rest/v1/settings?id=eq.1", {
          method: "PATCH",
          useAuth: true,
          prefer: "return=representation",
          body: {
            bank_name: name,
            bank_tagline: String(body.bank_tagline || "Automated Challan System").trim(),
            default_branch: String(body.default_branch || cur.default_branch).trim(),
            default_ifsc: String(body.default_ifsc || cur.default_ifsc).trim().toUpperCase(),
            updated_at: new Date().toISOString(),
          },
        });
        await addLog("SETTINGS_UPDATED", `Bank name updated to '${name}'.`, "admin");
        return { settings: rows[0], message: "Bank settings saved!" };
      }

      throw httpErr(`Endpoint not found: ${route}`, 404);
    },
  };
})();

// =========================================================================
// 2. LOCALSTORAGE FALLBACK STORE (when no Supabase/Flask backend configured)
// =========================================================================
const StaticStore = (() => {
  const KEY = "bcfm_static_db_v1";
  const BACKUP_KEY = "bcfm_static_db_v1_backup";
  const SESSION_KEY = "bcfm_static_admin_session";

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
        { id: 1, account_no: "1234567890", barcode: "BC1234567890", holder_name: "Arun Kumar S", branch_name: "Main Branch, Chennai", ifsc_code: "SBIN0001234", account_type: "Savings", mobile: "9840123456", balance: 45000.0, status: "Active" },
        { id: 2, account_no: "2045891234", barcode: "BC2045891234", holder_name: "Priya Dharshini M", branch_name: "T. Nagar Branch, Chennai", ifsc_code: "SBIN0002045", account_type: "Savings", mobile: "9444234567", balance: 82500.5, status: "Active" },
        { id: 3, account_no: "3089124567", barcode: "BC3089124567", holder_name: "Karthik Raj R", branch_name: "Adyar Branch, Chennai", ifsc_code: "SBIN0003089", account_type: "Current", mobile: "9790345678", balance: 150000.0, status: "Active" },
        { id: 4, account_no: "4123567891", barcode: "BC4123567891", holder_name: "Meena Lakshmi V", branch_name: "Anna Nagar Branch", ifsc_code: "SBIN0004123", account_type: "Savings", mobile: "9940456789", balance: 12750.0, status: "Active" },
        { id: 5, account_no: "5234678912", barcode: "BC5234678912", holder_name: "Vigneshwaran P", branch_name: "Velachery Branch", ifsc_code: "SBIN0005234", account_type: "Salary", mobile: "9884567890", balance: 64300.0, status: "Active" },
      ],
      challans: [
        {
          id: 1, challan_no: `CHL-${t.dateTag}-0001`, account_id: 1, account_no: "1234567890",
          holder_name: "Arun Kumar S", transaction_type: "Deposit", amount: 5000,
          amount_in_words: "Five Thousand Rupees Only",
          denominations: { "500": 10, "200": 0, "100": 0, "50": 0, "20": 0, "10": 0 },
          balance_before: 40000, balance_after: 45000, branch_name: "Main Branch, Chennai",
          ifsc_code: "SBIN0001234", status: "Submitted", print_count: 1,
          created_at: t.created_at, date_display: t.date_display, time_display: t.time_display,
        },
        {
          id: 2, challan_no: `CHL-${t.dateTag}-0002`, account_id: 2, account_no: "2045891234",
          holder_name: "Priya Dharshini M", transaction_type: "Withdrawal", amount: 2000,
          amount_in_words: "Two Thousand Rupees Only", denominations: null,
          balance_before: 84500.5, balance_after: 82500.5, branch_name: "T. Nagar Branch, Chennai",
          ifsc_code: "SBIN0002045", status: "Printed", print_count: 1,
          created_at: t.created_at, date_display: t.date_display, time_display: t.time_display,
        },
      ],
      logs: [
        {
          id: 1, event_type: "SYSTEM_BOOT", source: "github_pages",
          message: "Running in static browser mode. Add SUPABASE_URL & SUPABASE_ANON_KEY in js/api.js for cross-device sync.",
          created_at: t.created_at,
        },
      ],
    };
  }

  function normalizeDB(parsed) {
    const defaults = seedDB();
    const accounts = Array.isArray(parsed.accounts) ? parsed.accounts : defaults.accounts;
    const challans = Array.isArray(parsed.challans) ? parsed.challans : defaults.challans;
    const logs = Array.isArray(parsed.logs) ? parsed.logs : defaults.logs;
    const settings =
      parsed.settings && typeof parsed.settings === "object"
        ? { ...defaults.settings, ...parsed.settings }
        : defaults.settings;
    const maxAccId = accounts.reduce((m, a) => Math.max(m, Number(a.id) || 0), 0);
    const maxChId = challans.reduce((m, c) => Math.max(m, Number(c.id) || 0), 0);
    const maxLogId = logs.reduce((m, l) => Math.max(m, Number(l.id) || 0), 0);
    return {
      nextAccId: Math.max(Number(parsed.nextAccId) || 1, maxAccId + 1),
      nextChallanId: Math.max(Number(parsed.nextChallanId) || 1, maxChId + 1),
      nextLogId: Math.max(Number(parsed.nextLogId) || 1, maxLogId + 1),
      settings, accounts, challans, logs,
    };
  }

  function save(db) {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch (_) {
      throw httpErr("Unable to save in browser storage (private mode or storage full).", 507);
    }
  }

  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (_) {
      throw httpErr("Browser localStorage is blocked.", 507);
    }
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return normalizeDB(parsed);
      } catch (_) {
        try { localStorage.setItem(BACKUP_KEY, raw); } catch (__) {}
      }
    }
    const fresh = seedDB();
    save(fresh);
    return fresh;
  }

  function addLog(db, event_type, message, source = "machine") {
    const t = nowParts();
    db.logs.unshift({ id: db.nextLogId++, event_type, source, message, created_at: t.created_at });
    if (db.logs.length > 100) db.logs.length = 100;
  }

  function requireAdmin() {
    try {
      const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    throw httpErr("Admin login required.", 401);
  }

  return {
    storageKey: KEY,
    exportCsv() {
      requireAdmin();
      return buildCsv(load().challans);
    },
    async handle(path, options = {}) {
      const method = (options.method || "GET").toUpperCase();
      const body = options.body ? JSON.parse(options.body) : {};
      const [route, qs = ""] = path.split("?");
      const params = new URLSearchParams(qs);
      const db = load();

      if (route === "/api/health") {
        return {
          status: "ok", bank_name: db.settings.bank_name, bank_tagline: db.settings.bank_tagline,
          default_branch: db.settings.default_branch, default_ifsc: db.settings.default_ifsc,
          limits: { min_amount: 1, max_amount: 200000 },
          database: {
            engine: "browser_local_storage", engine_label: "Browser Demo Storage (GitHub Pages)",
            mysql_driver_installed: false, mysql_target: "Add Supabase keys in js/api.js",
            note: "Data is saved only in this browser. Add SUPABASE_URL & SUPABASE_ANON_KEY for cross-device sync.",
            schema_file: "supabase_setup.sql",
          },
          hardware: {
            barcode_scanner: { status: "Ready (USB HID / Simulator)", port: "/dev/ttyACM0" },
            thermal_printer: { status: "Browser Print Preview", device: "/dev/usb/lp0" },
          },
        };
      }
      if (route === "/api/admin/me") return { authenticated: true, admin: requireAdmin() };
      if (route === "/api/admin/login" && method === "POST") {
        if (String(body.username || "").trim() === "admin" && String(body.password || "") === "admin123") {
          const admin = { id: 1, username: "admin", full_name: "Bank Branch Manager", role: "admin" };
          try { localStorage.setItem(SESSION_KEY, JSON.stringify(admin)); } catch (_) {}
          addLog(db, "ADMIN_LOGIN", "Admin 'admin' logged in.", "admin");
          save(db);
          return { admin, message: "Login successful." };
        }
        throw httpErr("Invalid username or password.", 401);
      }
      if (route === "/api/admin/logout" && method === "POST") {
        try { localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
        return { message: "Logged out successfully." };
      }
      if (route === "/api/accounts/demo") return { accounts: db.accounts.filter((a) => a.status === "Active").map(serAcc) };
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
        const list = q ? db.accounts.filter((a) => a.account_no.includes(q) || a.barcode.toLowerCase().includes(q) || a.holder_name.toLowerCase().includes(q) || a.branch_name.toLowerCase().includes(q)) : db.accounts;
        return { accounts: list.map(serAcc) };
      }
      if (route === "/api/accounts" && method === "POST") {
        requireAdmin();
        const account_no = String(body.account_no || "").replace(/\s+/g, "");
        if (!/^\d{8,20}$/.test(account_no)) throw httpErr("Account number must be 8 to 20 digits.");
        const holder_name = String(body.holder_name || "").trim();
        if (!holder_name) throw httpErr("Account holder name is required.");
        const barcode = String(body.barcode || "").trim().toUpperCase() || `BC${account_no}`;
        if (db.accounts.some((a) => a.account_no === account_no || a.barcode.toUpperCase() === barcode)) throw httpErr("An account with this Account No or Barcode already exists.", 409);
        const parsedBal = Number(body.balance);
        const acc = {
          id: db.nextAccId++, account_no, barcode, holder_name,
          branch_name: String(body.branch_name || db.settings.default_branch).trim(),
          ifsc_code: String(body.ifsc_code || db.settings.default_ifsc).trim().toUpperCase(),
          account_type: body.account_type || "Savings", mobile: String(body.mobile || "").replace(/\D/g, ""),
          balance: Number.isFinite(parsedBal) ? Math.max(0, parsedBal) : 0, status: "Active",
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
        const idx = db.accounts.findIndex((a) => Number(a.id) === id);
        if (idx === -1) throw httpErr("Account not found.", 404);
        const cur = db.accounts[idx];
        const hasBalance = body.balance !== "" && body.balance !== undefined && body.balance !== null;
        const parsedBal = Number(body.balance);
        const updated = {
          ...cur,
          account_no: String(body.account_no || cur.account_no).replace(/\s+/g, ""),
          barcode: String(body.barcode || cur.barcode).trim().toUpperCase(),
          holder_name: String(body.holder_name || cur.holder_name).trim(),
          branch_name: String(body.branch_name || cur.branch_name).trim(),
          ifsc_code: String(body.ifsc_code || cur.ifsc_code).trim().toUpperCase(),
          account_type: body.account_type || cur.account_type,
          mobile: body.mobile !== undefined ? String(body.mobile).replace(/\D/g, "") : cur.mobile,
          balance: hasBalance && Number.isFinite(parsedBal) ? Math.max(0, parsedBal) : cur.balance,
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
        const idx = db.accounts.findIndex((a) => Number(a.id) === id);
        if (idx === -1) throw httpErr("Account not found.", 404);
        if (db.challans.some((c) => Number(c.account_id) === id)) throw httpErr("Cannot delete an account that already has challan history.", 409);
        const [removed] = db.accounts.splice(idx, 1);
        addLog(db, "ACCOUNT_DELETED", `Deleted account ${removed.account_no}.`, "admin");
        save(db);
        return { message: "Account deleted." };
      }
      if (route === "/api/challans" && method === "GET") {
        requireAdmin();
        const t = params.get("type") || "";
        const q = (params.get("search") || "").trim().toLowerCase();
        return {
          challans: db.challans.filter((c) => {
            if (t && c.transaction_type !== t) return false;
            if (q && !(c.challan_no.toLowerCase().includes(q) || c.account_no.includes(q) || c.holder_name.toLowerCase().includes(q))) return false;
            return true;
          }).map(serChallan),
        };
      }
      if (route === "/api/challans" && method === "POST") {
        const code = String(body.account_no || body.barcode || "").trim().toUpperCase();
        const acc = db.accounts.find((a) => a.account_no === code || a.barcode.toUpperCase() === code);
        if (!acc) throw httpErr("Account not found.", 404);
        if (acc.status !== "Active") throw httpErr(`Account is ${acc.status}.`, 403);
        const type = body.transaction_type === "Withdrawal" ? "Withdrawal" : "Deposit";
        const amount = Number(body.amount || 0);
        if (amount < 1 || amount > 200000) throw httpErr("Amount must be between ₹ 1 and ₹ 2,00,000.");
        if (type === "Withdrawal" && amount > acc.balance) throw httpErr(`Insufficient balance! Available balance is ${fmtINR(acc.balance)}.`);
        const before = acc.balance;
        acc.balance = Math.round((type === "Deposit" ? before + amount : before - amount) * 100) / 100;
        const t = nowParts();
        const ch = {
          id: db.nextChallanId++, challan_no: `CHL-${t.dateTag}-${String(db.nextChallanId - 1).padStart(4, "0")}`,
          account_id: acc.id, account_no: acc.account_no, holder_name: acc.holder_name, transaction_type: type,
          amount, amount_in_words: toWords(amount), denominations: type === "Deposit" ? body.denominations || null : null,
          balance_before: before, balance_after: acc.balance, branch_name: acc.branch_name, ifsc_code: acc.ifsc_code,
          status: "Generated", print_count: 0, created_at: t.created_at, date_display: t.date_display, time_display: t.time_display,
        };
        db.challans.unshift(ch);
        addLog(db, "CHALLAN_CREATED", `${ch.challan_no}: ${type} ${fmtINR(amount)} for A/C ${acc.account_no}`);
        save(db);
        return { challan: serChallan(ch), message: "Challan Generated Successfully!" };
      }
      const chPrint = route.match(/^\/api\/challans\/([^/]+)\/print$/);
      if (chPrint && method === "POST") {
        const ch = db.challans.find((c) => c.challan_no === decodeURIComponent(chPrint[1]).toUpperCase());
        if (!ch) throw httpErr("Challan not found.", 404);
        ch.print_count += 1;
        if (ch.status !== "Submitted") ch.status = "Printed";
        save(db);
        return { challan: serChallan(ch), printer: { printed: true, mode: "browser_print", saved_file: "Browser Print", message: "Receipt ready for browser printing." } };
      }
      const chSubmit = route.match(/^\/api\/challans\/([^/]+)\/submit$/);
      if (chSubmit && method === "POST") {
        const ch = db.challans.find((c) => c.challan_no === decodeURIComponent(chSubmit[1]).toUpperCase());
        if (!ch) throw httpErr("Challan not found.", 404);
        ch.status = "Submitted";
        addLog(db, "CHALLAN_SUBMITTED", `${ch.challan_no} submitted to bank.`);
        save(db);
        return { challan: serChallan(ch), message: "Challan submitted to bank counter!" };
      }
      const chOne = route.match(/^\/api\/challans\/([^/]+)$/);
      if (chOne && method === "GET") {
        const ch = db.challans.find((c) => c.challan_no === decodeURIComponent(chOne[1]).toUpperCase());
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
          total_accounts: db.accounts.length, total_challans: db.challans.length,
          total_deposits: dep, total_deposits_formatted: fmtINR(dep),
          total_withdrawals: wth, total_withdrawals_formatted: fmtINR(wth),
          database: { engine: "browser_local_storage", engine_label: "Browser Demo Storage", mysql_driver_installed: false, mysql_target: "Add Supabase keys in js/api.js", note: "Browser-only fallback mode.", schema_file: "supabase_setup.sql" },
          hardware: { barcode_scanner: { status: "Ready (USB HID / Simulator)", port: "/dev/ttyACM0" }, thermal_printer: { status: "Browser Print Preview", device: "/dev/usb/lp0" } },
          recent_logs: db.logs.slice(0, 12),
        };
      }
      if (route === "/api/logs" && method === "DELETE") { requireAdmin(); db.logs = []; save(db); return { message: "All logs cleared." }; }
      const logDel = route.match(/^\/api\/logs\/(\d+)$/);
      if (logDel && method === "DELETE") { requireAdmin(); db.logs = db.logs.filter((l) => Number(l.id) !== Number(logDel[1])); save(db); return { message: "Log deleted." }; }
      if (route === "/api/settings" && method === "GET") { requireAdmin(); return { settings: { ...db.settings } }; }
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
  isStatic: HAS_SUPABASE || IS_STATIC_HOST,
  storageKey: HAS_SUPABASE ? SupabaseStore.storageKey : StaticStore.storageKey,

  async request(url, options = {}) {
    if (HAS_SUPABASE) return SupabaseStore.handle(url, options);
    if (IS_STATIC_HOST) return StaticStore.handle(url, options);

    const targetUrl = API_BASE_URL ? `${API_BASE_URL.replace(/\/+$/, "")}${url}` : url;
    const config = {
      credentials: API_BASE_URL ? "include" : "same-origin",
      headers: { "Content-Type": "application/json" },
      ...options,
    };
    const res = await fetch(targetUrl, config);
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
    return HAS_SUPABASE ? SupabaseStore.exportCsv() : StaticStore.exportCsv();
  },

  adminMe() { return this.request("/api/admin/me"); },
  adminLogin(username, password) { return this.request("/api/admin/login", { method: "POST", body: JSON.stringify({ username, password }) }); },
  adminLogout() { return this.request("/api/admin/logout", { method: "POST" }); },
  listDemoAccounts() { return this.request("/api/accounts/demo"); },
  health() { return this.request("/api/health"); },
  stats() { return this.request("/api/stats"); },
  listAccounts(search = "") { return this.request(search ? `/api/accounts?search=${encodeURIComponent(search)}` : "/api/accounts"); },
  lookupAccount(code) { return this.request(`/api/accounts/lookup?code=${encodeURIComponent(code)}`); },
  createAccount(payload) { return this.request("/api/accounts", { method: "POST", body: JSON.stringify(payload) }); },
  updateAccount(id, payload) { return this.request(`/api/accounts/${id}`, { method: "PUT", body: JSON.stringify(payload) }); },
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
  updateSettings(payload) { return this.request("/api/settings", { method: "PUT", body: JSON.stringify(payload) }); },
  createChallan(payload) { return this.request("/api/challans", { method: "POST", body: JSON.stringify(payload) }); },
  printChallan(challanNo) { return this.request(`/api/challans/${encodeURIComponent(challanNo)}/print`, { method: "POST" }); },
  submitChallan(challanNo) { return this.request(`/api/challans/${encodeURIComponent(challanNo)}/submit`, { method: "POST" }); },
};
