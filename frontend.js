const API_URL = "http://127.0.0.1:8000";

async function loadProducts() {
    const drinksContainer = document.getElementById("drinks");
    const foodContainer = document.getElementById("food");

    try {
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();

        drinksContainer.innerHTML = "";
        foodContainer.innerHTML = "";

        products.forEach(product => {
            const card = createProductCard(product);

            if (product.category === "drink") {
                drinksContainer.appendChild(card);
            }

            if (product.category === "food") {
                foodContainer.appendChild(card);
            }
        });

    } catch (error) {
        console.error("Ошибка загрузки товаров:", error);
        drinksContainer.innerHTML = "<p>Не удалось загрузить товары.</p>";
    }
}

function createProductCard(product) {
    const card = document.createElement("div");
    card.className = "card";

    const productData = getProductData(product.name);

    card.innerHTML = `
        <div class="card-ribbon"></div>

        <img class="product-image" src="${productData.image}" alt="${product.name}">

        <h3>${product.name}</h3>

        <p class="product-info">${productData.info}</p>

        <p class="price">${product.price} ₽</p>

        <button onclick="addToCart('${product.name}', ${product.price})">
            Добавить в корзину
        </button>
    `;

    return card;
}

function getProductData(name) {
    const data = {
        "Сидр": {
            info: "0.5 л",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSlzCcThxleIOliO_Jaqk65M9AxH00lPvbLxQ&s"
        },
        "Шпатен": {
            info: "0.5 л",
            image: "https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=900&q=80"
        },
        "Эль": {
            info: "0.5 л",
            image: "https://domesticfits.com/wp-content/uploads/2023/03/dark-beer-brands-feat-shutter-scaled.jpg"
        },
        "ИПА": {
            info: "0.5 л",
            image: "https://pivo.by/images/2016/06/lagunitas-ipa.jpg"
        },
        "Вишнёвый эль": {
            info: "0.5 л",
            image: "https://www.shutterstock.com/image-photo/craft-cherry-beer-cider-alcohol-600nw-2483599913.jpg"
        },
        "Стейк Рибай": {
            info: "350 г",
            image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80"
        },
        "Крылышки BBQ": {
            info: "400 г",
            image: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=900&q=80"
        },
        "Луковые кольца": {
            info: "300 г",
            image: "https://images.unsplash.com/photo-1639024471283-03518883512d?auto=format&fit=crop&w=900&q=80"
        },
        "Наггетсы": {
            info: "300 г",
            image: "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=900&q=80"
        },
        "Картошка фри": {
            info: "300 г",
            image: "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=900&q=80"
        }
    };

    return data[name] || {
        info: "",
        image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80"
    };
}

function toggleUserMenu(event) {
    event.stopPropagation();
    document.getElementById("userDropdown").classList.toggle("show");
}

document.addEventListener("click", function(event) {
    const userMenu = document.querySelector(".user-menu");
    const dropdown = document.getElementById("userDropdown");

    if (userMenu && dropdown && !userMenu.contains(event.target)) {
        dropdown.classList.remove("show");
    }
});

function openModal(id) {
    const modal = document.getElementById(id);

    if (!modal) return;

    modal.style.display = "flex";

    const dropdown = document.getElementById("userDropdown");

    if (dropdown) {
        dropdown.classList.remove("show");
    }
}

function closeModal(id) {
    const modal = document.getElementById(id);

    if (!modal) return;

    modal.style.display = "none";
}

async function registerUser() {
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;
    const passwordRepeat = document.getElementById("registerPasswordRepeat").value;
    const message = document.getElementById("registerMessage");

    if (!email || !password || !passwordRepeat) {
        message.textContent = "Заполни все поля.";
        return;
    }

    if (password !== passwordRepeat) {
        message.textContent = "Пароли не совпадают.";
        return;
    }

    const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            email: email,
            password: password
        })
    });

    const data = await response.json();

    if (!response.ok) {
        message.textContent = data.detail || "Ошибка регистрации.";
        return;
    }

    localStorage.setItem("currentUser", JSON.stringify(data.user));
    message.textContent = "Регистрация успешна.";

    updateUserMenu();

    setTimeout(() => {
        closeModal("registerModal");
    }, 800);
}

