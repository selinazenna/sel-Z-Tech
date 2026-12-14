/* =========================================================
   SEL-Z-TECH — Site configuration
   Edit the values below. Anything left empty ("") is hidden
   automatically, so no dead buttons or invented contacts appear.
   ========================================================= */
export const SITE = {
  name: "Sel-Z-Tech",
  email: "selztech5@gmail.com",

  // Phone number in international format, e.g. "+254700000000".
  // Leave empty to hide the phone option.
  phone: "",

  // WhatsApp number in international format WITHOUT "+" or spaces,
  // e.g. "254700000000". Leave empty to hide the WhatsApp option.
  whatsapp: "",

  // Social media profile URLs. Leave any empty to hide it.
  social: {
    instagram: "",
    linkedin: "",
    facebook: "",
    x: "",
    tiktok: "",
    youtube: "",
    github: ""
  },

  // Name of the Netlify form (must match the form name in contact.html).
  formName: "project-inquiry",

  // OPTIONAL — only if you host somewhere WITHOUT Netlify Forms (e.g. GitHub Pages).
  // Paste a form-service endpoint such as "https://formspree.io/f/xxxxxxx".
  // This URL is public by design (it is not a secret key). Leave empty on Netlify.
  formEndpoint: "",

  // ---------- Backend (Supabase): admin login, merch requests, announcements, projects ----------
  // From Supabase dashboard → Project Settings → API.
  // The "anon public" key is DESIGNED to be public; your data is protected by the
  // security rules in supabase/schema.sql. NEVER paste the "service_role" key here.
  // While these are empty, the site runs in clearly-labelled DEMO MODE
  // (accounts are stored only in the visitor's own browser).
  supabaseUrl: "https://uhuwbkdqlvldsvrowcwf.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVodXdia2RxbHZsZHN2cm93Y3dmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0NTgwMjksImV4cCI6MjExMjAzNDAyOX0.8M-uZDiZj7cYUVyBkcECw4ZRwWzlKhre3tg7-pB3ikQ"
};
