/* "Request as merch" dialog — anyone can send a design as a merchandise request (no account needed).
   The request (with a PNG of the design) lands in the admin dashboard → Merch requests. */
import { api } from "./backend.js";
import { toast, esc } from "./main.js";

export const PRODUCTS = {
  mug: { name: "Printed ceramic mug" },
  tshirt: { name: "Custom T-shirt", sizes: ["XS", "S", "M", "L", "XL", "XXL"] },
  bottle: { name: "Clear water bottle" },
  pen: { name: "Branded pen" },
  postcard: { name: "Printed postcards" },
  poster: { name: "Printed poster", sizes: ["A4", "A3", "A2"] },
  avatar: { name: "Avatar stickers / prints" }
};
export const TOOL_LABEL = { mug: "Mug", tshirt: "T-shirt", bottle: "Water bottle", pen: "Pen", postcard: "Postcard", poster: "Poster", avatar: "Avatar" };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const COOLDOWN_MS = 60 * 1000;
const lastKey = "selz-last-merch";
const contactKey = "selz-merch-contact";

let modal;
/** design: { tool, title, image (PNG data URL), data } */
export function openMerchModal(design) {
  return new Promise((resolve) => {
    if (!modal) {
      modal = document.createElement("div");
      modal.className = "modal"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-labelledby", "mm-title");
      modal.innerHTML = `<div class="modal-box" style="position:relative;max-width:600px"><button class="modal-close" aria-label="Close">×</button><div class="modal-content mm-body"></div></div>`;
      document.body.append(modal);
      modal.addEventListener("click", (e) => { if (e.target === modal) modal._close(null); });
      modal.querySelector(".modal-close").addEventListener("click", () => modal._close(null));
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("open")) modal._close(null); });
    }
    const p = PRODUCTS[design.tool] || PRODUCTS.mug;
    const saved = (() => { try { return JSON.parse(localStorage.getItem(contactKey) || "{}"); } catch { return {}; } })();
    const body = modal.querySelector(".mm-body");
    body.innerHTML = `
      <span class="eyebrow">Request as merch</span>
      <h2 id="mm-title" style="font-size:1.8rem">${esc(p.name)}</h2>
      <p>Send us your design and we'll get back to you by email with pricing and a production timeline. Nothing is charged now.</p>
      ${design.image ? `<img src="${esc(design.image)}" alt="Your design" style="width:100%;max-height:200px;object-fit:contain;border-radius:14px;background:#f4f3f6;margin-bottom:16px">` : ""}
      <form novalidate>
        <div class="form-grid">
          <div class="field"><label for="mm-name">Your name *</label><input class="input" id="mm-name" autocomplete="name" maxlength="100" required value="${esc(saved.name || "")}"></div>
          <div class="field"><label for="mm-email">Email *</label><input class="input" id="mm-email" type="email" autocomplete="email" maxlength="160" required value="${esc(saved.email || "")}"></div>
          <div class="field"><label for="mm-phone">Phone / WhatsApp <span style="color:var(--ink-mute);font-weight:400">(optional)</span></label><input class="input" id="mm-phone" type="tel" autocomplete="tel" maxlength="40" value="${esc(saved.phone || "")}"></div>
          <div class="field"><label for="mm-qty">Quantity *</label><input class="input" id="mm-qty" type="number" min="1" max="10000" value="1" required></div>
          ${p.sizes ? `<div class="field"><label for="mm-size">Size</label><select class="input" id="mm-size">${p.sizes.map((s) => `<option ${s === "M" || s === "A3" ? "selected" : ""}>${s}</option>`).join("")}</select></div>` : ""}
          <div class="field full"><label for="mm-notes">Notes <span style="color:var(--ink-mute);font-weight:400">(optional)</span></label><textarea class="input" id="mm-notes" maxlength="1500" style="min-height:80px" placeholder="Deadline, delivery location, size breakdown, anything else…"></textarea></div>
          <div class="hp" aria-hidden="true" style="position:absolute;left:-9999px"><label>Leave this empty <input id="mm-hp" tabindex="-1" autocomplete="off"></label></div>
        </div>
        <label class="consent" style="margin:10px 0 4px"><input type="checkbox" id="mm-consent" required><span>I agree that Sel-Z-Tech may store my details and design to respond to this request.</span></label>
        <div class="form-status" role="alert"></div>
        <button class="btn btn-primary" type="submit" style="width:100%;margin-top:12px"><span class="spinner" aria-hidden="true"></span><span class="btn-label">Send merch request</span></button>
      </form>`;
    const $ = (s) => body.querySelector(s);
    const form = $("form"), status = $(".form-status"), btn = form.querySelector("[type=submit]");
    const bad = (msg, el) => { status.className = "form-status show bad"; status.textContent = msg; el?.focus(); };
    let busy = false;
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); if (busy) return;
      if ($("#mm-hp").value) { modal._close(null); return; } // bot
      const name = $("#mm-name").value.trim(), email = $("#mm-email").value.trim(), phone = $("#mm-phone").value.trim();
      const qty = parseInt($("#mm-qty").value, 10);
      if (name.length < 2) return bad("Please enter your name.", $("#mm-name"));
      if (!EMAIL_RE.test(email)) return bad("Please enter a valid email address so we can reply.", $("#mm-email"));
      if (!(qty >= 1 && qty <= 10000)) return bad("Please enter a quantity between 1 and 10,000.", $("#mm-qty"));
      if (!$("#mm-consent").checked) return bad("Please tick the box so we can store your request.", $("#mm-consent"));
      const last = +localStorage.getItem(lastKey) || 0;
      if (Date.now() - last < COOLDOWN_MS) return bad("You've just sent a request — please wait a minute before sending another.");
      busy = true; btn.disabled = true; btn.classList.add("loading");
      try {
        await api.submitMerchRequest({
          name, email, phone, product: p.name, quantity: qty,
          options: p.sizes ? { size: $("#mm-size").value } : {},
          notes: $("#mm-notes").value.trim(),
          tool: design.tool, title: (design.title || "").slice(0, 100), data: design.data || null, image: design.image || null
        });
        localStorage.setItem(lastKey, String(Date.now()));
        localStorage.setItem(contactKey, JSON.stringify({ name, email, phone }));
        status.className = "form-status show ok";
        status.textContent = "Thank you! Your request has been sent. We'll email you soon with pricing and next steps.";
        form.querySelectorAll("input,select,textarea,button").forEach((el) => (el.disabled = true));
        toast("Merch request sent — we'll be in touch!");
        setTimeout(() => modal._close(true), 2600);
      } catch (err) {
        console.error(err);
        bad("Sorry, we couldn't send your request right now. Please try again, or email selztech5@gmail.com.");
      } finally { busy = false; btn.classList.remove("loading"); if (!status.classList.contains("ok")) btn.disabled = false; }
    });
    const opener = document.activeElement;
    modal._close = (r) => { modal.classList.remove("open"); document.body.style.overflow = ""; opener?.focus?.(); resolve(r); };
    modal.classList.add("open"); document.body.style.overflow = "hidden";
    setTimeout(() => $(saved.name ? "#mm-qty" : "#mm-name").focus(), 60);
  });
}