async function loginUser() {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("loginMessage");

    if (!email || !password) {
        message.textContent = "Введите email и пароль.";
        return;
    }

    const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            email: email,
            password: password
        })
    });

    const data = await response.json();

    if (!response.ok) {
        message.textContent = data.detail || "Ошибка входа.";
        return;
    }

    localStorage.setItem("currentUser", JSON.stringify(data.user));
    message.textContent = "Вход выполнен.";

    updateUserMenu();
    updateCartBadge();

    setTimeout(() => {
        closeModal("loginModal");
    }, 800);
}

function logoutUser() {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("cart");

    updateUserMenu();
    updateCartBadge();

    showToast("Вы вышли из аккаунта");
}

function updateUserMenu() {
    const dropdown = document.getElementById("userDropdown");
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!dropdown) {
        return;
    }

    if (!currentUser) {
        dropdown.innerHTML = `
            <button onclick="openModal('loginModal')">Войти</button>
            <button onclick="openModal('registerModal')">Зарегистрироваться</button>
        `;

        return;
    }

    dropdown.innerHTML = `
        <button disabled>${currentUser.email}</button>
        <button onclick="openCart()">Корзина</button>
        <button onclick="openOrdersHistory()">История заказов</button>
        <button onclick="openAdminPanel()">Админ-панель</button>
        <button onclick="logoutUser()">Выйти</button>
    `;
}

async function resetPassword() {
    const email = document.getElementById("forgotPasswordEmail").value;
    const message = document.getElementById("forgotPasswordMessage");

    if (!email) {
        message.textContent = "Введите email.";
        return;
    }

    const response = await fetch(`${API_URL}/forgot-password`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({email: email})
    });

    const data = await response.json();

    message.textContent = data.message;
}

function addToCart(name, price) {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser) {
        openModal("loginModal");
        return;
    }

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existingItem = cart.find(item => item.name === name);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    updateCartBadge();
    showToast("Товар добавлен в корзину");
}

function updateCartBadge() {
    const badge = document.getElementById("cartBadge");
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (!badge) return;

    let totalQuantity = 0;

    cart.forEach(item => {
        totalQuantity += item.quantity;
    });

    if (totalQuantity === 0) {
        badge.style.display = "none";
        return;
    }

    badge.style.display = "flex";
    badge.textContent = totalQuantity;
}

function openCart() {
    renderCart();
    openModal("cartModal");
}

function renderCart() {
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (!cartItems || !cartTotal) return;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p class='empty-history'>Корзина пустая.</p>";
        cartTotal.textContent = "";
        return;
    }

    cartItems.innerHTML = "";

    let total = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const row = document.createElement("div");
        row.className = "cart-item";

        row.innerHTML = `
            <div>
                <strong>${item.name}</strong>
                <p>${item.price} ₽ × ${item.quantity}</p>
            </div>

            <div class="cart-controls">
                <button onclick="decreaseQuantity(${index})">−</button>
                <button onclick="increaseQuantity(${index})">+</button>
                <button onclick="removeFromCart(${index})">Удалить</button>
            </div>
        `;

        cartItems.appendChild(row);
    });

    cartTotal.textContent = `Итого: ${total} ₽`;
}

function increaseQuantity(index) {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    cart[index].quantity += 1;

    localStorage.setItem("cart", JSON.stringify(cart));

    renderCart();
    updateCartBadge();
}

function decreaseQuantity(index) {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart[index].quantity > 1) {
        cart[index].quantity -= 1;
    } else {
        cart.splice(index, 1);
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    renderCart();
    updateCartBadge();
}

function removeFromCart(index) {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    cart.splice(index, 1);

    localStorage.setItem("cart", JSON.stringify(cart));

    renderCart();
    updateCartBadge();
}

function clearCart() {
    localStorage.removeItem("cart");

    renderCart();
    updateCartBadge();
    showToast("Корзина очищена");
}

