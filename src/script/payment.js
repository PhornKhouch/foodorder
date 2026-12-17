// =========================================================
// Payment page
// - Order summary: items from localStorage "cart" (saved by detail.js)
//   + delivery option and tip from the URL (sent by the cart form),
//   e.g. payment.html?delivery=express&tip=3
// - Pay: remove the cart from localStorage and show the success panel
// Card details are never saved anywhere.
// =========================================================

const SERVICE_FEE = 1.5;

// Same options and prices as the delivery radios in cart.html
const DELIVERY_OPTIONS = {
    standard: { label: "Standard delivery", price: 2.99 },
    express:  { label: "Express delivery",  price: 5.99 },
    pickup:   { label: "Pickup",            price: 0 },
};

function FormatPrice(price){
    return `$${price.toFixed(2)}`;
}

// Read the saved cart (text -> array). Nothing saved yet -> empty array
function GetCart(){
    return JSON.parse(localStorage.getItem("cart")) || [];
}

// Delivery + tip chosen on the cart page (read from the URL)
function GetCheckoutOptions(){
    const params = new URLSearchParams(window.location.search);

    const deliveryKey = params.get("delivery");
    const delivery = DELIVERY_OPTIONS[deliveryKey] || DELIVERY_OPTIONS.standard;   // unknown / missing -> standard

    const tip = Number(params.get("tip")) || 0;   // missing -> no tip

    return { delivery, tip };
}

// All the money numbers for the summary
function CalculateTotals(cart, options){
    const isEmpty = cart.length === 0;
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.count, 0);
    const deliveryFee = isEmpty ? 0 : options.delivery.price;
    const serviceFee = isEmpty ? 0 : SERVICE_FEE;
    const tip = isEmpty ? 0 : options.tip;

    return {
        subtotal,
        deliveryFee,
        serviceFee,
        tip,
        total: subtotal + deliveryFee + serviceFee + tip,
    };
}

// ---------- HTML for one item in the summary ----------
function OrderItem(item){
    return `
        <li class="order-item">
          <img src="${item.image}" alt="${item.alt}" class="order-item__img">
          <div class="order-item__info">
            <h3 class="order-item__name">${item.name}</h3>
            <p class="order-item__options">${item.count} × ${FormatPrice(item.price)}</p>
            <strong class="order-item__price">${FormatPrice(item.price * item.count)}</strong>
          </div>
        </li>`;
}

function EmptyOrder(){
    return `
        <li class="order-empty">
          <p>Your cart is empty.</p>
          <a href="explore.html" class="btn btn--primary">Browse the menu</a>
        </li>`;
}

// ---------- Fill the order summary + pay button ----------
function DisplayOrder(){
    const cart = GetCart();
    const options = GetCheckoutOptions();
    const totals = CalculateTotals(cart, options);

    document.querySelector(".order-items").innerHTML =
        cart.length > 0 ? cart.map(OrderItem).join("") : EmptyOrder();

    // e.g. "3 items · Express delivery"
    const totalCount = cart.reduce((sum, item) => sum + item.count, 0);
    document.querySelector("#order-meta").innerHTML = cart.length > 0
        ? `<strong>${totalCount} ${totalCount === 1 ? "item" : "items"}</strong> · ${options.delivery.label}`
        : "No items yet";

    document.querySelector("#subtotal").textContent = FormatPrice(totals.subtotal);
    document.querySelector("#delivery-fee").textContent =
        cart.length > 0 && totals.deliveryFee === 0 ? "Free" : FormatPrice(totals.deliveryFee);
    document.querySelector("#service-fee").textContent = FormatPrice(totals.serviceFee);
    document.querySelector("#tip-amount").textContent = FormatPrice(totals.tip);
    document.querySelector("#total").textContent = FormatPrice(totals.total);
    document.querySelector("#pay-amount").textContent = FormatPrice(totals.total);

    // Nothing to pay for -> no paying
    document.querySelector(".pay-btn").disabled = cart.length === 0;
}

// ---------- After a successful payment ----------
function ShowSuccess(total){
    // Swap the card form for the success panel
    document.querySelector("#payment-form").hidden = true;
    document.querySelector("#pay-success").hidden = false;

    // Random order number, e.g. #CU482913
    const orderNumber = `#CU${Math.floor(100000 + Math.random() * 900000)}`;
    document.querySelector("#order-number").textContent = orderNumber;
    document.querySelector("#paid-amount").textContent = FormatPrice(total);

    // Header steps: Payment done -> Confirmation is now the active step
    const stepPayment = document.querySelector("#step-payment");
    const stepConfirm = document.querySelector("#step-confirm");
    stepPayment.classList.remove("steps__item--active");
    stepPayment.removeAttribute("aria-current");
    stepConfirm.classList.add("steps__item--active");
    stepConfirm.setAttribute("aria-current", "step");

    // The order is paid: no more promo codes
    document.querySelector(".promo-code__input").disabled = true;
    document.querySelector(".promo-code__btn").disabled = true;

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- Events ----------
// "submit" only fires when every required card field is filled in
document.querySelector("#payment-form").addEventListener("submit", (event) => {
    event.preventDefault();   // no payment server: stay on this page

    const cart = GetCart();
    if (cart.length === 0) return;

    const { total } = CalculateTotals(cart, GetCheckoutOptions());

    // Paid -> the cart is done, remove it from localStorage
    localStorage.removeItem("cart");

    ShowSuccess(total);
});

DisplayOrder();
