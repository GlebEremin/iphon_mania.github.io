function getId(){return new URLSearchParams(window.location.search).get("id");}
async function loadProduct(){
  const id=getId();
  const res=await fetch("/api/products/"+id);
  const p=await res.json();
  const images=p.images.split(",").map(url=>`<img src="${url}">`).join("");
  document.getElementById("product-card").innerHTML=`
    <div class="cart-card">${images}
    <h3>${p.title}</h3><div class="price">${p.price} ₽</div>
    <p>${p.description}</p>
    <p><strong>Плюсы:</strong> ${p.pros||'—'}</p>
    <p><strong>Минусы:</strong> ${p.cons||'—'}</p>
    <button onclick='addToCart(${JSON.stringify(p)})'>В корзину</button>
    </div>`;
}
function addToCart(product){let cart=JSON.parse(localStorage.getItem("cart")||"[]");cart.push(product);localStorage.setItem("cart",JSON.stringify(cart));alert("Добавлено в корзину!");}
function goBack(){window.history.back();}
loadProduct();