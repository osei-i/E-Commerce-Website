const API_URL = "https://fakestoreapi.com/products";
const PLACEHOLDER = "https://via.placeholder.com/300x300?text=No+Image";

let cart = JSON.parse(localStorage.getItem("cart")) || [];


function getImage(image) {
  if (!image || typeof image !== "string") return PLACEHOLDER;
  if (image.startsWith("http")) return image;
  return PLACEHOLDER;
}

function fetchProducts() {
  fetch(API_URL)
    .then((res) => res.json())
    .then((products) => renderProducts(products))
    .catch((err) => {
      console.error("Error fetching products:", err);
      const container = document.getElementById("products");
      if (container) {
        container.innerHTML = "<p>❌ Failed to load products.</p>";
      }
    });
}

function renderProducts(products) {
  const container = document.getElementById("products");
  if (!container) return;

  let html = "";
  products.forEach((p) => {
    html += `
      <div class="product-card">
        <img src="${getImage(p.image)}" 
             alt="${p.title}" 
             onerror="this.src='${PLACEHOLDER}'">
        <h3>${p.title}</h3>
        <p>$${Number(p.price)}</p>
        <button onclick="addToCart(${p.id}, '${p.title.replace(
      /'/g,
      ""
    )}', ${Number(p.price)}, '${getImage(p.image)}')">Add to Cart</button>
      </div>
    `;
  });

  container.innerHTML = html;
}



function addToCart(id, title, price, image) {
  price = Number(price) || 0;
  let existing = cart.find((i) => i.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id, title, price, image, qty: 1 });
  }
  saveCart();
  updateCartCount();
}

function updateCart() {
  const cartDiv = document.getElementById("cart");
  if (!cartDiv) return;

  if (cart.length === 0) {
    cartDiv.innerHTML = "<p>Your cart is empty.</p>";
    return;
  }

  let itemsHTML = "";
  cart.forEach((i) => {
    itemsHTML += `
      <div class="cart-item">
        <img src="${i.image}" alt="${i.title}" 
             onerror="this.src='https://via.placeholder.com/100x100?text=No+Image'">
        <h4>${i.title}</h4>
        <p>Qty: ${i.qty}</p>
        <p>Price: $${i.price}</p>
        <button onclick="removeFromCart(${i.id})">Remove</button>
      </div>
    `;
  });

  let total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  cartDiv.innerHTML = `
    ${itemsHTML}
    <h3>Total: $${total.toFixed(2)}</h3>
    <button onclick="location.hash='#/checkout'">Proceed to Checkout</button>
  `;
}

function removeFromCart(id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart();
  updateCart();
  updateCartCount();
}

function updateCartCount() {
  const el = document.getElementById("cart-count");
  if (el) {
    el.textContent = cart.reduce((sum, i) => sum + i.qty, 0);
  }
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}


function renderCheckout() {
  const checkoutDiv = document.getElementById("checkout");
  if (!checkoutDiv) return;

  if (cart.length === 0) {
    checkoutDiv.innerHTML = "<p>Your cart is empty.</p>";
    return;
  }

  let itemsHTML = "";
  cart.forEach((i) => {
    itemsHTML += `<li>${i.title} x ${i.qty} = $${(i.price * i.qty).toFixed(
      2
    )}</li>`;
  });

  let total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  checkoutDiv.innerHTML = `
    <h2>Checkout</h2>
    <form id="checkout-form">
      <label>Name: <input type="text" required></label>
      <label>Email: <input type="email" required></label>
      <label>Address: <input type="text" required></label>
      <label>Phone: <input type="tel" required></label>
      <h3>Order Summary</h3>
      <ul>${itemsHTML}</ul>
      <h3>Total: $${total.toFixed(2)}</h3>
      <button type="submit">Place Order</button>
    </form>
  `;

  document
    .getElementById("checkout-form")
    .addEventListener("submit", (e) => {
      e.preventDefault();
      alert("✅ Order placed successfully!");
      cart = [];
      saveCart();
      updateCartCount();
      location.hash = "#/"; // back to home
    });
}




function router() {
  const hash = location.hash || "#/";
  document.querySelectorAll("section").forEach((sec) => (sec.style.display = "none"));

  if (hash === "#/" || hash === "#/shop") {
    document.getElementById("home").style.display = "block";
    fetchProducts();
  } else if (hash === "#/cart") {
    document.getElementById("cart-page").style.display = "block";
    updateCart();
  } else if (hash === "#/checkout") {
    document.getElementById("checkout-page").style.display = "block";
    renderCheckout();
  }
}


window.addEventListener("hashchange", router);
window.addEventListener("load", () => {
  router();
  updateCartCount();
});