function checkout() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (!currentUser) {
        openModal("loginModal");
        return;
    }

    if (cart.length === 0) {
        showToast("Корзина пустая");
        return;
    }

    closeModal("cartModal");
    openModal("checkoutModal");
}

async function submitOrder() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    const address = document.getElementById("checkoutAddress").value;
    const phone = document.getElementById("checkoutPhone").value;
    const message = document.getElementById("checkoutMessage");

    if (!currentUser) {
        openModal("loginModal");
        return;
    }

    if (!address || !phone) {
        message.textContent = "Введите адрес и телефон.";
        return;
    }

    if (cart.length === 0) {
        message.textContent = "Корзина пустая.";
        return;
    }

    const orderData = {
        user_id: currentUser.id,
        customer_address: address,
        customer_phone: phone,
        items: cart.map(item => {
            return {
                name: item.name,
                price: item.price,
                quantity: item.quantity
            };
        })
    };

    const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(orderData)
    });

    const data = await response.json();

    if (!response.ok) {
        message.textContent = data.detail || "Ошибка оформления заказа.";
        return;
    }

    localStorage.removeItem("cart");

    updateCartBadge();

    message.textContent = `Заказ №${data.order.id} успешно оформлен.`;

    showToast("Заказ успешно оформлен");

    setTimeout(() => {
        closeModal("checkoutModal");
    }, 1200);
}

function showToast(message) {
    const container = document.getElementById("toastContainer");

    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast";

    toast.innerHTML = `
        <span class="toast-icon">✓</span>

        <span class="toast-message">
            ${message}
        </span>

        <button class="toast-close">
            ×
        </button>
    `;

    const closeButton = toast.querySelector(".toast-close");

    closeButton.addEventListener("click", function () {
        removeToast(toast);
    });

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("show");
    }, 10);

    setTimeout(() => {
        removeToast(toast);
    }, 2500);
}

function removeToast(toast) {
    toast.classList.remove("show");
    toast.classList.add("hide");

    setTimeout(() => {
        toast.remove();
    }, 300);
}

loadProducts();
updateUserMenu();
updateCartBadge();

async function openOrdersHistory() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser) {
        openModal("loginModal");
        return;
    }

    await loadOrdersHistory(currentUser.id);

    openModal("historyModal");
}

async function loadOrdersHistory(userId) {
    const historyContainer = document.getElementById("ordersHistory");

    historyContainer.innerHTML = "<p class='empty-history'>Загружаем историю...</p>";

    const response = await fetch(`${API_URL}/orders/${userId}`);
    const orders = await response.json();

    if (!response.ok) {
        historyContainer.innerHTML = "<p class='empty-history'>Не удалось загрузить историю заказов.</p>";
        return;
    }

    if (orders.length === 0) {
        historyContainer.innerHTML = "<p class='empty-history'>История заказов пока пустая.</p>";
        return;
    }

    historyContainer.innerHTML = "";

    orders.forEach(order => {
        const orderCard = document.createElement("div");
        orderCard.className = "order-history-card";

        const itemsHtml = order.items.map(item => {
            return `
                <div class="order-history-item">
                    <span>${item.name}</span>
                    <span>${item.price} ₽ × ${item.quantity}</span>
                </div>
            `;
        }).join("");

        orderCard.innerHTML = `
            <div class="order-history-header">
                <div>
                    <h3>Заказ №${order.id}</h3>
                    <p>${formatOrderDate(order.created_at)}</p>
                </div>

                <span class="order-status">${translateStatus(order.status)}</span>
            </div>

            <div class="order-history-items">
                ${itemsHtml}
            </div>

            <div class="order-history-footer">
                <span>${order.customer_address}</span>
                <strong>${order.total_price} ₽</strong>
            </div>
        `;

        historyContainer.appendChild(orderCard);
    });
}

function translateStatus(status) {
    const statuses = {
        created: "Создан",
        cooking: "Готовится",
        delivering: "Доставка",
        completed: "Завершён",
        cancelled: "Отменён"
    };

    return statuses[status] || status;
}

function formatOrderDate(dateString) {
    const date = new Date(dateString);

    return date.toLocaleString("ru-RU");
}

