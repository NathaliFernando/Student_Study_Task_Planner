"use strict";
const LOGIN_API_BASE = (window.STUDENT_PLANNER_API_URL || "http://localhost:8080/api").replace(/\/$/, "");
let csrfToken = null;
async function getCsrfToken() {
    const response = await fetch(`${LOGIN_API_BASE}/auth/csrf`, { credentials: "include" });
    if (!response.ok) throw new Error("Could not start a secure session.");
    csrfToken = (await response.json()).token;
    return csrfToken;
}
async function authRequest(path, body) {
    if (!csrfToken) await getCsrfToken();
    const response = await fetch(`${LOGIN_API_BASE}${path}`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json", "X-XSRF-TOKEN": csrfToken },
        body: JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Request failed.");
    return data;
}
function showLoginMessage(message, color) {
    const element = document.getElementById("loginMessage");
    element.textContent = message;
    element.style.color = color;
}
async function register() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    if (!email || !password) return showLoginMessage("Enter your email and password.", "red");
    if (password !== confirmPassword) return showLoginMessage("Passwords do not match.", "red");
    try {
        await authRequest("/auth/register", { email, password });
        showLoginMessage("Account created. You can now log in.", "green");
        document.getElementById("password").value = "";
        document.getElementById("confirmPassword").value = "";
    } catch (error) { showLoginMessage(error.message, "red"); }
}
async function login() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    try {
        const data = await authRequest("/auth/login", { email, password });
        // This is a UI hint only; the server session cookie authenticates API requests.
        localStorage.setItem("currentUser", data.email);
        window.location.href = "dashboard.html";
    } catch (error) { showLoginMessage(error.message, "red"); }
}