/* Admin dashboard — project inquiries, merch requests, announcements, portfolio projects.
   Only the admin has an account. Access is enforced by the database (Supabase RLS + is_admin());
   this page only hides the UI from everyone else. */
import { api, onAuth, startBackend, RECOVERY } from "./backend.js";
import { renderAuthForm, demoNotice } from "./auth-ui.js";
import { TOOL_LABEL } from "./merch-ui.js";
import { THEMES, announcementCard } from "./announcements.js";
import { CATEGORIES } from "./data/projects.js";
import { toast, esc } from "./main.js";
import { ICONS } from "./icons.js";

const root = document.getElementById("admin-root");
const params = new URLSearchParams(location.search);
if (RECOVERY) params.set("reset", "1"); // arrived from a password-reset email
let tab = (location.hash.slice(1) || "overview");
const fmt = (d) => (d ? new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "—");
const STATUS = { "new": "New", "in-review": "In review", "quoted": "Quoted", "in-production": "In production", "completed": "Completed", "cancelled": "Cancelled" };
const TABS = { overview: "Overview", inquiries: "Inquiries", requests: "Merch requests", announcements: "Announcements", projects: "Projects" };
const toLocalInput = (iso) => { if (!iso) return ""; const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
const fromLocalInput = (v) => (v ? new Date(v).toISOString() : null);
const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

onAuth(({ user, profile, error }) => {
  if (error && !user) { root.innerHTML = `<p class="notice">The sign-in service is unavailable right now (${esc(error)}).</p>`; return; }
  if (!user) {
    root.innerHTML = `<div class="card form-card" style="max-width:480px;margin:0 auto"><div id="auth-host"></div></div>`;
    renderAuthForm(root.querySelector("#auth-host"));
    return;
  }
  if (profile?.role !== "admin") {
    root.innerHTML = `<div class="empty"><h3>Admins only</h3><p>${esc(user.email)} isn't an admin account.</p><button class="btn btn-ghost btn-sm" id="so">Sign out</button></div>`;
    root.querySelector("#so").addEventListener("click", () => api.signOut());
    return;
  }
  render();
});
startBackend();

function render() {
  root.innerHTML = `
    ${params.get("reset") ? `<form class="card" id="newpass" style="margin-bottom:24px" novalidate><h3>Set a new password</h3><div class="row"><input class="input" type="password" id="np" minlength="8" placeholder="New password (8+ characters)" autocomplete="new-password" style="max-width:320px"><button class="btn btn-primary btn-sm" type="submit">Update password</button></div></form>` : ""}
    <div class="dash-head">
      <div class="dash-tabs" role="tablist" aria-label="Dashboard sections">
        ${Object.entries(TABS).map(([k, l]) => `<button class="chip" role="tab" data-tab="${k}" aria-selected="${tab === k}" aria-pressed="${tab === k}">${l}</button>`).join("")}
      </div>
      <div class="btn-row"><button class="btn btn-ghost btn-sm" id="pw-btn">Change password</button><button class="btn btn-ghost btn-sm" id="signout">Sign out</button></div>
    </div>
    <div id="tab-body"><p class="empty">Loading…</p></div>
    ${demoNotice()}`;
  root.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; history.replaceState(null, "", location.pathname + "#" + tab); params.delete("reset"); render(); }));
  root.querySelector("#signout").addEventListener("click", async () => { await api.signOut(); toast("Signed out"); });
  root.querySelector("#pw-btn").addEventListener("click", () => { params.set("reset", "1"); render(); root.querySelector("#np").focus(); });
  root.querySelector("#newpass")?.addEventListener("submit", async (e) => {
    e.preventDefault(); const v = root.querySelector("#np").value;
    if (v.length < 8) return toast("Use at least 8 characters");
    try { await api.updatePassword(v); toast("Password updated"); params.delete("reset"); history.replaceState(null, "", "/admin#" + tab); render(); } catch (err) { toast(err.message); }
  });
  const body = root.querySelector("#tab-body");
  const views = { overview, inquiries, requests, announcements, projects };
  (views[tab] || overview)(body).catch((err) => { body.innerHTML = `<p class="notice">${esc(err.message)}</p>`; });
}

