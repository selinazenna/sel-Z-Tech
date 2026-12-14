/* Admin sign-in form (sign in + password reset). There is no public sign-up:
   the only account is the admin's, created in the Supabase dashboard. */
import { api, session, startBackend, DEMO } from "./backend.js";

export function demoNotice() {
  return DEMO ? `<p class="notice demo-note"><strong>Demo mode:</strong> Supabase isn't connected, so data is stored only in this browser (see README).</p>` : "";
}

/** @param {{mode?: "signin"|"reset", reason?: string, onDone?: (user)=>void}} o */
export function renderAuthForm(host, o = {}) {
  let mode = o.mode === "reset" ? "reset" : "signin";
  const draw = () => {
    const reset = mode === "reset";
    host.innerHTML = `
      <div class="auth-box">
        <h2 style="font-size:1.7rem;margin-bottom:6px">${reset ? "Reset your password" : "Admin sign in"}</h2>
        ${o.reason && !reset ? `<p class="auth-reason">${o.reason}</p>` : ""}
        <form class="auth-form" novalidate>
          <div class="field"><label for="au-email">Email</label><input class="input" id="au-email" name="email" type="email" autocomplete="username" required maxlength="160"></div>
          ${reset ? "" : `<div class="field"><label for="au-pass">Password</label><input class="input" id="au-pass" name="password" type="password" autocomplete="current-password" required></div>`}
          <div class="form-status" role="alert"></div>
          <button class="btn btn-primary" type="submit" style="width:100%;margin-top:14px"><span class="spinner" aria-hidden="true"></span><span class="btn-label">${reset ? "Send reset link" : "Sign in"}</span></button>
          <button type="button" class="link-btn" data-mode="${reset ? "signin" : "reset"}">${reset ? "← Back to sign in" : "Forgot your password?"}</button>
        </form>
        ${demoNotice()}
      </div>`;
    host.querySelector("[data-mode]").addEventListener("click", (e) => { mode = e.currentTarget.dataset.mode; draw(); host.querySelector("input")?.focus(); });
    const form = host.querySelector("form"), status = host.querySelector(".form-status"), btn = form.querySelector("[type=submit]");
    const show = (type, msg) => { status.className = `form-status show ${type}`; status.textContent = msg; };
    let busy = false;
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); if (busy) return;
      const f = Object.fromEntries(new FormData(form));
      const email = (f.email || "").trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return show("bad", "Please enter a valid email address.");
      if (!reset && !f.password) return show("bad", "Please enter your password.");
      busy = true; btn.disabled = true; btn.classList.add("loading");
      try {
        await startBackend();
        if (reset) { await api.resetPassword(email); show("ok", "If that email has an admin account, a reset link is on its way."); }
        else { await api.signIn({ email, password: f.password }); o.onDone?.(session().user); }
      } catch (err) { show("bad", err.message); }
      finally { busy = false; btn.disabled = false; btn.classList.remove("loading"); }
    });
  };
  draw();
}
