/* =========================================================
   Contact page — validation, submission (saved to Supabase: the
   "inquiries" table + private "inquiries" bucket), duplicate-submit protection.
   ========================================================= */
import { SITE } from "./config.js";
import { SERVICES } from "./data/services.js";
import { ICONS } from "./icons.js";
import { socialLinks } from "./main.js";

/* ---------- Contact methods (only configured ones are shown) ---------- */
const methods = document.getElementById("contact-methods");
const items = [
  { href: `mailto:${SITE.email}`, icon: "mail", label: "Email", value: SITE.email }
];
if (SITE.whatsapp) items.push({ href: `https://wa.me/${SITE.whatsapp}`, icon: "whatsapp", label: "WhatsApp", value: "Chat with us", external: true });
if (SITE.phone) items.push({ href: `tel:${SITE.phone.replace(/\s/g, "")}`, icon: "phone", label: "Phone", value: SITE.phone });
methods.innerHTML = items.map((m) => `
  <a class="contact-item" href="${m.href}" ${m.external ? 'target="_blank" rel="noopener"' : ""}>
    <span class="ci-icon">${ICONS[m.icon]}</span>
    <span><strong>${m.label}</strong><span>${m.value}</span></span>
  </a>`).join("");
document.getElementById("email-btn").href = `mailto:${SITE.email}?subject=${encodeURIComponent("Project inquiry — Sel-Z-Tech")}`;
document.getElementById("contact-socials").innerHTML = socialLinks();

/* ---------- Service checkboxes ---------- */
const checks = document.getElementById("service-checks");
const preselect = new URLSearchParams(location.search).get("service");
checks.innerHTML = SERVICES.map((s) => `
  <label class="check"><input type="checkbox" value="${s.title}" data-id="${s.id}" ${s.id === preselect ? "checked" : ""}> ${s.title}</label>`).join("")
  + `<label class="check"><input type="checkbox" value="Other / not sure" data-id="other"> Other / not sure</label>`;

/* ---------- Validation ---------- */
const form = document.getElementById("inquiry-form");
const btn = document.getElementById("submit-btn");
const statusBox = document.getElementById("form-status");
const $ = (id) => document.getElementById(id);
const MAX_FILE = 8 * 1024 * 1024;
const OK_EXT = /\.(pdf|docx?|pptx?|txt|png|jpe?g|webp)$/i;

function setErr(input, msgEl, msg) {
  if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
  $(msgEl).textContent = msg || "";
  return !msg;
}

function validate() {
  const errors = [];
  const name = $("f-name").value.trim();
  const email = $("f-email").value.trim();
  const phone = $("f-phone").value.trim();
  const title = $("f-title").value.trim();
  const desc = $("f-desc").value.trim();
  const contact = form.querySelector('input[name="preferred-contact"]:checked');
  const svc = [...checks.querySelectorAll("input:checked")];
  const file = $("f-file").files[0];
  const needsPhone = contact && contact.value !== "Email";

  if (!setErr($("f-name"), "e-name", name.length < 2 ? "Please enter your full name." : "")) errors.push("f-name");
  if (!setErr($("f-email"), "e-email", !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "Please enter a valid email address." : "")) errors.push("f-email");
  let phoneMsg = "";
  if (needsPhone && !phone) phoneMsg = `Please add a phone number so we can reach you by ${contact.value}.`;
  else if (phone && !/^[+()\d\s-]{7,30}$/.test(phone)) phoneMsg = "Please enter a valid phone number (digits, spaces, +, - or brackets).";
  if (!setErr($("f-phone"), "e-phone", phoneMsg)) errors.push("f-phone");
  if (!setErr(null, "e-services", svc.length ? "" : "Please choose at least one service.")) errors.push("service-checks");
  if (!setErr($("f-title"), "e-title", title.length < 3 ? "Please give your project a short title." : "")) errors.push("f-title");
  if (!setErr($("f-desc"), "e-desc", desc.length < 20 ? "Please describe your project (at least 20 characters)." : "")) errors.push("f-desc");
  if (!setErr(null, "e-contact", contact ? "" : "Please choose how you'd like us to contact you.")) errors.push("e-contact");
  let fileMsg = "";
  if (file && file.size > MAX_FILE) fileMsg = "That file is larger than 8 MB. Please attach a smaller file or email it to us.";
  else if (file && !OK_EXT.test(file.name)) fileMsg = "Please attach a PDF, Word, PowerPoint, text or image file.";
  if (!setErr($("f-file"), "e-file", fileMsg)) errors.push("f-file");
  if (!setErr($("f-consent"), "e-consent", $("f-consent").checked ? "" : "Please confirm you agree so we can respond to you.")) errors.push("f-consent");

  $("services-hidden").value = svc.map((c) => c.value).join(", ");
  return errors;
}

