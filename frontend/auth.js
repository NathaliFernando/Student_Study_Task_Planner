"use strict";
let currentUser = localStorage.getItem("currentUser") || null;
async function verifySession() {
    try {
        const response = await apiFetch("/auth/me", { method: "GET" });
        if (!response.ok) throw new Error("Not authenticated");
        const user = await response.json();
        currentUser = user.email;
        localStorage.setItem("currentUser", currentUser);
        updateCurrentUserUI();
        return true;
    } catch (error) {
        currentUser = null;
        localStorage.removeItem("currentUser");
        window.location.replace("index.html");
        return false;
    }
}
async function logoutUser() {
    if (!confirm("Logout from account?")) return;
    try { await apiFetch("/auth/logout", { method: "POST" }); }
    catch (error) { console.error("Logout request failed:", error); }
    finally {
        currentUser = null;
        localStorage.removeItem("currentUser");
        tasks = [];
        window.location.replace("index.html");
    }
}
async function loadUserTasks() {
    const backendTasks = await getTasksFromBackend();
    tasks = backendTasks.map(task => ({
        id: task.taskId, title: task.title, course: task.course,
        taskType: task.taskType, deadline: task.deadline,
        studyHours: task.estimatedStudyHours, taskTime: "",
        priority: task.priority, priorityScore: 0,
        completed: task.status === "COMPLETED"
    }));
    if (typeof refreshDashboard === "function") refreshDashboard();
}
function saveTasks() { /* Persisted by the authenticated Spring Boot API. */ }
function updateCurrentUserUI() {
    const section = document.getElementById("profileSection");
    const name = document.getElementById("profileName");
    const display = document.getElementById("currentUserDisplay");
    if (section) section.style.display = currentUser ? "block" : "none";
    if (name && currentUser) name.textContent = currentUser.split("@")[0];
    if (display) display.textContent = currentUser ? "Logged in as: " + currentUser : "";
}
function toggleProfileMenu() {
    const menu = document.getElementById("profileMenu");
    if (menu) menu.style.display = menu.style.display === "block" ? "none" : "block";
}