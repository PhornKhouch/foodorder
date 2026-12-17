function DisplayProduct(productlist){
    const foodGrid = document.querySelector(".food-grid");
    if (!foodGrid) return;

    // No product matches the filters -> show a message instead of an empty grid
    if (productlist.length === 0) {
        foodGrid.innerHTML = `<p class="food-grid__empty">No dishes match your filters.</p>`;
        return;
    }

    foodGrid.innerHTML = productlist.map((product) => `
        <article class="food-card" data-id="${product.id}">
          <div class="food-card__media">
            <img src="${product.image}" alt="${product.alt}">
            <span class="food-card__rating"><i class="fa-solid fa-star"></i> ${product.rating.toFixed(1)}</span>
            <span class="food-card__time">${product.deliveryTime}</span>
          </div>
          <div class="food-card__body">
            <div class="food-card__top">
              <h3>${product.name}</h3>
              <span class="food-card__price">$${product.price.toFixed(2)}</span>
            </div>
            <p class="food-card__desc">${product.description}</p>
            <p class="food-card__delivery"><i class="fa-solid fa-truck"></i> Free delivery on orders over $${product.freeDeliveryOver.toFixed(2)}</p>
          </div>
        </article>
    `).join("");
}

function FilterByCategory(productlist, category){
    if (category === "all") return productlist;
    return productlist.filter((product) => product.category === category);
}

// Keep only products rated at least minRating (null = no rating filter)
function FilterByRating(productlist, minRating){
    if (minRating === null) return productlist;
    return productlist.filter((product) => product.rating >= minRating);
}

// Keep only products whose name, description or category contains the keyword
function FilterBySearch(productlist, keyword){
    const text = keyword.trim().toLowerCase();
    if (text === "") return productlist;

    return productlist.filter((product) =>
        product.name.toLowerCase().includes(text) ||
        product.description.toLowerCase().includes(text) ||
        product.category.toLowerCase().includes(text)
    );
}

// Read the current filter choices (search + sidebar) and show the result
function ApplyFilters(){
    // Text typed in the header search box
    const searchInput = document.querySelector("#search-input");
    const keyword = searchInput ? searchInput.value : "";

    // Selected cuisine chip
    const checkedCategory = document.querySelector('input[name="cuisine"]:checked');
    const category = checkedCategory ? checkedCategory.value : "all";

    // Checked rating boxes -> use the lowest one, e.g. 4.5 + 4.0 checked = 4.0+
    const checkedRatings = [...document.querySelectorAll('input[name="rating"]:checked')]
        .map((input) => Number(input.value));
    const minRating = checkedRatings.length > 0 ? Math.min(...checkedRatings) : null;

    let result = FilterByCategory(products, category);
    result = FilterByRating(result, minRating);
    result = FilterBySearch(result, keyword);

    DisplayProduct(result);
}

function DisplayCategory(productlist){
    const categoryList = document.querySelector("#category-list");
    if (!categoryList) return;

    // Unique categories, e.g. ["sushi", "burgers", "tacos", ...]
    const categories = [...new Set(productlist.map((product) => product.category))];

    // "sushi" -> "Sushi"
    const toLabel = (text) => text.charAt(0).toUpperCase() + text.slice(1);

    const allChip = `<label class="chip"><input type="radio" name="cuisine" value="all" checked><span>All</span></label>`;

    const categoryChips = categories.map((category) => `
        <label class="chip"><input type="radio" name="cuisine" value="${category}"><span>${toLabel(category)}</span></label>
    `).join("");

    categoryList.innerHTML = allChip + categoryChips;
}

DisplayCategory(products);

// Cuisine chip clicked -> filter again
document.querySelector("#category-list").addEventListener("change", (event) => {
    if (event.target.name === "cuisine") {
        ApplyFilters();
    }
});

// Rating box checked / unchecked -> filter again
document.querySelectorAll('input[name="rating"]').forEach((input) => {
    input.addEventListener("change", ApplyFilters);
});

// Typing in the header search box -> filter again on every keystroke
const searchInput = document.querySelector("#search-input");
if (searchInput) {
    searchInput.addEventListener("input", ApplyFilters);
}


// Click any food card (works for cards created later by DisplayProduct)
document.querySelector('.food-grid').addEventListener('click', (event) => {
    const card = event.target.closest('.food-card');
    if (!card) return;            // clicked the gap between cards
    window.location.href = `../screen/detail.html?id=${card.dataset.id}`;
});