form.addEventListener("change", (e) => {
  if (e.target.name === "preferred-contact") $("phone-req").hidden = e.target.value === "Email";
  if (form.dataset.tried) validate();
});
form.addEventListener("input", () => { if (form.dataset.tried) validate(); });

/* ---------- Submission ---------- */
let submitting = false;
const showStatus = (type, html) => { statusBox.className = `form-status show ${type}`; statusBox.innerHTML = html; };

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (submitting) return;                       // duplicate-submit guard
  form.dataset.tried = "1";
  statusBox.className = "form-status";
  const errors = validate();
  if (errors.length) {
    showStatus("bad", "Please check the highlighted fields and try again.");
    const target = errors[0] === "service-checks" ? checks.querySelector("input")
      : errors[0] === "e-contact" ? form.querySelector('input[name="preferred-contact"]')
      : $(errors[0]);
    target?.focus();
    return;
  }

  // Honeypot: bots fill hidden fields — quietly accept without sending.
  if (form.querySelector('[name="bot-field"]').value) { showSuccess(); return; }

  submitting = true;
  btn.disabled = true; btn.classList.add("loading"); btn.querySelector(".btn-label").textContent = "Sending…";

  try {
    const v = (n) => (form.elements[n]?.value || "").trim();
    const { api, startBackend } = await import("./backend.js");
    await startBackend();
    await api.submitInquiry({
      name: v("name"), email: v("email"), phone: v("phone") || null, budget: v("budget") || null,
      services: v("services") || null, project_title: v("project-title"), description: v("description"),
      preferred_contact: form.querySelector('input[name="preferred-contact"]:checked')?.value || null
    }, $("f-file").files[0] || null);
    showSuccess();
  } catch (err) {
    console.warn("Inquiry submission failed:", err.message);
    submitting = false;
    btn.disabled = false; btn.classList.remove("loading"); btn.querySelector(".btn-label").textContent = "Send Inquiry";
    const subject = encodeURIComponent(`Project inquiry: ${$("f-title").value.trim()}`);
    showStatus("bad", `Sorry — we couldn't send your inquiry just now. Please check your connection and try again, or email us directly at <a href="mailto:${SITE.email}?subject=${subject}">${SITE.email}</a>.`);
  }
});

function showSuccess() {
  $("form-wrap").innerHTML = `
    <div class="success-panel" role="status" tabindex="-1" id="success-panel">
      <div class="ok-badge">${ICONS.check}</div>
      <h2 style="font-size:2rem">Inquiry received</h2>
      <p class="lead" style="margin-inline:auto">Thank you for choosing Sel-Z-Tech! Your project inquiry has been received. We'll be in touch soon.</p>
      <div class="btn-row" style="justify-content:center;margin-top:24px"><a class="btn btn-ghost" href="/">Back to home</a><a class="btn btn-pink" href="/playground">Visit the Playground</a></div>
    </div>`;
  const p = $("success-panel"); p.querySelector(".ok-badge svg").style.cssText = "width:38px;height:38px"; p.focus();
}
