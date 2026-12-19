let productsCache = [];
let cart = [];

const escapeHTML = (str = "") =>
    String(str)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

const loadAllProducts = async () => {
    const productList = document.getElementById("product-list");
    try {
        const response = await fetch("https://fakestoreapi.com/products");
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        const products = await response.json();
        productsCache = products;
        displayProducts(products);
    } catch (error) {
        console.error("Failed to load products:", error);
        productList.innerHTML = `<p class="text-danger">Products load kora jayni. Pore abar chesta korun.</p>`;
    }
};

const displayProducts = (products) => {
    const productList = document.getElementById("product-list");
    productList.innerHTML = "";

    products.forEach((product) => {
        const productCard = document.createElement("div");
        productCard.classList.add("product-card");

        productCard.innerHTML = `
            <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.title)}">
            <h5>${escapeHTML(product.title)}</h5>
            <p>${escapeHTML(product.description)}</p>
            <h6>$${Number(product.price).toFixed(2)}</h6>
            <div class="card-actions">
                <button type="button" class="details-btn">Details</button>
                <button type="button" class="add-cart-btn">Add To Cart</button>
            </div>
        `;

        productCard.querySelector(".details-btn").addEventListener("click", () => {
            handleShowDetails(product);
        });

        productCard.querySelector(".add-cart-btn").addEventListener("click", () => {
            handleAddToCart(product.id);
        });

        productList.appendChild(productCard);
    });
};

const handleShowDetails = (product) => {
    const productDetails = document.getElementById("product-details");
    const rate = product.rating?.rate ?? "N/A";
    const count = product.rating?.count ?? 0;

    productDetails.innerHTML = `
        <div class="text-center">
            <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.title)}"
                 style="width: 180px; height: 180px; object-fit: contain;">
        </div>
        <h5 class="mt-3">${escapeHTML(product.title)}</h5>
        <h4 class="text-primary">$${Number(product.price).toFixed(2)}</h4>
        <p>${escapeHTML(product.description)}</p>
        <p><strong>Category:</strong> ${escapeHTML(product.category)}</p>
        <p><strong>Rating:</strong> ${escapeHTML(rate)} / 5</p>
        <p><strong>Total Reviews:</strong> ${escapeHTML(count)}</p>
    `;

    const modalEl = document.getElementById("productDetailsModal");
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
};

const handleAddToCart = (productId) => {
    const product = productsCache.find((p) => p.id === productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: Number(product.price),
            quantity: 1,
        });
    }

    renderCart();
};

const updateQuantity = (productId, delta) => {
    const item = cart.find((entry) => entry.id === productId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter((entry) => entry.id !== productId);
    }

    renderCart();
};

const renderCart = () => {
    const cartItems = document.getElementById("cart-items");
    const totalPriceEl = document.getElementById("total-price");
    const totalQtyEl = document.getElementById("total-qty");

    if (cart.length === 0) {
        cartItems.innerHTML = `<p class="text-muted small">Your cart is empty.</p>`;
        totalPriceEl.innerText = "0.00";
        totalQtyEl.innerText = "0";
        return;
    }

    let totalPrice = 0;
    let totalQty = 0;
    cartItems.innerHTML = "";

    cart.forEach((item) => {
        const subtotal = item.price * item.quantity;
        totalPrice += subtotal;
        totalQty += item.quantity;

        const div = document.createElement("div");
        div.classList.add("cart-item");
        div.innerHTML = `
            <h6>${escapeHTML(item.title)}</h6>
            <p>Price: $${item.price.toFixed(2)} &times; ${item.quantity} = <strong>$${subtotal.toFixed(2)}</strong></p>
            <div class="d-flex gap-1">
                <button type="button" class="btn btn-sm btn-outline-secondary dec-btn">-</button>
                <button type="button" class="btn btn-sm btn-outline-secondary inc-btn">+</button>
                <button type="button" class="btn btn-sm btn-outline-danger ms-auto rem-btn">Remove</button>
            </div>
        `;

        div.querySelector(".dec-btn").addEventListener("click", () => updateQuantity(item.id, -1));
        div.querySelector(".inc-btn").addEventListener("click", () => updateQuantity(item.id, 1));
        div.querySelector(".rem-btn").addEventListener("click", () => {
            cart = cart.filter((entry) => entry.id !== item.id);
            renderCart();
        });

        cartItems.appendChild(div);
    });

    totalPriceEl.innerText = totalPrice.toFixed(2);
    totalQtyEl.innerText = String(totalQty);
};

document.getElementById("clear-cart-btn").addEventListener("click", () => {
    cart = [];
    renderCart();
});

loadAllProducts();