/* ---------- Overview ---------- */
async function overview(body) {
  const [reqs, anns, projs, inqs] = await Promise.all([api.adminListRequests(), api.listAnnouncements({ all: true }), api.listProjects(), api.adminListInquiries().catch(() => [])]);
  const open = reqs.filter((r) => !["completed", "cancelled"].includes(r.status));
  body.innerHTML = `
    <div class="stat-grid">
      <div class="stat"><strong>${inqs.filter((r) => r.status === "new").length}</strong><span>New project inquiries</span></div>
      <div class="stat"><strong>${reqs.filter((r) => r.status === "new").length}</strong><span>New merch requests</span></div>
      <div class="stat"><strong>${open.length}</strong><span>Open requests</span></div>
      <div class="stat"><strong>${anns.filter((a) => a.active).length}</strong><span>Active announcements</span></div>
      <div class="stat"><strong>${projs.length}</strong><span>Projects on the site</span></div>
    </div>
    <div class="card"><h3>Latest merch requests</h3>${reqs.slice(0, 8).map((r) => `<p style="margin:.5em 0"><strong style="color:var(--ink)">${esc(r.product)}</strong> × ${r.quantity} <span class="status-pill status-${esc(r.status)}">${STATUS[r.status] || esc(r.status)}</span><br><span class="stage-hint">${esc(r.name || r.client?.full_name || "—")} · ${esc(r.email || r.client?.email || "")} · ${fmt(r.created_at)}</span></p>`).join("") || `<p class="stage-hint">No requests yet. They appear here when visitors tap “Request as merch” in the Creative Playground.</p>`}</div>`;
}

