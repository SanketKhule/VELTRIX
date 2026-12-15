const base = "http://localhost:3000";

const csrfRes = await fetch(`${base}/api/auth/csrf`);
const csrfData = await csrfRes.json();
console.log("csrf status:", csrfRes.status, "token:", !!csrfData.csrfToken);
const cookies = csrfRes.headers.getSetCookie?.() ?? [];

const body = new URLSearchParams({
  csrfToken: csrfData.csrfToken,
  email: "sanketkhule5@gmail.com",
  password: "Sansh@123456",
  callbackUrl: `${base}/admin`,
});

const loginRes = await fetch(`${base}/api/auth/callback/credentials`, {
  method: "POST",
  headers: {
    "Content-Type": "application/x-www-form-urlencoded",
    cookie: cookies.map((c) => c.split(";")[0]).join("; "),
  },
  body,
  redirect: "manual",
});
console.log("login status:", loginRes.status);
console.log("location:", loginRes.headers.get("location"));
const loginCookies = loginRes.headers.getSetCookie?.() ?? [];
console.log("set-cookies:", loginCookies.map((c) => c.split("=")[0]).join(", "));

const allCookies = [...cookies, ...loginCookies].map((c) => c.split(";")[0]).join("; ");
const adminRes = await fetch(`${base}/admin`, {
  headers: { cookie: allCookies },
  redirect: "manual",
});
console.log("admin status:", adminRes.status);
console.log("admin location:", adminRes.headers.get("location"));
const html = await adminRes.text();
console.log("html length:", html.length);
console.log("has dashboard:", html.includes("VELTRIX overview"));
console.log("has login form:", html.includes("Authorized sign in"));
console.log("has loader:", html.includes("Verifying secure access"));
