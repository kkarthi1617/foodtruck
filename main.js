  const PRODUCTS = {
    fruits: [
      { id: "f1", name: "Organic Bananas", price: 34, oldPrice: 89.68, img: "assets/cart.jpeg" },
      { id: "f2", name: "Fresh Kiwis", price: 74, oldPrice: 99.99, img: "assets/cart.jpeg" },
      { id: "f3", name: "Sweet Strawberries", price: 90, oldPrice: 329.09, img: "assets/cart.jpeg" },
      { id: "f4", name: "Golden Pineapples", price: 60, oldPrice: 99.98, img: "assets/cart.jpeg" }
    ],
    vegetables: [
      { id: "v1", name: "Organic Carrots", price: 12, oldPrice: 18.99, img: "assets/cart.jpeg" },
      { id: "v2", name: "Fresh Broccoli", price: 8, oldPrice: 12.5, img: "assets/cart.jpeg" },
      { id: "v3", name: "Cherry Tomatoes", price: 15, oldPrice: 22, img: "assets/cart.jpeg" },
      { id: "v4", name: "Organic Spinach", price: 10, oldPrice: 14.99, img: "assets/cart.jpeg" }
    ],
    bread: [
      { id: "b1", name: "Sourdough Bread", price: 8.5, oldPrice: 12, img: "assets/cart.jpeg" },
      { id: "b2", name: "Rye Bread", price: 7.5, oldPrice: 10.99, img: "assets/cart.jpeg" },
      { id: "b3", name: "Multigrain Loaf", price: 9, oldPrice: 13.5, img: "assets/cart.jpeg" },
      { id: "b4", name: "French Baguette", price: 5, oldPrice: 7.99, img: "assets/cart.jpeg" }
    ],
    meat: [
      { id: "m1", name: "Grass-Fed Beef", price: 45, oldPrice: 65, img: "assets/cart.jpeg" },
      { id: "m2", name: "Organic Chicken", price: 28, oldPrice: 42, img: "assets/cart.jpeg" },
      { id: "m3", name: "Premium Lamb", price: 55, oldPrice: 78, img: "assets/cart.jpeg" },
      { id: "m4", name: "Free-Range Eggs (12pcs)", price: 12, oldPrice: 18, img: "assets/cart.jpeg" }
    ]
  };

  let cart = [];
  let orders = JSON.parse(localStorage.getItem('organic_orders')) || [];

  function saveCart() {
    localStorage.setItem('organic_cart', JSON.stringify(cart));
    updateCartBadge();
    renderCartUI();
  }

  function loadCart() {
    const stored = localStorage.getItem('organic_cart');
    if (stored) cart = JSON.parse(stored);
    updateCartBadge();
    renderCartUI();
  }

  function updateCartBadge() {
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById('cartCountBadge');
    if (badge) badge.innerText = total;
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'position-fixed bottom-0 end-0 m-3 bg-success text-white p-2 rounded shadow';
    toast.style.zIndex = '9999';
    toast.innerHTML = `<i class="bi bi-check-circle me-2"></i>${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 1500);
  }

  function addToCart(id, name, price, img) {
    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.quantity++;
    } else {
      cart.push({ id, name, price: parseFloat(price), quantity: 1, img });
    }
    saveCart();
    showToast(`${name} added to cart!`);
  }

  function updateQuantity(id, delta) {
    const index = cart.findIndex(item => item.id === id);
    if (index !== -1) {
      const newQty = cart[index].quantity + delta;
      if (newQty <= 0) {
        cart.splice(index, 1);
      } else {
        cart[index].quantity = newQty;
      }
      saveCart();
    }
  }

  function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
  }

  function renderCartUI() {
    const container = document.getElementById('cartItemsList');
    const footer = document.getElementById('cartFooter');
    if (!container) return;

    if (cart.length === 0) {
      container.innerHTML = '<div class="text-center p-5"><i class="bi bi-bag-x fs-1"></i><p>Your cart is empty</p></div>';
      if (footer) footer.innerHTML = '';
      return;
    }

    let html = '';
    let subtotal = 0;

    cart.forEach(item => {
      const total = item.price * item.quantity;
      subtotal += total;
      html += `
        <div class="list-group-item d-flex justify-content-between align-items-center p-3">
          <div class="d-flex gap-3">
            <img src="${item.img}" width="60" height="60" class="rounded" style="object-fit:cover">
            <div>
              <h6 class="mb-0">${item.name}</h6>
              <small class="text-muted">₹${item.price}</small>
            </div>
          </div>
          <div class="text-end">
            <div class="d-flex gap-2 mb-1">
              <button class="btn btn-sm btn-outline-secondary qty-down" data-id="${item.id}">-</button>
              <span class="mx-1">${item.quantity}</span>
              <button class="btn btn-sm btn-outline-secondary qty-up" data-id="${item.id}">+</button>
            </div>
            <div class="fw-bold text-success">₹${total.toFixed(2)}</div>
            <button class="btn btn-sm btn-link text-danger p-0 remove-item" data-id="${item.id}">Remove</button>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
    const total = subtotal;
    footer.innerHTML = `
      <div class="d-flex justify-content-between mb-2"><span>Subtotal:</span><strong>₹${subtotal.toFixed(2)}</strong></div>
      <div class="d-flex justify-content-between mb-2"><span>Delivery:</span><span class="text-success">Free</span></div>
      <hr>
      <div class="d-flex justify-content-between mb-3"><strong>Total:</strong><strong class="fs-5 text-success">₹${total.toFixed(2)}</strong></div>
      <button class="btn btn-success w-100" id="proceedCheckoutBtn">Proceed to Checkout</button>
      <button class="btn btn-outline-secondary w-100 mt-2" data-bs-dismiss="offcanvas">Continue Shopping</button>
    `;

    document.querySelectorAll('.qty-up').forEach(
        btn => btn.addEventListener('click', () => updateQuantity(btn.dataset.id, 1))
    );
    document.querySelectorAll('.qty-down').forEach(
        btn => btn.addEventListener('click', () => updateQuantity(btn.dataset.id, -1))
    );
    document.querySelectorAll('.remove-item').forEach(
        btn => btn.addEventListener('click', () => removeItem(btn.dataset.id))
    );
    document.getElementById('proceedCheckoutBtn')?.addEventListener('click', () => {
      bootstrap.Offcanvas.getInstance(document.getElementById('cartOffcanvas'))?.hide();
      openCheckoutModal();
    });
  }

  function openCheckoutModal() {
    if (cart.length === 0) {
      alert("Your cart is empty");
      return;
    }
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    document.getElementById('orderSummary').innerHTML = `
      <strong>Order Summary</strong><hr>
      <div>Items: ${cart.reduce((sum, item) => sum + item.quantity, 0)}</div>
      <div>Total Amount: ₹${subtotal.toFixed(2)}</div>
    `;
    new bootstrap.Modal(document.getElementById('checkoutModal')).show();
  }

  document.getElementById('checkoutForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const name = document.getElementById('fullName').value;
    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const payment = document.getElementById('paymentMethod').value;

    if (!name || !address || !city || !payment) {
      alert("Please fill all fields");
      return;
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = {
      id: 'ORD' + Date.now(),
      date: new Date().toLocaleString(),
      items: JSON.parse(JSON.stringify(cart)),
      destination: { name, address, city, payment },
      total: subtotal,
      status: 'Confirmed'
    };

    orders.unshift(order);
    localStorage.setItem('organic_orders', JSON.stringify(orders));
    cart = [];
    saveCart();
    bootstrap.Modal.getInstance(document.getElementById('checkoutModal')).hide();
    showToast('Order placed successfully!');
    renderOrdersPage();
    document.getElementById('checkoutForm').reset();
  });

  function renderOrdersPage() {
    const container = document.getElementById('ordersListContainer');
    if (!container) return;

    if (orders.length === 0) {
      container.innerHTML = '<div class="col-md-8 text-center text-muted">No orders yet. Start shopping!</div>';
      return;
    }

    container.innerHTML = orders.map(order => `
        <div class="col-md-8 mb-3">
          <div class="card order-card shadow-sm border-start border-success border-4">
            <div class="card-body">
              <div class="d-flex justify-content-between">
                <h5 class="text-success">Order #${order.id}</h5>
                <span class="badge ${order.status === 'Cancelled' ? 'bg-secondary' : 'bg-success'}">${order.status}</span>
              </div>
              <p class="small text-muted">${order.date}</p>
              <p><strong>Deliver to:</strong> ${order.destination.name}, ${order.destination.address}, ${order.destination.city}</p>
              <p><strong>Payment:</strong> ${order.destination.payment}</p>
              <ul class="list-unstyled small">
                ${order.items.slice(0, 2).map(i => `<li>• ${i.name} x${i.quantity} = ₹${(i.price * i.quantity).toFixed(2)}</li>`).join('')}
                ${order.items.length > 2 ? '<li>...</li>' : ''}
              </ul>
              <hr>
              <div class="d-flex justify-content-between">
                <span>Total: <strong>₹${order.total.toFixed(2)}</strong></span>
                ${order.status !== 'Cancelled' ? `<button class="btn btn-sm btn-outline-danger cancel-order" data-id="${order.id}">Cancel Order</button>` : '<span class="text-muted">Cancelled</span>'}
              </div>
            </div>
          </div>
        </div>
      `).join('');

    document.querySelectorAll('.cancel-order').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.dataset.id;
        if (confirm('Are you sure you want to cancel this order?')) {
          const index = orders.findIndex(o => o.id === orderId);
          if (index !== -1) {
            orders[index].status = 'Cancelled';
            localStorage.setItem('organic_orders', JSON.stringify(orders));
            renderOrdersPage();
            showToast('Order cancelled successfully');
          }
        }
      });
    });
  }

  function renderProducts() {
    Object.keys(PRODUCTS).forEach(category => {
      const row = document.getElementById(category + 'Row');
      if (row) {
        row.innerHTML = PRODUCTS[category].map(product => `
          <div class="col-md-6 col-lg-3">
            <div class="featured-product-card p-3 h-100 border rounded-4 shadow-sm">
              <img src="${product.img}" class="img-fluid rounded mb-3 w-100" style="height: 180px; object-fit: contain">
              <h5>${product.name}</h5>
              <div><span class="price-new fw-bold">₹${product.price.toFixed(2)}</span> <span class="price-old ms-2">₹${product.oldPrice.toFixed(2)}</span></div>
              <button class="btn btn-sm btn-outline-success mt-3 rounded-pill w-100 add-prod-btn" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}" data-img="${product.img}"><i class="bi bi-cart"></i> Add to Cart</button>
            </div>
          </div>
        `).join('');
      }
    });

    document.querySelectorAll('.add-prod-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        addToCart(btn.dataset.id, btn.dataset.name, btn.dataset.price, btn.dataset.img);
      });
    });
  }

  function showPage(pageId) {
    document.querySelectorAll('.page-container').forEach(page => page.classList.remove('active-page'));
    document.getElementById(pageId + 'Page').classList.add('active-page');
    window.scrollTo(0, 0);
    if (pageId === 'orders') renderOrdersPage();
  }

  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showPage(el.dataset.page);
    });
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function() {
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      this.classList.add('active');
    });
  });

  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      addToCart(btn.dataset.id, btn.dataset.name, btn.dataset.price, btn.dataset.img);
    });
  });

  document.getElementById('contactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thank you! We will get back to you soon.');
    e.target.reset();
  });

  loadCart();
  renderProducts();
  renderOrdersPage();
 