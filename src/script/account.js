// =========================================================
// Account page: Login / Register / Profile
// - Starting users come from UserList (user.js)
// - New users from "Sign Up" are saved in localStorage "users"
// - The logged-in user is saved in:
//     localStorage   "currentUser"  (Remember me checked)
//     sessionStorage "currentUser"  (until the tab is closed)
// =========================================================

const loginForm    = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const profileBox   = document.getElementById("profile");
const toastBox     = document.getElementById("toast");

// ---------------- Storage helpers ----------------

// Users created with Sign Up (text -> array)
function GetSavedUsers(){
    return JSON.parse(localStorage.getItem("users")) || [];
}

// All users = the list in user.js + the ones saved in the browser
function GetAllUsers(){
    return [...UserList, ...GetSavedUsers()];
}

function SaveNewUser(user){
    const saved = GetSavedUsers();
    saved.push(user);
    localStorage.setItem("users", JSON.stringify(saved));
}

// Remember only the username of who is logged in
function SetCurrentUser(username, remember){
    if (remember) localStorage.setItem("currentUser", username);
    else sessionStorage.setItem("currentUser", username);
}

function GetCurrentUser(){
    const username = localStorage.getItem("currentUser") || sessionStorage.getItem("currentUser");
    if (!username) return null;
    return GetAllUsers().find(u => u.username === username) || null;
}

function Logout(){
    localStorage.removeItem("currentUser");
    sessionStorage.removeItem("currentUser");
}

// ---------------- Small UI helpers ----------------

// Stop user text from being read as HTML
function Escape(text){
    return String(text).replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
}

let toastTimer;
function ShowToast(message){
    toastBox.textContent = message;
    toastBox.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastBox.classList.remove("is-show"), 2500);
}

// Show one error under an input (empty message = clear it)
function SetError(inputId, message){
    const field = document.getElementById(inputId).closest(".field");
    field.classList.toggle("field--error", message !== "");
    field.querySelector(".field__error").textContent = message;
}

function ClearErrors(form){
    form.querySelectorAll(".field").forEach(field => {
        field.classList.remove("field--error");
        field.querySelector(".field__error").textContent = "";
    });
    form.querySelector(".form-message").textContent = "";
}

// Show "login", "register" or "profile" - hide the others
function ShowView(view){
    loginForm.classList.toggle("is-hidden", view !== "login");
    registerForm.classList.toggle("is-hidden", view !== "register");
    profileBox.classList.toggle("is-hidden", view !== "profile");

    if (view === "profile") RenderProfile();
    document.title = view === "profile" ? "My Profile — Culinara" : "Culinara — Sign In / Create Account";
    window.scrollTo(0, 0);
}

// ---------------- Register ----------------

registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    ClearErrors(registerForm);

    const fullName = document.getElementById("reg-fullname").value.trim();
    const username = document.getElementById("reg-username").value.trim().toLowerCase();
    const email    = document.getElementById("reg-email").value.trim().toLowerCase();
    const phone    = document.getElementById("reg-phone").value.trim();
    const password = document.getElementById("reg-password").value;
    const agree    = document.getElementById("reg-agree").checked;

    const users = GetAllUsers();
    let ok = true;

    if (fullName.length < 2) { SetError("reg-fullname", "Please enter your full name."); ok = false; }

    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
        SetError("reg-username", "3–20 characters: letters, numbers or _.");
        ok = false;
    } else if (users.some(u => u.username === username)) {
        SetError("reg-username", "This username is already taken.");
        ok = false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        SetError("reg-email", "Please enter a valid email.");
        ok = false;
    } else if (users.some(u => u.email === email)) {
        SetError("reg-email", "This email is already registered.");
        ok = false;
    }

    if (!/^\+?[\d\s()-]{8,20}$/.test(phone)) { SetError("reg-phone", "Please enter a valid phone number."); ok = false; }

    if (password.length < 6) { SetError("reg-password", "Password must be at least 6 characters."); ok = false; }

    if (!agree) { SetError("reg-agree", "Please accept the terms to continue."); ok = false; }

    if (!ok) return;

    const newUser = {
        id: Date.now(),
        fullName,
        username,
        email,
        phone,
        password,
        createdAt: new Date().toISOString().slice(0, 10),
    };
    SaveNewUser(newUser);

    // Log the new user in straight away
    SetCurrentUser(username, true);
    registerForm.reset();
    ShowView("profile");
    ShowToast(`Welcome to Culinara, ${fullName}!`);
});

