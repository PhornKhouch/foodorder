
function GetProductFromUrl(){
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("id"));//6
    const Item = products.find((product) => product.id === id);
    return Item;
}


function FormatPrice(price){
    return `$${price.toFixed(2)}`;
}

function DisplayInfo(product){
    document.title = `${product.name} — Culinara`;

    const img = document.querySelector(".detail__img");
    img.src = product.image;
    img.alt = product.alt;

    document.querySelector(".detail__title").textContent = product.name;
    document.querySelector(".detail__price").textContent = FormatPrice(product.price);
    document.querySelector(".detail__desc").textContent = product.description;
}

function RadioOption(group, option){
    // Show the extra cost only when there is one, e.g. "8 Pieces +$3.00"
    const extra = option.price > 0 ? ` +${option.price.toFixed(2)}` : "";
    return `
        <label class="doneness__item">
          <input type="radio" name="${group.name}" value="${option.value}"
                 ${group.required ? "required" : ""} ${option.checked ? "checked" : ""}>
          <span>${option.label}${extra}</span>
        </label>`;
}

function CheckboxOption(group, option){
    return `
        <label class="topping">
          <input type="checkbox" name="${group.name}" value="${option.value}" ${option.checked ? "checked" : ""}>
          <span class="topping__box"><i class="fa-solid fa-check"></i></span>
          <span class="topping__name">${option.label}</span>
          <span class="topping__price">+${FormatPrice(option.price)}</span>
        </label>`;
}

function DisplayOptions(product){
    const optionList = document.querySelector("#option-list");

    optionList.innerHTML = product.detail.map((group) => {
        const isRadio = group.type === "radio";
        const options = group.options
            .map((option) => isRadio ? RadioOption(group, option) : CheckboxOption(group, option))
            .join("");

        return `
        <fieldset class="option-group">
          <legend class="option-group__title">
            ${group.title} ${group.required ? "<span>(Required)</span>" : ""}
          </legend>
          <div class="${isRadio ? "doneness" : "toppings"}">${options}</div>
        </fieldset>`;
    }).join("");
}

function DisplayRelated(product){
    const relatedGrid = document.querySelector(".related-grid");

    // [5, 6, 4] -> the 3 product objects with those ids
    const relatedProducts = product.related
        .map((id) => products.find((item) => item.id === id))
        .filter((item) => item);   // skip ids that do not exist

    relatedGrid.innerHTML = relatedProducts.map((item) => `
        <article class="related-card" data-id="${item.id}">
          <img src="${item.image}" alt="${item.alt}">
          <div class="related-card__body">
            <div class="related-card__top">
              <h3>${item.name}</h3>
              <span class="related-card__price">${FormatPrice(item.price)}</span>
            </div>
            <p>${item.description}</p>
            <button type="button" class="related-card__btn"><i class="fa-solid fa-plus"></i> Add</button>
          </div>
        </article>
    `).join("");
}

let quantity = 1;

function UpdateTotal(product){
    const form = document.querySelector(".detail__info");
    let unitPrice = product.price;

    product.detail.forEach((group) => {
        group.options.forEach((option) => {
            const input = form.querySelector(`input[name="${group.name}"][value="${option.value}"]`);
            if (input && input.checked) unitPrice += option.price;
        });
    });

    document.querySelector(".qty__value").textContent = quantity;
    document.querySelector(".add-cart-btn").textContent = `Add to Cart — ${FormatPrice(unitPrice * quantity)}`;
}

function SetupEvents(product){
    // Any radio / checkbox changed -> new total
    document.querySelector("#option-list").addEventListener("change", () => UpdateTotal(product));

    // − and + buttons (first button = decrease, second = increase)
    const [minusBtn, plusBtn] = document.querySelectorAll(".qty__btn");
    minusBtn.addEventListener("click", () => {
        if (quantity > 1) quantity--;
        UpdateTotal(product);
    });
    plusBtn.addEventListener("click", () => {
        quantity++;
        UpdateTotal(product);
    });

    // Click a related card -> open its own detail page
    document.querySelector(".related-grid").addEventListener("click", (event) => {
        if (event.target.closest(".related-card__btn")) return;   // "Add" button is not a link
        const card = event.target.closest(".related-card");
        if (!card) return;
        window.location.href = `detail.html?id=${card.dataset.id}`;
    });
}

const product = GetProductFromUrl();

if (product) {
    DisplayInfo(product);
    DisplayOptions(product);
    DisplayRelated(product);
    UpdateTotal(product);
    // SetupEvents(product);
} else {
    // Wrong or missing id, e.g. detail.html?id=99
    document.title = "Product not found — Culinara";
    document.querySelector("main").innerHTML = `
        <section class="container section">
          <h1 class="section__title">Product not found</h1>
          <p><a href="explore.html">Back to the menu</a></p>
        </section>`;
}


function addtocard(product){
    // Read the cart already saved (text -> array). Nothing saved yet -> empty array
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    // Is this product already in the cart?
    const itemInCart = cart.find((item) => item.id === product.id);

    if (itemInCart) {
        itemInCart.count += quantity;              // yes -> just add to its count
    } else {
        cart.push({ ...product, count: quantity }); // no -> add it with its count
    }

    // Save the cart back (array -> text)
    localStorage.setItem("cart", JSON.stringify(cart));
}

const detailForm = document.querySelector(".detail__info");
if (product && detailForm) {
    detailForm.addEventListener("submit", () => addtocard(product));
}

function DisplayCartBag(){
    const cartBag = document.querySelector(".cart-bag");
    if (!cartBag) return;

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const totalCount = cart.reduce((sum, item) => sum + item.count, 0);

    cartBag.textContent = totalCount;
}

DisplayCartBag();
