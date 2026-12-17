// =========================================================
// Navbar: profile dropdown under the account (user) icon
// Needs user.js loaded first (for UserList)
// - Logged in  -> shows the user's details + Log Out
// - Logged out -> shows Log In / Sign Up buttons
// Wrapped in a function so its names don't clash with other page scripts
// =========================================================

(function(){
    const accountLink = document.querySelector('.navbar a[aria-label="Account"]');
    if (!accountLink) return;

    // Path to account.html from this page (index.html and src/screen/ pages differ)
    const accountUrl = accountLink.getAttribute("href");

    // ---------- Data helpers (same storage keys as account.js) ----------
    function AllUsers(){
        const saved = JSON.parse(localStorage.getItem("users")) || [];
        return [...UserList, ...saved];
    }

    function CurrentUser(){
        const username = localStorage.getItem("currentUser") || sessionStorage.getItem("currentUser");
        if (!username) return null;
        return AllUsers().find(u => u.username === username) || null;
    }

    function CartCount(){
        const cart = JSON.parse(localStorage.getItem("cart")) || [];
        return cart.reduce((sum, item) => sum + (item.count || 1), 0);
    }

    function Escape(text){
        return String(text).replace(/[&<>"']/g, c => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        })[c]);
    }

    function Initials(name){
        return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
    }

    // ---------- Build: wrap the icon + add an empty menu ----------
    const wrapper = document.createElement("div");
    wrapper.className = "profile-menu";
    accountLink.replaceWith(wrapper);
    wrapper.appendChild(accountLink);

    accountLink.setAttribute("role", "button");
    accountLink.setAttribute("aria-haspopup", "true");
    accountLink.setAttribute("aria-expanded", "false");

    const menu = document.createElement("div");
    menu.className = "profile-menu__panel";
    wrapper.appendChild(menu);

    // ---------- HTML for each state ----------
    function LoggedInHtml(user){
        const joined = new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" });
        return `
            <div class="pm-head">
              <span class="pm-avatar">${Escape(Initials(user.fullName))}</span>
              <div class="pm-head__text">
                <strong>${Escape(user.fullName)}</strong>
                <small>@${Escape(user.username)}</small>
              </div>
            </div>

            <ul class="pm-info">
              <li><i class="fa-regular fa-envelope"></i><span>${Escape(user.email)}</span></li>
              <li><i class="fa-solid fa-phone"></i><span>${Escape(user.phone)}</span></li>
              <li><i class="fa-regular fa-calendar"></i><span>Member since ${Escape(joined)}</span></li>
              <li><i class="fa-solid fa-cart-shopping"></i><span>${CartCount()} item(s) in cart</span></li>
            </ul>

            <div class="pm-links">
              <a href="${accountUrl}"><i class="fa-regular fa-user"></i> My Profile</a>
              <button type="button" class="pm-logout"><i class="fa-solid fa-arrow-right-from-bracket"></i> Log Out</button>
            </div>`;
    }

    function LoggedOutHtml(){
        return `
            <div class="pm-guest">
              <span class="pm-guest__icon"><i class="fa-regular fa-user"></i></span>
              <strong>Welcome to Culinara</strong>
              <small>Sign in to see your profile and orders</small>
            </div>
            <div class="pm-actions">
              <a href="${accountUrl}" class="pm-btn">Log In</a>
              <a href="${accountUrl}#register" class="pm-btn pm-btn--outline">Sign Up</a>
            </div>`;
    }

    // Show initials on the icon when logged in, the user icon when not
    function RenderIcon(){
        const user = CurrentUser();
        accountLink.classList.toggle("icon-btn--user", !!user);
        accountLink.innerHTML = user
            ? `<span>${Escape(Initials(user.fullName))}</span>`
            : `<i class="fa-regular fa-user"></i>`;
    }

    function RenderMenu(){
        const user = CurrentUser();
        menu.innerHTML = user ? LoggedInHtml(user) : LoggedOutHtml();

        const logoutBtn = menu.querySelector(".pm-logout");
        if (logoutBtn) {
            logoutBtn.addEventListener("click", () => {
                localStorage.removeItem("currentUser");
                sessionStorage.removeItem("currentUser");
                RenderIcon();
                RenderMenu();
            });
        }
    }

    // ---------- Open / close ----------
    function Toggle(open){
        wrapper.classList.toggle("is-open", open);
        accountLink.setAttribute("aria-expanded", String(open));
        if (open) RenderMenu(); // fresh data each time (cart may have changed)
    }

    accountLink.addEventListener("click", (e) => {
        e.preventDefault(); // open the menu instead of leaving the page
        Toggle(!wrapper.classList.contains("is-open"));
    });

    // Click anywhere else -> close
    document.addEventListener("click", (e) => {
        if (!wrapper.contains(e.target)) Toggle(false);
    });

    // Escape key -> close
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") Toggle(false);
    });

    RenderIcon();
})();