/* ---------- Project inquiries (Contact page) ---------- */
const INQ_STATUS = { "new": "New", "replied": "Replied", "in-progress": "In progress", "won": "Won", "closed": "Closed" };
async function inquiries(body) {
  const list = await api.adminListInquiries();
  if (!list.length) { body.innerHTML = `<div class="empty"><p>No inquiries yet. They'll appear here when visitors send the form on the Contact page.</p></div>`; return; }
  body.innerHTML = `
    <div class="row" style="justify-content:space-between;margin-bottom:14px"><p class="stage-hint" style="margin:0">${list.length} inquir${list.length === 1 ? "y" : "ies"}</p>
      <button class="btn btn-ghost btn-sm" id="csv">${ICONS.download} Export CSV</button></div>` + list.map((r) => {
    const subject = encodeURIComponent(`Re: ${r.project_title}`);
    return `
    <article class="card" data-id="${esc(r.id)}" style="margin-bottom:16px">
      <div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap">
        <h3 style="margin:0">${esc(r.project_title)}</h3>
        <label class="row" style="gap:8px"><span class="stage-hint">Status</span>
          <select class="input" data-status style="width:auto;padding:6px 10px">${Object.entries(INQ_STATUS).map(([k, l]) => `<option value="${k}" ${r.status === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      </div>
      <p style="margin:.4em 0"><strong style="color:var(--ink)">${esc(r.name)}</strong> · <a href="mailto:${esc(r.email)}?subject=${subject}">${esc(r.email)}</a>${r.phone ? ` · <a href="tel:${esc(r.phone.replace(/[^\d+]/g, ""))}">${esc(r.phone)}</a>` : ""}</p>
      <p class="stage-hint" style="margin:.3em 0">${fmt(r.created_at)}${r.services ? " · " + esc(r.services) : ""}${r.budget ? " · Budget: " + esc(r.budget) : ""}${r.preferred_contact ? " · Prefers " + esc(r.preferred_contact) : ""}</p>
      <p style="margin:.6em 0 0;white-space:pre-wrap">${esc(r.description)}</p>
      <div class="row" style="margin-top:10px;gap:14px">
        ${r.attachment_url ? `<a class="link-btn" href="${esc(r.attachment_url)}" target="_blank" rel="noopener">Download attachment (${esc(r.attachment_name || "file")})</a>` : r.attachment_name ? `<span class="stage-hint">Attachment: ${esc(r.attachment_name)}</span>` : ""}
        <button class="link-btn" data-del>Delete inquiry</button>
      </div>
    </article>`;
  }).join("");
  body.querySelectorAll("[data-status]").forEach((s) => s.addEventListener("change", async () => {
    try { await api.adminUpdateInquiry(s.closest("[data-id]").dataset.id, s.value); toast("Status updated"); } catch (err) { toast(err.message); }
  }));
  body.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
    if (!confirm("Delete this inquiry and its attachment? This can't be undone.")) return;
    try { await api.adminDeleteInquiry(b.closest("[data-id]").dataset.id); toast("Inquiry deleted"); inquiries(body); } catch (err) { toast(err.message); }
  }));
  body.querySelector("#csv").addEventListener("click", () => {
    const rows = list.map((r) => [r.created_at, r.name, r.email, r.phone, r.budget, r.services, r.project_title, r.description, r.preferred_contact, r.status].map(csvCell).join(","));
    const csv = ["Date,Name,Email,Phone,Budget,Services,Project,Description,Preferred contact,Status", ...rows].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "sel-z-inquiries.csv"; a.click(); URL.revokeObjectURL(a.href);
  });
}

/* ---------- Merch requests ---------- */
async function requests(body) {
  const list = await api.adminListRequests();
  if (!list.length) { body.innerHTML = `<div class="empty"><p>No merch requests yet. They'll appear here when visitors send designs from the Creative Playground.</p></div>`; return; }
  body.innerHTML = `
    <div class="row" style="justify-content:space-between;margin-bottom:14px"><p class="stage-hint" style="margin:0">${list.length} request${list.length === 1 ? "" : "s"}</p>
      <button class="btn btn-ghost btn-sm" id="csv">${ICONS.download} Export CSV</button></div>` + list.map((r) => {
    const opts = Object.entries(r.options || {}).map(([k, v]) => `${esc(k)}: ${esc(v)}`).join(" · ");
    const name = r.name || r.client?.full_name || "—", email = r.email || r.client?.email || "";
    const title = r.design_title || r.designs?.title || "—", tool = r.design_tool || r.designs?.tool;
    const subject = encodeURIComponent(`Your Sel-Z-Tech merch request — ${r.product}`);
    return `
    <article class="card req-card" data-id="${esc(r.id)}">
      ${r.image_url ? `<a href="${esc(r.image_url)}" target="_blank" rel="noopener" title="Open full-size design"><img src="${esc(r.image_url)}" alt="Design: ${esc(title)}"></a>` : `<div class="empty" style="padding:20px">No image</div>`}
      <div>
        <div class="row" style="justify-content:space-between;gap:10px">
          <h3 style="margin:0">${esc(r.product)} × ${r.quantity}</h3>
          <label class="row" style="gap:8px"><span class="stage-hint">Status</span>
            <select class="input" data-status style="width:auto;padding:6px 10px">${Object.entries(STATUS).map(([k, l]) => `<option value="${k}" ${r.status === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
        </div>
        <p style="margin:.4em 0"><strong style="color:var(--ink)">${esc(name)}</strong>${email ? ` · <a href="mailto:${esc(email)}?subject=${subject}">${esc(email)}</a>` : ""}${r.phone ? ` · <a href="tel:${esc(r.phone.replace(/[^\d+]/g, ""))}">${esc(r.phone)}</a>` : ""}</p>
        <p class="stage-hint" style="margin:.3em 0">${TOOL_LABEL[tool] || "Design"} · ${fmt(r.created_at)}${opts ? " · " + opts : ""}</p>
        ${r.notes ? `<p style="margin:.6em 0 0;white-space:pre-wrap">${esc(r.notes)}</p>` : ""}
        <div class="row" style="margin-top:10px;gap:14px">
          ${r.image_url ? `<a class="link-btn" href="${esc(r.image_url)}" download="sel-z-request-${esc(String(r.id).slice(0, 8))}.png">Download design</a>` : ""}
          <button class="link-btn" data-del>Delete request</button>
        </div>
      </div>
    </article>`;
  }).join("");
  body.querySelectorAll("[data-status]").forEach((s) => s.addEventListener("change", async () => {
    try { await api.adminUpdateRequest(s.closest("[data-id]").dataset.id, s.value); toast("Status updated"); } catch (err) { toast(err.message); }
  }));
  body.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
    const card = b.closest("[data-id]");
    if (!confirm("Delete this request and its design image? This can't be undone.")) return;
    try { await api.adminDeleteRequest(card.dataset.id); toast("Request deleted"); requests(body); } catch (err) { toast(err.message); }
  }));
  body.querySelector("#csv").addEventListener("click", () => {
    const rows = list.map((r) => [r.created_at, r.name || r.client?.full_name, r.email || r.client?.email, r.phone, r.product, r.quantity, Object.values(r.options || {}).join(" "), r.status, r.notes].map(csvCell).join(","));
    const csv = ["Date,Name,Email,Phone,Product,Quantity,Options,Status,Notes", ...rows].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "sel-z-merch-requests.csv"; a.click(); URL.revokeObjectURL(a.href);
  });
}
/* ---------- Announcements ---------- */
async function announcements(body, editing = null) {
  const list = await api.listAnnouncements({ all: true });
  const a = editing || { theme: "violet", active: true };
  body.innerHTML = `
    <div class="ann-admin">
      <form class="card" id="ann-form" novalidate>
        <h3>${a.id ? "Edit announcement" : "New announcement"}</h3>
        <div class="field"><label for="an-theme">Style</label><select class="input" id="an-theme">${Object.entries(THEMES).map(([k, t]) => `<option value="${k}" ${a.theme === k ? "selected" : ""}>${t.label}</option>`).join("")}</select></div>
        <div class="field"><label for="an-title">Headline *</label><input class="input" id="an-title" maxlength="80" required value="${esc(a.title || "")}" placeholder="Black Friday Sale"></div>
        <div class="field"><label for="an-sub">Tag line</label><input class="input" id="an-sub" maxlength="60" value="${esc(a.subtitle || "")}" placeholder="${THEMES[a.theme]?.tag || ""}"></div>
        <div class="field"><label for="an-body">Message</label><textarea class="input" id="an-body" rows="3" maxlength="400" placeholder="Up to 30% off websites & custom merch this weekend only.">${esc(a.body || "")}</textarea></div>
        <div class="grid grid-2" style="gap:12px">
          <div class="field"><label for="an-cta">Button text</label><input class="input" id="an-cta" maxlength="30" value="${esc(a.cta_label || "")}" placeholder="Get a quote"></div>
          <div class="field"><label for="an-url">Button link</label><input class="input" id="an-url" maxlength="300" value="${esc(a.cta_url || "")}" placeholder="/contact"></div>
          <div class="field"><label for="an-start">Starts (optional)</label><input class="input" type="datetime-local" id="an-start" value="${toLocalInput(a.starts_at)}"></div>
          <div class="field"><label for="an-end">Ends (optional)</label><input class="input" type="datetime-local" id="an-end" value="${toLocalInput(a.ends_at)}"></div>
        </div>
        <label class="check"><input type="checkbox" id="an-active" ${a.active ? "checked" : ""}> Show on the website</label>
        <div class="btn-row" style="margin-top:16px">
          <button class="btn btn-primary btn-sm" type="submit">${a.id ? "Save changes" : "Publish announcement"}</button>
          ${a.id ? `<button class="btn btn-ghost btn-sm" type="button" id="an-cancel">Cancel</button>` : ""}
        </div>
      </form>
      <div>
        <p class="stage-hint" style="margin-top:0">Live preview</p>
        <div id="an-preview"></div>
      </div>
    </div>
    <h3 style="margin-top:40px">All announcements</h3>
    ${list.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Headline</th><th>Style</th><th>Dates</th><th>Status</th><th></th></tr></thead><tbody>
      ${list.map((x) => `<tr data-id="${esc(x.id)}"><td>${esc(x.title)}</td><td>${THEMES[x.theme]?.label || esc(x.theme)}</td><td>${fmt(x.starts_at)} → ${fmt(x.ends_at)}</td>
        <td><span class="status-pill ${x.active ? "status-completed" : "status-cancelled"}">${x.active ? "Showing" : "Hidden"}</span></td>
        <td class="row" style="gap:12px"><button class="link-btn" data-act="edit">Edit</button><button class="link-btn" data-act="toggle">${x.active ? "Hide" : "Show"}</button><button class="link-btn" data-act="delete">Delete</button></td></tr>`).join("")}
    </tbody></table></div>` : `<p class="empty">No announcements yet — create your first one above.</p>`}`;

  const f = body.querySelector("#ann-form");
  const val = () => ({
    ...(a.id ? { id: a.id } : {}),
    theme: f.querySelector("#an-theme").value, title: f.querySelector("#an-title").value.trim(), subtitle: f.querySelector("#an-sub").value.trim(),
    body: f.querySelector("#an-body").value.trim(), cta_label: f.querySelector("#an-cta").value.trim(), cta_url: f.querySelector("#an-url").value.trim(),
    starts_at: fromLocalInput(f.querySelector("#an-start").value), ends_at: fromLocalInput(f.querySelector("#an-end").value), active: f.querySelector("#an-active").checked
  });
  const preview = () => { const v = val(); body.querySelector("#an-preview").innerHTML = announcementCard({ ...v, title: v.title || "Your headline here" }); };
  f.addEventListener("input", preview); preview();
  f.querySelector("#an-cancel")?.addEventListener("click", () => announcements(body));
  f.addEventListener("submit", async (e) => {
    e.preventDefault(); const v = val();
    if (!v.title) { toast("Please add a headline"); f.querySelector("#an-title").focus(); return; }
    if (v.cta_url && !/^(https?:\/\/|\/|mailto:)/i.test(v.cta_url)) { toast("Button link must start with /, https:// or mailto:"); return; }
    if (v.starts_at && v.ends_at && v.ends_at < v.starts_at) { toast("The end date is before the start date"); return; }
    try { await api.saveAnnouncement(v); toast(a.id ? "Announcement updated" : "Announcement published"); announcements(body); } catch (err) { toast(err.message); }
  });
  body.querySelectorAll("tr[data-id] [data-act]").forEach((b) => b.addEventListener("click", async () => {
    const x = list.find((y) => y.id === b.closest("tr").dataset.id);
    try {
      if (b.dataset.act === "edit") { announcements(body, x); body.scrollIntoView({ behavior: "smooth" }); return; }
      if (b.dataset.act === "toggle") { await api.saveAnnouncement({ id: x.id, active: !x.active }); toast(x.active ? "Hidden from the website" : "Now showing on the website"); }
      if (b.dataset.act === "delete") { if (!confirm(`Delete "${x.title}"? This can't be undone.`)) return; await api.deleteAnnouncement(x.id); toast("Announcement deleted"); }
      announcements(body);
    } catch (err) { toast(err.message); }
  }));
}

/* ---------- Portfolio projects (everything shown on Our Work and the home page) ---------- */
const ARTS = { web: "Website", dashboard: "Dashboard", app: "Phone app", tools: "Design tools", brand: "Branding" };
async function projects(body, editId = null) {
  const list = await api.listProjects();
  const ed = editId ? list.find((x) => x.id === editId) : null;
  const opt = (v, label, cur) => `<option value="${v}" ${v === cur ? "selected" : ""}>${label}</option>`;
  body.innerHTML = `
    <div class="ann-admin">
      <form class="card" id="pj-form" novalidate>
        <h3>${ed ? "Edit project" : "Add a project"}</h3>
        <p class="stage-hint" style="margin-top:0">${ed ? `Changing <strong>${esc(ed.title)}</strong>. Saved changes show on the site straight away.` : "Projects show on the Our Work page; featured ones also show under Selected Projects on the home page."}</p>
        <div class="field"><label for="pj-title">Project name *</label><input class="input" id="pj-title" maxlength="80" required value="${esc(ed?.title || "")}"></div>
        <div class="grid grid-2" style="gap:12px">
          <div class="field"><label for="pj-cat">Category</label><select class="input" id="pj-cat">${CATEGORIES.map((c) => opt(c, c, ed?.category)).join("")}</select></div>
          <div class="field"><label for="pj-status">Status</label><select class="input" id="pj-status">${opt("live", "Completed", ed?.status)}${opt("in-progress", "In progress", ed?.status)}${opt("concept", "Sample concept", ed?.status)}</select></div>
        </div>
        <div class="field"><label for="pj-desc">Description *</label><textarea class="input" id="pj-desc" rows="3" maxlength="500" required>${esc(ed?.description || "")}</textarea></div>
        <div class="field"><label for="pj-tech">Technologies (comma separated)</label><input class="input" id="pj-tech" maxlength="200" placeholder="React, Three.js, Supabase" value="${esc((ed?.tech || []).join(", "))}"></div>
        <div class="field"><label for="pj-link">Link (optional)</label><input class="input" id="pj-link" maxlength="300" placeholder="https://github.com/…" value="${esc(ed?.link || "")}"></div>
        <div class="field"><label for="pj-img">${ed?.image_url ? "Replace screenshot" : "Screenshot"} (optional, JPG/PNG/WebP, max 5 MB)</label><input class="input" type="file" id="pj-img" accept="image/png,image/jpeg,image/webp"></div>
        ${ed?.image_url ? `<label class="check"><input type="checkbox" id="pj-noimg"> Remove the current screenshot (use an illustration instead)</label>` : ""}
        <div class="grid grid-2" style="gap:12px">
          <div class="field"><label for="pj-art">Illustration when there's no screenshot</label><select class="input" id="pj-art">${Object.entries(ARTS).map(([v, l]) => opt(v, l, ed?.art || "web")).join("")}</select></div>
          <div class="field"><label for="pj-order">Position (lower shows first)</label><input class="input" type="number" id="pj-order" step="1" value="${ed?.sort_order ?? (list.length ? Math.max(...list.map((x) => x.sort_order || 0)) + 10 : 10)}"></div>
        </div>
        <label class="check"><input type="checkbox" id="pj-feat" ${ed?.featured ? "checked" : ""}> Featured (top of Our Work and under Selected Projects on the home page)</label>
        <div class="btn-row" style="margin-top:16px"><button class="btn btn-primary btn-sm" type="submit">${ed ? "Save changes" : "Add project"}</button>${ed ? `<button class="btn btn-ghost btn-sm" type="button" data-cancel>Cancel</button>` : ""}</div>
      </form>
      <div>
        <p class="stage-hint" style="margin-top:0">All projects on the site (${list.length}), in the order they show</p>
        ${list.length ? list.map((p) => `
          <div class="card" data-id="${esc(p.id)}" style="display:flex;gap:14px;align-items:center;padding:14px;margin-bottom:10px${p.id === editId ? ";outline:2px solid var(--accent, #7c5cff)" : ""}">
            ${p.image_url ? `<img src="${esc(p.image_url)}" alt="" style="width:80px;height:60px;object-fit:cover;border-radius:10px">` : `<span style="width:80px;height:60px;border-radius:10px;background:linear-gradient(135deg,#ede9fe,#c4b5fd);display:grid;place-items:center;font-size:.7rem;color:#3b0764">${esc(ARTS[p.art] || "Illustration")}</span>`}
            <div style="flex:1;min-width:0"><strong style="color:var(--ink)">${esc(p.title)}</strong>${p.featured ? ` <span class="badge">Featured</span>` : ""}<br><span class="stage-hint">${esc(p.category)} · ${{ live: "Completed", "in-progress": "In progress", concept: "Sample concept" }[p.status] || esc(p.status)}</span></div>
            <button class="btn btn-ghost btn-sm" data-edit aria-label="Edit ${esc(p.title)}">Edit</button>
            <button class="btn btn-ghost btn-sm" data-del aria-label="Delete ${esc(p.title)}">${ICONS.trash}</button>
          </div>`).join("") : `<p class="empty">No projects yet.</p>`}
      </div>
    </div>`;
  const f = body.querySelector("#pj-form");
  if (ed) f.scrollIntoView({ behavior: "smooth", block: "start" });
  f.querySelector("[data-cancel]")?.addEventListener("click", () => projects(body));
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = f.querySelector("#pj-title").value.trim(), description = f.querySelector("#pj-desc").value.trim();
    const link = f.querySelector("#pj-link").value.trim(), file = f.querySelector("#pj-img").files[0];
    if (!title || !description) { toast("Please add a name and description"); return; }
    if (link && !/^(https?:\/\/|\/)/i.test(link)) { toast("Link must start with https:// or /"); return; }
    if (file && (file.size > 5 * 1024 * 1024 || !/^image\/(png|jpeg|webp)$/.test(file.type))) { toast("Screenshot must be a JPG, PNG or WebP under 5 MB"); return; }
    const btn = f.querySelector("[type=submit]"); btn.disabled = true;
    const row = { title, description, category: f.querySelector("#pj-cat").value, status: f.querySelector("#pj-status").value,
      tech: f.querySelector("#pj-tech").value.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 12), link: link || null,
      featured: f.querySelector("#pj-feat").checked, art: f.querySelector("#pj-art").value,
      sort_order: parseInt(f.querySelector("#pj-order").value, 10) || 0 };
    if (ed) { row.id = ed.id; if (f.querySelector("#pj-noimg")?.checked) row.image_url = null; }
    try {
      await api.saveProject(row, file);
      toast(ed ? "Project updated" : "Project added to Our Work"); projects(body);
    } catch (err) { toast(err.message); btn.disabled = false; }
  });
  body.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => projects(body, b.closest("[data-id]").dataset.id)));
  body.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
    const p = list.find((x) => x.id === b.closest("[data-id]").dataset.id);
    if (!confirm(`Delete "${p.title}" from the site? This can't be undone.`)) return;
    try { await api.deleteProject(p.id); toast("Project deleted"); projects(body); } catch (err) { toast(err.message); }
  }));
}
