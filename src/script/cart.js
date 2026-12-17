// =========================================================
// Cart page: read the cart that detail.js saved in localStorage
// and show it in cart.html
// Each saved item = the product object from data.js + "count"
// =========================================================

const SERVICE_FEE = 1.5;

function FormatPrice(price){
    return `$${price.toFixed(2)}`;
}

// Read the saved cart (text -> array). Nothing saved yet -> empty array
function GetCart(){
    return JSON.parse(localStorage.getItem("cart")) || [];
}

// Save the cart back (array -> text)
function SaveCart(cart){
    localStorage.setItem("cart", JSON.stringify(cart));
}

// ---------- HTML for one cart item ----------
function CartItem(item){
    return `
        <li class="cart-item" data-id="${item.id}">
          <a href="detail.html?id=${item.id}" class="cart-item__media">
            <img src="${item.image}" alt="${item.alt}" class="cart-item__img">
          </a>
          <div class="cart-item__info">
            <h3 class="cart-item__name"><a href="detail.html?id=${item.id}">${item.name}</a></h3>
            <p class="cart-item__options">${item.description}</p>
          </div>
          <div class="cart-qty" aria-label="Quantity">
            <button type="button" class="cart-qty__btn" data-action="decrease"
                    aria-label="Decrease quantity" ${item.count <= 1 ? "disabled" : ""}>−</button>
            <span class="cart-qty__value">${item.count}</span>
            <button type="button" class="cart-qty__btn" data-action="increase"
                    aria-label="Increase quantity">+</button>
          </div>
          <div class="cart-item__price">
            <strong>${FormatPrice(item.price * item.count)}</strong>
            <small>${FormatPrice(item.price)} each</small>
          </div>
          <button type="button" class="cart-item__remove" data-action="remove" aria-label="Remove ${item.name}">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </li>`;
}

// ---------- HTML when there is nothing in the cart ----------
function EmptyCart(){
    return `
        <li class="cart-empty">
          <span class="cart-empty__icon"><i class="fa-solid fa-cart-shopping"></i></span>
          <h3>Your cart is empty</h3>
          <p>Add some delicious dishes from the menu to get started.</p>
          <a href="explore.html" class="btn btn--primary">Browse the menu</a>
        </li>`;
}

// ---------- Items list + header + navbar bag ----------
function DisplayCart(){
    const cart = GetCart();

    document.querySelector(".cart-list").innerHTML =
        cart.length > 0 ? cart.map(CartItem).join("") : EmptyCart();

    // Total number of pieces, e.g. 2 burgers + 1 sushi = 3
    const totalCount = cart.reduce((sum, item) => sum + item.count, 0);

    document.querySelector("#item-count").textContent = `(${cart.length})`;
    document.querySelector(".cart__subtitle").textContent = cart.length > 0
        ? `${totalCount} ${totalCount === 1 ? "item" : "items"} ready for checkout`
        : "Nothing here yet";
    document.querySelector(".cart-bag").textContent = totalCount;
    document.querySelector("#clear-cart").hidden = cart.length === 0;

    UpdateSummary(cart);
}

// ---------- Order summary (subtotal, fees, tip, total) ----------
function UpdateSummary(cart = GetCart()){
    const isEmpty = cart.length === 0;

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.count, 0);

    // Price of the chosen delivery option is kept in data-price on the radio
    const deliveryInput = document.querySelector('input[name="delivery"]:checked');
    const tipInput = document.querySelector('input[name="tip"]:checked');

    const deliveryFee = isEmpty ? 0 : Number(deliveryInput.dataset.price);
    const serviceFee = isEmpty ? 0 : SERVICE_FEE;
    const tip = isEmpty ? 0 : Number(tipInput.value);
    const total = subtotal + deliveryFee + serviceFee + tip;

    document.querySelector("#subtotal").textContent = FormatPrice(subtotal);
    document.querySelector("#delivery-fee").textContent =
        !isEmpty && deliveryFee === 0 ? "Free" : FormatPrice(deliveryFee);
    document.querySelector("#service-fee").textContent = FormatPrice(serviceFee);
    document.querySelector("#tip-amount").textContent = FormatPrice(tip);
    document.querySelector("#total").textContent = FormatPrice(total);

    // Nothing to pay for -> no checkout
    document.querySelector(".checkout-btn").disabled = isEmpty;
}

// ---------- Change the cart ----------
function ChangeCount(id, step){
    const cart = GetCart();
    const item = cart.find((cartItem) => cartItem.id === id);
    if (!item) return;

    item.count = Math.max(1, item.count + step);   // never below 1 (use × to remove)
    SaveCart(cart);
    DisplayCart();
}

function RemoveItem(id){
    const cart = GetCart().filter((item) => item.id !== id);
    SaveCart(cart);
    DisplayCart();
}

function ClearCart(){
    if (!confirm("Remove all items from your cart?")) return;
    localStorage.removeItem("cart");
    DisplayCart();
}

// ---------- Events ----------
// − / + / × inside any cart item (works for items created later by DisplayCart)
document.querySelector(".cart-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const id = Number(button.closest(".cart-item").dataset.id);
    const action = button.dataset.action;

    if (action === "increase") ChangeCount(id, 1);
    if (action === "decrease") ChangeCount(id, -1);
    if (action === "remove") RemoveItem(id);
});

document.querySelector("#clear-cart").addEventListener("click", ClearCart);

// Delivery option or tip changed -> new total
document.querySelector(".cart__layout").addEventListener("change", (event) => {
    if (event.target.name === "delivery" || event.target.name === "tip") {
        UpdateSummary();
    }
});

DisplayCart();
