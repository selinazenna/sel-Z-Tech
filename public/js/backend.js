/* =========================================================
   SEL-Z-TECH — Accounts & data layer
   One API, two implementations:
   • Supabase (live)  — when supabaseUrl + supabaseAnonKey are set in config.js
   • Demo (browser)   — otherwise; data lives only in this browser's storage
   ========================================================= */
import { SITE } from "./config.js";

export const LIVE = !!(SITE.supabaseUrl && SITE.supabaseAnonKey);
export const DEMO = !LIVE;
/** True when this page was opened from a password-reset email (read before Supabase clears the link). */
export const RECOVERY = /(^|[#&])type=recovery(&|$)/.test(location.hash);

const listeners = new Set();
let current = { user: null, profile: null, ready: false };
const emit = () => listeners.forEach((f) => { try { f(current); } catch (e) { console.error(e); } });

/** Subscribe to sign-in state. Called immediately with the current state once ready. */
export function onAuth(fn) { listeners.add(fn); if (current.ready) fn(current); return () => listeners.delete(fn); }
export const session = () => current;
export const isAdmin = () => current.profile?.role === "admin";

const dataURLtoBlob = async (dataUrl) => (await fetch(dataUrl)).blob();
// storage-safe file name: keep letters, digits, dot, dash, underscore
const safeName = (n) => (n.normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "").slice(-80) || "file");

/* =========================================================
   Supabase implementation
   ========================================================= */
function supabaseBackend() {
  let sb;
  const client = async () => {
    if (sb) return sb;
    const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm");
    sb = createClient(SITE.supabaseUrl, SITE.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    return sb;
  };
  const must = ({ data, error }) => { if (error) throw new Error(friendly(error.message)); return data; };
  const uid = () => { if (!current.user) throw new Error("Please sign in first."); return current.user.id; };

  async function loadProfile(user) {
    if (!user) return null;
    const s = await client();
    const { data } = await s.from("profiles").select("*").eq("id", user.id).maybeSingle();
    return data || { id: user.id, email: user.email, full_name: user.user_metadata?.full_name || "", role: "client" };
  }

  return {
    async init() {
      const s = await client();
      const { data } = await s.auth.getSession();
      const user = data.session?.user || null;
      current = { user, profile: await loadProfile(user), ready: true }; emit();
      s.auth.onAuthStateChange(async (_evt, sess) => {
        const u = sess?.user || null;
        if (u?.id === current.user?.id && current.profile) return;
        current = { user: u, profile: await loadProfile(u), ready: true }; emit();
      });
    },
    async signUp({ email, password, fullName }) {
      const s = await client();
      const data = must(await s.auth.signUp({ email, password, options: { data: { full_name: fullName }, emailRedirectTo: location.origin + "/admin" } }));
      return { needsConfirmation: !data.session };
    },
    async signIn({ email, password }) { const s = await client(); must(await s.auth.signInWithPassword({ email, password })); },
    async signOut() { const s = await client(); await s.auth.signOut(); },
    async resetPassword(email) { const s = await client(); must(await s.auth.resetPasswordForEmail(email, { redirectTo: location.origin + "/admin" })); },
    async updatePassword(password) { const s = await client(); must(await s.auth.updateUser({ password })); },
    async updateProfile({ fullName }) {
      const s = await client(); const id = uid();
      must(await s.from("profiles").update({ full_name: fullName }).eq("id", id));
      current.profile = { ...current.profile, full_name: fullName }; emit();
    },

    /* designs */
    async saveDesign({ id, tool, title, data, image }) {
      const s = await client(); const user = uid();
      const row = { user_id: user, tool, title, data, updated_at: new Date().toISOString() };
      let rec;
      if (id) rec = must(await s.from("designs").update(row).eq("id", id).select().single());
      else rec = must(await s.from("designs").insert(row).select().single());
      if (image) {
        const path = `${user}/${rec.id}.png`;
        must(await s.storage.from("designs").upload(path, await dataURLtoBlob(image), { upsert: true, contentType: "image/png" }));
        rec = must(await s.from("designs").update({ image_path: path }).eq("id", rec.id).select().single());
      }
      return rec;
    },
    async listMyDesigns() { const s = await client(); return withImages(s, must(await s.from("designs").select("*").eq("user_id", uid()).order("updated_at", { ascending: false }))); },
    async getDesign(id) { const s = await client(); return must(await s.from("designs").select("*").eq("id", id).single()); },
    async deleteDesign(id) {
      const s = await client(); const d = must(await s.from("designs").select("image_path").eq("id", id).single());
      if (d.image_path) await s.storage.from("designs").remove([d.image_path]);
      must(await s.from("designs").delete().eq("id", id));
    },

    /* public merch request — no account needed. Image goes to designs/requests/<uuid>.png */
    async submitMerchRequest({ name, email, phone, product, quantity, options, notes, tool, title, data, image }) {
      const s = await client();
      const rid = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
      let image_path = null;
      if (image) {
        image_path = `requests/${rid}.png`;
        must(await s.storage.from("designs").upload(image_path, await dataURLtoBlob(image), { contentType: "image/png", upsert: false }));
      }
      must(await s.from("merch_requests").insert({ name, email, phone: phone || null, product, quantity, options, notes, design_tool: tool, design_title: title, design_data: data, image_path }));
      return { ok: true };
    },
    async adminDeleteRequest(id) {
      const s = await client();
      const r = must(await s.from("merch_requests").select("image_path").eq("id", id).single());
      if (r.image_path) await s.storage.from("designs").remove([r.image_path]);
      must(await s.from("merch_requests").delete().eq("id", id));
    },

    /* contact-page project inquiries — no account needed. Attachment goes to inquiries/uploads/<uuid>/<name> */
    async submitInquiry(f, file) {
      const s = await client();
      let attachment_path = null, attachment_name = null;
      if (file) {
        const rid = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
        attachment_name = file.name.slice(0, 200);
        attachment_path = `uploads/${rid}/${safeName(file.name)}`;
        must(await s.storage.from("inquiries").upload(attachment_path, file, { contentType: file.type || "application/octet-stream", upsert: false }));
      }
      must(await s.from("inquiries").insert({ ...f, attachment_path, attachment_name }));
      return { ok: true };
    },
    async adminListInquiries() {
      const s = await client();
      const rows = must(await s.from("inquiries").select("*").order("created_at", { ascending: false }));
      for (const r of rows) if (r.attachment_path) {
        const { data } = await s.storage.from("inquiries").createSignedUrl(r.attachment_path, 3600, { download: r.attachment_name || true });
        r.attachment_url = data?.signedUrl || "";
      }
      return rows;
    },
    async adminUpdateInquiry(id, status) { const s = await client(); must(await s.from("inquiries").update({ status }).eq("id", id)); },
    async adminDeleteInquiry(id) {
      const s = await client();
      const r = must(await s.from("inquiries").select("attachment_path").eq("id", id).single());
      if (r.attachment_path) await s.storage.from("inquiries").remove([r.attachment_path]);
      must(await s.from("inquiries").delete().eq("id", id));
    },

    /* merch requests (legacy, account-based) */
    async createRequest({ designId, product, quantity, options, notes }) {
      const s = await client();
      return must(await s.from("merch_requests").insert({ user_id: uid(), design_id: designId, product, quantity, options, notes }).select().single());
    },
    async listMyRequests() { const s = await client(); return must(await s.from("merch_requests").select("*, designs(title, tool, image_path)").eq("user_id", uid()).order("created_at", { ascending: false })); },

    /* admin */
    async adminListProfiles() { const s = await client(); return must(await s.from("profiles").select("*").order("created_at", { ascending: false })); },
    async adminListDesigns() { const s = await client(); return must(await s.from("designs").select("id,user_id,tool,title,created_at").order("created_at", { ascending: false })); },
    async adminListRequests() {
      const s = await client();
      const rows = must(await s.from("merch_requests").select("*, designs(title, tool, image_path)").order("created_at", { ascending: false }));
      const profiles = must(await s.from("profiles").select("id,email,full_name"));
      const byId = Object.fromEntries(profiles.map((p) => [p.id, p]));
      for (const r of rows) { r.client = byId[r.user_id] || null; const p = r.image_path || r.designs?.image_path; if (p) r.image_url = await signed(s, p); }
      return rows;
    },
    async adminUpdateRequest(id, status) { const s = await client(); must(await s.from("merch_requests").update({ status }).eq("id", id)); },
    async adminSetRole(id, role) { const s = await client(); must(await s.from("profiles").update({ role }).eq("id", id)); },

    /* announcements */
    async listAnnouncements({ all = false } = {}) {
      const s = await client();
      let q = s.from("announcements").select("*").order("created_at", { ascending: false });
      if (!all) q = q.eq("active", true);
      const rows = must(await q); const now = Date.now();
      return all ? rows : rows.filter((a) => (!a.starts_at || Date.parse(a.starts_at) <= now) && (!a.ends_at || Date.parse(a.ends_at) >= now));
    },
    async saveAnnouncement(a) {
      const s = await client(); const { id, ...row } = a;
      return id ? must(await s.from("announcements").update(row).eq("id", id).select().single()) : must(await s.from("announcements").insert(row).select().single());
    },
    async deleteAnnouncement(id) { const s = await client(); must(await s.from("announcements").delete().eq("id", id)); },

    /* portfolio projects */
    async listProjects() { const s = await client(); return must(await s.from("portfolio_projects").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false })); },
    async saveProject(p, imageFile) {
      const s = await client(); const row = { ...p };
      if (imageFile) {
        const path = `projects/${Date.now()}-${imageFile.name.replace(/[^\w.-]/g, "_")}`;
        must(await s.storage.from("public-assets").upload(path, imageFile, { contentType: imageFile.type }));
        row.image_url = s.storage.from("public-assets").getPublicUrl(path).data.publicUrl;
      }
      const { id, ...rest } = row;
      return id ? must(await s.from("portfolio_projects").update(rest).eq("id", id).select().single()) : must(await s.from("portfolio_projects").insert(rest).select().single());
    },
    async deleteProject(id) { const s = await client(); must(await s.from("portfolio_projects").delete().eq("id", id)); }
  };

  async function signed(s, path) { const { data } = await s.storage.from("designs").createSignedUrl(path, 3600); return data?.signedUrl || ""; }
  async function withImages(s, rows) { for (const r of rows) if (r.image_path) r.image_url = await signed(s, r.image_path); return rows; }
}

