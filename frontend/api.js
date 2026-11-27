"use strict";
const API_BASE_URL = (window.STUDENT_PLANNER_API_URL || "http://localhost:8080/api").replace(/\/$/, "");
let apiCsrfToken = null;
async function getApiCsrfToken() {
    const response = await fetch(`${API_BASE_URL}/auth/csrf`, { credentials: "include" });
    if (!response.ok) throw new Error("Could not obtain a CSRF token.");
    apiCsrfToken = (await response.json()).token;
    return apiCsrfToken;
}
async function apiFetch(path, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    const headers = new Headers(options.headers || {});
    if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
        if (!apiCsrfToken) await getApiCsrfToken();
        headers.set("X-XSRF-TOKEN", apiCsrfToken);
    }
    return fetch(`${API_BASE_URL}${path}`, { ...options, method, headers, credentials: "include" });
}
async function getTasksFromBackend() {
    const response = await apiFetch("/tasks");
    if (!response.ok) throw new Error("Failed to load tasks");
    return response.json();
}
async function createTaskInBackend(task) {
    const response = await apiFetch("/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(task) });
    if (!response.ok) throw new Error("Failed to create task");
    return response.json();
}
async function updateTaskInBackend(taskId, task) {
    const response = await apiFetch(`/tasks/${taskId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(task) });
    if (!response.ok) throw new Error("Failed to update task");
    return response.json();
}
async function deleteTaskFromBackend(taskId) {
    const response = await apiFetch(`/tasks/${taskId}`, { method: "DELETE" });
    if (!response.ok) throw new Error("Failed to delete task");
    return true;
}