async function openAdminPanel() {
    await loadAdminOrders();
    openModal("adminModal");
}

async function loadAdminOrders() {
    const container = document.getElementById("adminOrders");

    container.innerHTML = "<p class='empty-history'>Загружаем заказы...</p>";

    const response = await fetch(`${API_URL}/admin/orders`);
    const orders = await response.json();

    if (!response.ok) {
        container.innerHTML = "<p class='empty-history'>Не удалось загрузить заказы.</p>";
        return;
    }

    if (orders.length === 0) {
        container.innerHTML = "<p class='empty-history'>Заказов пока нет.</p>";
        return;
    }

    container.innerHTML = "";

    orders.forEach(order => {
        const card = document.createElement("div");
        card.className = "admin-order-card";

        const itemsHtml = order.items.map(item => {
            return `
                <div class="admin-order-item">
                    <span>${item.name}</span>
                    <span>${item.price} ₽ × ${item.quantity}</span>
                </div>
            `;
        }).join("");

        card.innerHTML = `
            <div class="admin-order-header">
                <div>
                    <h3>Заказ №${order.id}</h3>
                    <p>${order.user_email}</p>
                    <p>${formatOrderDate(order.created_at)}</p>
                </div>

                <select onchange="changeOrderStatus(${order.id}, this.value)">
                    <option value="created" ${order.status === "created" ? "selected" : ""}>Создан</option>
                    <option value="cooking" ${order.status === "cooking" ? "selected" : ""}>Готовится</option>
                    <option value="delivering" ${order.status === "delivering" ? "selected" : ""}>Доставка</option>
                    <option value="completed" ${order.status === "completed" ? "selected" : ""}>Завершён</option>
                    <option value="cancelled" ${order.status === "cancelled" ? "selected" : ""}>Отменён</option>
                </select>
            </div>

            <div class="admin-order-meta">
                <p><strong>Адрес:</strong> ${order.customer_address}</p>
                <p><strong>Телефон:</strong> ${order.customer_phone}</p>
            </div>

            <div class="admin-order-items">
                ${itemsHtml}
            </div>

            <div class="admin-order-total">
                Итого: ${order.total_price} ₽
            </div>
        `;

        container.appendChild(card);
    });
}

async function changeOrderStatus(orderId, status) {
    const response = await fetch(`${API_URL}/admin/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            status: status
        })
    });

    if (!response.ok) {
        showToast("Ошибка смены статуса");
        return;
    }

    showToast("Статус заказа обновлён");
    await loadAdminOrders();
}

let galleryImages = [];
let currentGalleryIndex = 0;

function initGallery() {
    const galleryItems = document.querySelectorAll(".gallery-item img");

    galleryImages = Array.from(galleryItems).map(img => img.src);

    galleryItems.forEach((img, index) => {
        img.addEventListener("click", function () {
            openGallery(index);
        });
    });
}

function openGallery(index) {
    currentGalleryIndex = index;

    const modal = document.getElementById("galleryModal");
    const modalImage = document.getElementById("galleryModalImage");

    modalImage.src = galleryImages[currentGalleryIndex];
    modal.style.display = "flex";
}

function closeGallery() {
    document.getElementById("galleryModal").style.display = "none";
}

function nextGalleryImage() {
    currentGalleryIndex++;

    if (currentGalleryIndex >= galleryImages.length) {
        currentGalleryIndex = 0;
    }

    document.getElementById("galleryModalImage").src = galleryImages[currentGalleryIndex];
}

function prevGalleryImage() {
    currentGalleryIndex--;

    if (currentGalleryIndex < 0) {
        currentGalleryIndex = galleryImages.length - 1;
    }

    document.getElementById("galleryModalImage").src = galleryImages[currentGalleryIndex];
}

document.addEventListener("keydown", function(event) {
    const modal = document.getElementById("galleryModal");

    if (!modal || modal.style.display !== "flex") {
        return;
    }

    if (event.key === "Escape") {
        closeGallery();
    }

    if (event.key === "ArrowRight") {
        nextGalleryImage();
    }

    if (event.key === "ArrowLeft") {
        prevGalleryImage();
    }
});

initGallery();