/* =========================================================
   Demo implementation (browser only — for previewing before Supabase is set up)
   ========================================================= */
function demoBackend() {
  const KEY = "selz-demo-db-v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const db = Object.assign({ users: [], designs: [], requests: [], announcements: [], projects: [], inquiries: [], session: null }, load());
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(db)); }
    catch { throw new Error("Demo storage is full in this browser. Delete some saved designs, or connect Supabase for real accounts."); }
  };
  const id = () => crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
  const now = () => new Date().toISOString();
  const hash = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("selz|" + s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const publicUser = (u) => u && ({ id: u.id, email: u.email, user_metadata: { full_name: u.full_name } });
  const profileOf = (u) => u && ({ id: u.id, email: u.email, full_name: u.full_name, role: u.role, created_at: u.created_at });
  const me = () => { const u = db.users.find((x) => x.id === db.session); if (!u) throw new Error("Please sign in first."); return u; };
  const setSession = (u) => { db.session = u?.id || null; save(); current = { user: publicUser(u), profile: profileOf(u), ready: true }; emit(); };
  // shrink stored preview images so the browser's storage isn't exhausted
  const shrink = (dataUrl, max = 700) => new Promise((res) => {
    const im = new Image(); im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement("canvas");
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      res(c.toDataURL("image/jpeg", 0.85));
    }; im.onerror = () => res(""); im.src = dataUrl;
  });
  window.addEventListener("storage", (e) => { if (e.key === KEY) { Object.assign(db, load()); const u = db.users.find((x) => x.id === db.session); current = { user: publicUser(u), profile: profileOf(u), ready: true }; emit(); } });

  return {
    async init() { const u = db.users.find((x) => x.id === db.session); current = { user: publicUser(u), profile: profileOf(u), ready: true }; emit(); },
    async signUp({ email, password, fullName }) {
      email = email.trim().toLowerCase();
      if (db.users.some((u) => u.email === email)) throw new Error("An account with this email already exists. Try signing in.");
      // DEMO ONLY: the first account created in this browser becomes the super admin so you can explore the dashboard.
      const u = { id: id(), email, full_name: fullName, pass: await hash(password), role: db.users.length ? "client" : "admin", created_at: now() };
      db.users.push(u); setSession(u); return { needsConfirmation: false };
    },
    async signIn({ email, password }) {
      const u = db.users.find((x) => x.email === email.trim().toLowerCase());
      if (!u || u.pass !== await hash(password)) throw new Error("Incorrect email or password.");
      setSession(u);
    },
    async signOut() { setSession(null); },
    async resetPassword() { throw new Error("Password reset emails work once Supabase is connected. In demo mode, create a new account instead."); },
    async updatePassword(password) { const u = me(); u.pass = await hash(password); save(); },
    async updateProfile({ fullName }) { const u = me(); u.full_name = fullName; save(); setSession(u); },

    async saveDesign({ id: did, tool, title, data, image }) {
      const u = me(); const img = image ? await shrink(image) : undefined;
      let d = did && db.designs.find((x) => x.id === did && x.user_id === u.id);
      if (d) Object.assign(d, { tool, title, data, updated_at: now() }, img ? { image_url: img } : {});
      else { d = { id: id(), user_id: u.id, tool, title, data, image_url: img || "", created_at: now(), updated_at: now() }; db.designs.unshift(d); }
      save(); return d;
    },
    async listMyDesigns() { const u = me(); return db.designs.filter((d) => d.user_id === u.id).sort((a, b) => b.updated_at.localeCompare(a.updated_at)); },
    async getDesign(did) { const u = me(); const d = db.designs.find((x) => x.id === did && (x.user_id === u.id || u.role === "admin")); if (!d) throw new Error("Design not found."); return d; },
    async deleteDesign(did) { const u = me(); db.designs = db.designs.filter((x) => !(x.id === did && x.user_id === u.id)); save(); },

    async createRequest({ designId, product, quantity, options, notes }) {
      const u = me(); const r = { id: id(), user_id: u.id, design_id: designId, product, quantity, options, notes, status: "new", created_at: now() };
      db.requests.unshift(r); save(); return r;
    },
    async listMyRequests() { const u = me(); return db.requests.filter((r) => r.user_id === u.id).map(joinDesign); },
    async submitMerchRequest({ name, email, phone, product, quantity, options, notes, tool, title, data, image }) {
      const img = image ? await shrink(image) : "";
      db.requests.unshift({ id: id(), user_id: null, name, email, phone, product, quantity, options, notes, design_tool: tool, design_title: title, design_data: data, image_url: img, status: "new", created_at: now() });
      save(); return { ok: true };
    },
    async adminDeleteRequest(rid) { adminOnly(); db.requests = db.requests.filter((r) => r.id !== rid); save(); },
    async submitInquiry(f, file) {
      db.inquiries.unshift({ id: id(), ...f, attachment_name: file ? file.name : null, status: "new", created_at: now() });
      save(); return { ok: true };
    },
    async adminListInquiries() { adminOnly(); return db.inquiries; },
    async adminUpdateInquiry(iid, status) { adminOnly(); const r = db.inquiries.find((x) => x.id === iid); if (r) { r.status = status; save(); } },
    async adminDeleteInquiry(iid) { adminOnly(); db.inquiries = db.inquiries.filter((r) => r.id !== iid); save(); },

    async adminListProfiles() { adminOnly(); return db.users.map(profileOf).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async adminListDesigns() { adminOnly(); return db.designs.map(({ id, user_id, tool, title, created_at }) => ({ id, user_id, tool, title, created_at })); },
    async adminListRequests() { adminOnly(); return db.requests.map((r) => ({ ...joinDesign(r), client: profileOf(db.users.find((u) => u.id === r.user_id)) })); },
    async adminUpdateRequest(rid, status) { adminOnly(); const r = db.requests.find((x) => x.id === rid); if (r) { r.status = status; save(); } },
    async adminSetRole(pid, role) { adminOnly(); const u = db.users.find((x) => x.id === pid); if (u) { u.role = role; save(); } },

    async listAnnouncements({ all = false } = {}) {
      const t = Date.now();
      return db.announcements.filter((a) => all || (a.active && (!a.starts_at || Date.parse(a.starts_at) <= t) && (!a.ends_at || Date.parse(a.ends_at) >= t)));
    },
    async saveAnnouncement(a) {
      adminOnly();
      if (a.id) { const x = db.announcements.find((y) => y.id === a.id); Object.assign(x, a); save(); return x; }
      const x = { ...a, id: id(), created_at: now() }; db.announcements.unshift(x); save(); return x;
    },
    async deleteAnnouncement(aid) { adminOnly(); db.announcements = db.announcements.filter((a) => a.id !== aid); save(); },

    async listProjects() { return [...db.projects].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)); },
    async saveProject(p, imageFile) {
      adminOnly(); const row = { ...p };
      if (imageFile) row.image_url = await shrink(await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(imageFile); }), 1000);
      if (row.id) { const x = db.projects.find((y) => y.id === row.id); Object.assign(x, row); save(); return x; }
      const x = { ...row, id: id(), created_at: now() }; db.projects.unshift(x); save(); return x;
    },
    async deleteProject(pid) { adminOnly(); db.projects = db.projects.filter((p) => p.id !== pid); save(); }
  };
  function adminOnly() { if (me().role !== "admin") throw new Error("Admins only."); }
  function joinDesign(r) { const d = db.designs.find((x) => x.id === r.design_id); return { ...r, designs: d ? { title: d.title, tool: d.tool } : null, image_url: r.image_url || d?.image_url || "" }; }
}

function friendly(msg = "") {
  if (/invalid login/i.test(msg)) return "Incorrect email or password.";
  if (/email not confirmed/i.test(msg)) return "Please confirm your email first — check your inbox for the link we sent.";
  if (/already registered/i.test(msg)) return "An account with this email already exists. Try signing in.";
  if (/password should be at least/i.test(msg)) return "Please use a password with at least 8 characters.";
  if (/rate limit/i.test(msg)) return "Too many attempts — please wait a minute and try again.";
  return msg || "Something went wrong. Please try again.";
}

export const api = LIVE ? supabaseBackend() : demoBackend();
let started;
export function startBackend() {
  if (!started) started = api.init().catch((e) => { console.error("Account service unavailable:", e); current = { user: null, profile: null, ready: true, error: e.message }; emit(); });
  return started;
}
