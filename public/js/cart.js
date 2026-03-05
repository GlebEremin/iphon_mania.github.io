let cart=JSON.parse(localStorage.getItem("cart")||"[]");
function renderCart(){
  document.getElementById("items").innerHTML=cart.map((p,i)=>`
    <div class="cart-card">
      <img src="${p.images.split(",")[0]}">
      <h3>${p.title}</h3><div class="price">${p.price} ₽</div>
      <button onclick="removeItem(${i})">Удалить</button>
    </div>`).join("");
}
function removeItem(i){cart.splice(i,1);localStorage.setItem("cart",JSON.stringify(cart));renderCart();}
function checkout(){
  const name=document.getElementById("name").value.trim();
  const phone=document.getElementById("phone").value.trim();
  const telegram=document.getElementById("telegram").value.trim();
  if(!name||!phone||!telegram){alert("Заполните все поля!");return;}
  fetch("/api/order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({customer:name,phone,telegram,items:cart})})
  .then(()=>{alert("Заказ отправлен!");localStorage.removeItem("cart");cart=[];renderCart();});
}
function goHome(){window.location.href="/";}
renderCart();