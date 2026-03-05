fetch("/api/products").then(r=>r.json()).then(data=>{
  document.getElementById("catalog").innerHTML=data.map(p=>`
    <div class="cart-card">
      <img src="${p.images.split(",")[0]||'https://via.placeholder.com/300'}">
      <h3>${p.title}</h3>
      <div class="price">${p.price} ₽</div>
      <button onclick="window.location.href='product.html?id=${p.id}'">Подробнее</button>
    </div>`).join("");
});