// ---------------- Login ----------------

loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    ClearErrors(loginForm);

    const name     = document.getElementById("login-username").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;
    const remember = document.getElementById("remember-me").checked;

    let ok = true;
    if (name === "")     { SetError("login-username", "Please enter your username or email."); ok = false; }
    if (password === "") { SetError("login-password", "Please enter your password."); ok = false; }
    if (!ok) return;

    // Find by username OR email, then check the password
    const user = GetAllUsers().find(u => u.username === name || u.email === name);

    if (!user || user.password !== password) {
        document.getElementById("login-message").textContent = "Incorrect username or password.";
        return;
    }

    SetCurrentUser(user.username, remember);
    loginForm.reset();
    ShowView("profile");
    ShowToast(`Welcome back, ${user.fullName}!`);
});

// ---------------- Profile ----------------

function RenderProfile(){
    const user = GetCurrentUser();
    if (!user) { ShowView("login"); return; }

    const initials = user.fullName.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const cartCount = cart.reduce((sum, item) => sum + (item.count || 1), 0);
    const joined = new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" });

    profileBox.innerHTML = `
        <div class="profile__head">
          <div class="profile__avatar">${Escape(initials)}</div>
          <div>
            <h1 class="profile__name">${Escape(user.fullName)}</h1>
            <p class="profile__username">@${Escape(user.username)}</p>
          </div>
        </div>

        <div class="profile__stats">
          <div class="stat"><strong>${cartCount}</strong><span>Items in cart</span></div>
          <div class="stat"><strong>${Escape(joined)}</strong><span>Member since</span></div>
          <div class="stat"><strong>Gold</strong><span>Membership</span></div>
        </div>

        <div class="profile__card">
          <h2>Personal Information</h2>
          <div class="info-row">
            <i class="fa-regular fa-user"></i>
            <div><small>Full Name</small><p>${Escape(user.fullName)}</p></div>
          </div>
          <div class="info-row">
            <i class="fa-regular fa-envelope"></i>
            <div><small>Email</small><p>${Escape(user.email)}</p></div>
          </div>
          <div class="info-row">
            <i class="fa-solid fa-phone"></i>
            <div><small>Phone Number</small><p>${Escape(user.phone)}</p></div>
          </div>
        </div>

        <div class="profile__actions">
          <a href="explore.html" class="auth-btn"><i class="fa-solid fa-utensils"></i> Order Food</a>
          <button type="button" class="auth-btn auth-btn--outline" id="logout-btn">
            <i class="fa-solid fa-arrow-right-from-bracket"></i> Log Out
          </button>
        </div>`;

    document.getElementById("logout-btn").addEventListener("click", () => {
        Logout();
        ShowView("login");
        ShowToast("You have been logged out.");
    });
}

// ---------------- Other buttons ----------------

// "Sign Up" / "Log In" links switch between the two forms
document.querySelectorAll("[data-show]").forEach(btn => {
    btn.addEventListener("click", () => {
        ClearErrors(loginForm);
        ClearErrors(registerForm);
        ShowView(btn.dataset.show);
    });
});

// Eye button: show / hide the password
document.querySelectorAll(".field__eye").forEach(btn => {
    btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.toggle);
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.querySelector("i").className = show ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
        btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
});

// Clear an input's error as soon as the user types again
document.querySelectorAll(".field__input, #reg-agree").forEach(input => {
    input.addEventListener("input", () => SetError(input.id, ""));
});

document.getElementById("forgot-link").addEventListener("click", (e) => {
    e.preventDefault();
    ShowToast("Password reset is not available in this demo.");
});

document.querySelectorAll(".social__btn").forEach(btn => {
    btn.addEventListener("click", () => ShowToast(`${btn.textContent.trim()} sign-in is coming soon.`));
});

// ---------------- Start ----------------
// Already logged in -> go straight to the profile
// account.html#register (Sign Up in the navbar menu) -> open the register form
if (GetCurrentUser()) ShowView("profile");
else ShowView(location.hash === "#register" ? "register" : "login");
