// admin/admin.js

// Загрузка товаров
async function loadProducts() {
  try {
    const res = await fetch("/api/products");
    const data = await res.json();

    const container = document.getElementById("products");

    if (!data.length) {
      container.innerHTML = "<p>Товаров пока нет</p>";
      return;
    }

    container.innerHTML = data.map(p => `
      <div class="admin-card">
        <h4>${p.title}</h4>
        <div class="admin-price">${p.price} ₽</div>
        <div class="admin-buttons">
          <button onclick="editProduct(${p.id})">Редактировать</button>
          <button onclick="deleteProduct(${p.id})" class="danger">Удалить</button>
        </div>
      </div>
    `).join("");

  } catch (err) {
    console.error("Ошибка загрузки товаров:", err);
  }
}


// Удаление товара
async function deleteProduct(id) {
  if (!confirm("Удалить товар?")) return;

  try {
    await fetch("/api/products/" + id, {
      method: "DELETE"
    });

    loadProducts();

  } catch (err) {
    console.error("Ошибка удаления:", err);
  }
}


// Редактирование (пока просто переход)
function editProduct(id) {
    window.location.href = `/admin/edit-product.html?id=${id}`;
}


// Загрузка заказов
async function loadOrders() {
  try {
    const res = await fetch("/api/orders");
    const data = await res.json();

    const container = document.getElementById("orders");

    if (!data.length) {
      container.innerHTML = "<p>Заказов пока нет</p>";
      return;
    }

    container.innerHTML = data.map(o => `
      <div class="order-card">
        <strong>${o.customer}</strong><br>
        📞 ${o.phone}<br>
        📲 ${o.telegram}<br>
        🛍 ${JSON.parse(o.items).map(p => p.title).join(", ")}
      </div>
    `).join("");

  } catch (err) {
    console.error("Ошибка загрузки заказов:", err);
  }
}


// Запуск
loadProducts();
loadOrders();