const products = [
  { id: 1, name: "Analgan", price: 6.50, category: "analgesicos", img: "./img/analgan.JPEG" },
  { id: 2, name: "Febrax", price: 0.50, category: "analgesicos", img: "./img/febrax.WEBP" },
  { id: 3, name: "Diclofenaco", price: 0.25, category: "analgesicos", img: "./img/diclofenaco.JPG" },
  { id: 4, name: "Lemonflu", price: 0.20, category: "analgesicos", img: "./img/lemonflu.JPG" },
  { id: 5, name: "Complejo B", price: 3.00, category: "vitaminas", img: "./img/complejob.JPG" },
  { id: 6, name: "Hierro bebible", price: 0.25, category: "vitaminas", img: "./img/hierro.JPG" },
  { id: 7, name: "Vitamina D", price: 5.00, category: "vitaminas", img: "./img/vitaminaD3.JPG" },
  { id: 8, name: "Leche para bebé", price: 25.00, category: "bebes", img: "./img/leche.JPG" },
  { id: 9, name: "Pañales paquete x25", price: 5.00, category: "bebes", img: "./img/panales.JPG" },
  { id: 10, name: "Pañitos húmedos", price: 2.50, category: "bebes", img: "./img/panitos.JPG" }
];

const chatbotResponses = {
  gripe: "Para la gripe, te recomendamos Lemonflu. Es excelente para aliviar los síntomas gripales. ¿Te interesa?",
  fiebre: "Para la fiebre, Febrax es la opción perfecta. Es rápido y efectivo. ¿Deseas agregarlo al carrito?",
  dolor: "Para el dolor, recomendamos Analgan o Diclofenaco. ¿Cuál prefieres?",
  vitaminas: "Tenemos Complejo B, Vitamina D y Hierro bebible. Muy buenos para tu salud.",
  bebes: "Para bebés, ofrecemos leche, pañales y artículos de cuidado. ¿Qué necesitas?",
  precio: "Nuestros precios son muy competitivos. ¿Cuál producto te interesa?",
  envio: "Ofrecemos envío rápido en 2 horas. También puedes retirar en tienda.",
  promocion: "¡Tenemos 20% descuento en Vitaminas esta semana!",
  default: "Cuéntame qué medicamento buscas y te ayudaré a encontrarlo."
};

let cart = [];
let currentCategory = 'all';
let chatbotOpen = false;
let offersVisible = false;
let darkModeEnabled = localStorage.getItem('darkMode') === 'true';

// DOM Elements
const productList = document.getElementById('productList');
const cartCount = document.getElementById('cartCount');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const cartDrawer = document.getElementById('cartDrawer');
const btnCart = document.getElementById('btnCart');
const chatbot = document.getElementById('chatbot');
const chatToggle = document.getElementById('chatToggle');
const toggleChat = document.getElementById('toggleChat');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');
const categoryBtns = document.querySelectorAll('.category-btn');
const btnDarkMode = document.getElementById('btnDarkMode');
const search = document.getElementById('search');
const btnSearch = document.getElementById('btnSearch');

const offersProducts = [
  { id: 1, name: "Analgan - 40% OFF", price: 3.90, original: 6.50, category: "analgesicos", img: "./img/analgan.JPEG" },
  { id: 2, name: "Febrax - 50% OFF", price: 0.25, original: 0.50, category: "analgesicos", img: "./img/febrax.WEBP" },
  { id: 4, name: "Lemonflu - 45% OFF", price: 0.11, original: 0.20, category: "analgesicos", img: "./img/lemonflu.JPG" },
  { id: 7, name: "Vitamina D - 35% OFF", price: 3.25, original: 5.00, category: "vitaminas", img: "./img/vitaminaD3.JPG" },
  { id: 6, name: "Hierro bebible - 50% OFF", price: 0.13, original: 0.25, category: "vitaminas", img: "./img/hierro.JPG" }
];

// Render Products
function renderProducts(list) {
  productList.innerHTML = '';
  list.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}" />
      <h4>${p.name}</h4>
      <div class="price">$${p.price.toFixed(2)}</div>
      <button data-id="${p.id}" class="addBtn">Agregar</button>
    `;
    productList.appendChild(card);
  });
  document.querySelectorAll('.addBtn').forEach(btn => {
    btn.addEventListener('click', () => toggleCart(Number(btn.dataset.id)));
  });
}

// Filter by Category
function filterByCategory(category) {
  currentCategory = category;
  const filtered = category === 'all' ? products : products.filter(p => p.category === category);
  renderProducts(filtered);
  updateActiveCategory();
}

function updateActiveCategory() {
  categoryBtns.forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.category === currentCategory) {
      btn.classList.add('active');
    }
  });
}

// Cart Management
function toggleCart(id) {
  const found = cart.find(c => c.id === id);
  if (found) {
    cart = cart.filter(c => c.id !== id);
  } else {
    const p = products.find(pr => pr.id === id);
    cart.push({ ...p });
  }
  renderCart();
}

function renderCart() {
  cartItemsEl.innerHTML = '';
  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p style="text-align: center; color: #999;">Carrito vacío</p>';
    cartCount.textContent = '0';
    cartTotalEl.textContent = '0.00';
    return;
  }
  let total = 0;
  cart.forEach(item => {
    const div = document.createElement('div');
    div.innerHTML = `<span>${item.name} - $${item.price.toFixed(2)}</span><button data-id="${item.id}" class="rm">X</button>`;
    cartItemsEl.appendChild(div);
    total += item.price;
  });
  cartCount.textContent = cart.length;
  cartTotalEl.textContent = total.toFixed(2);
  document.querySelectorAll('.rm').forEach(btn => {
    btn.addEventListener('click', () => toggleCart(Number(btn.dataset.id)));
  });
}

// Chatbot Functions
function addChatMessage(text, isUser = false) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `chat-message ${isUser ? 'user' : 'bot'}`;
  messageDiv.innerHTML = `<p>${text}</p>`;
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getBotResponse(userMessage) {
  const lower = userMessage.toLowerCase();
  for (let key in chatbotResponses) {
    if (lower.includes(key)) {
      return chatbotResponses[key];
    }
  }
  return chatbotResponses.default;
}

function toggleChatbot() {
  chatbotOpen = !chatbotOpen;
  chatbot.classList.toggle('hidden', !chatbotOpen);
  chatToggle.classList.toggle('hidden', chatbotOpen);
}

function openAppointmentModal() {
  appointmentModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeAppointmentForm() {
  appointmentModal.classList.add('hidden');
  document.body.style.overflow = 'auto';
  appointmentForm.reset();
}

function handleAppointmentSubmit(e) {
  e.preventDefault();
  const formData = {
    firstName: document.getElementById('firstName').value,
    lastName: document.getElementById('lastName').value,
    age: document.getElementById('age').value,
    idNumber: document.getElementById('idNumber').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    timestamp: new Date().toLocaleString()
  };

  console.log('[v0] Cita agendada:', formData);

  // Mostrar confirmación
  alert(`¡Cita confirmada!\n\nNombre: ${formData.firstName} ${formData.lastName}\nTeléfono: ${formData.phone}\nNos pondremos en contacto pronto.`);
  
  closeAppointmentForm();
}

// Render Offers
function renderOffers() {
  offersList.innerHTML = '';
  offersProducts.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}" />
      <h4>${p.name}</h4>
      <div class="price" style="text-decoration: line-through; color: #999; font-size: 0.9rem;">$${p.original.toFixed(2)}</div>
      <div class="price">$${p.price.toFixed(2)}</div>
      <button data-id="${p.id}" class="addBtn">Agregar</button>
    `;
    offersList.appendChild(card);
  });
  document.querySelectorAll('.addBtn').forEach(btn => {
    btn.addEventListener('click', () => toggleCart(Number(btn.dataset.id)));
  });
}

// Toggle Offers
function toggleOffers() {
  offersVisible = !offersVisible;
  if (offersVisible) {
    offersSection.classList.remove('hidden');
    btnViewOffers.style.display = 'none';
    btnHideOffers.style.display = 'block';
    renderOffers();
  } else {
    offersSection.classList.add('hidden');
    btnViewOffers.style.display = 'block';
    btnHideOffers.style.display = 'none';
  }
}

function toggleDarkMode() {
  darkModeEnabled = !darkModeEnabled;
  document.body.classList.toggle('dark-mode', darkModeEnabled);
  localStorage.setItem('darkMode', darkModeEnabled);
  btnDarkMode.textContent = darkModeEnabled ? '☀️' : '🌙';
}

function initializeDarkMode() {
  if (darkModeEnabled) {
    document.body.classList.add('dark-mode');
    btnDarkMode.textContent = '☀️';
  }
}

function searchProducts(query) {
  if (!query.trim()) {
    renderProducts(currentCategory === 'all' ? products : products.filter(p => p.category === currentCategory));
    return;
  }

  const results = products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
  
  if (results.length === 0) {
    productList.innerHTML = `
      <div class="no-results" style="grid-column: 1/-1;">
        <p>Actualmente este producto no lo tenemos en stock</p>
        <p style="color: var(--text-secondary); font-size: 0.95rem; margin-top: 12px;">Intenta buscando otro producto</p>
      </div>
    `;
  } else {
    renderProducts(results);
  }
}

// Event Listeners
categoryBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterByCategory(btn.dataset.category);
  });
});

btnSearch.addEventListener('click', () => {
  searchProducts(search.value);
});

search.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    searchProducts(search.value);
  }
});

btnDarkMode.addEventListener('click', toggleDarkMode);

chatToggle.addEventListener('click', toggleChatbot);
chatToggle.addEventListener('click', toggleChatbot);

chatSend.addEventListener('click', () => {
  const message = chatInput.value.trim();
  if (message) {
    addChatMessage(message, true);
    chatInput.value = '';
    setTimeout(() => {
      const response = getBotResponse(message);
      addChatMessage(response, false);
    }, 400);
  }
});

chatInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    chatSend.click();
  }
});

toggleChat.addEventListener('click', toggleChatbot);

// Event Listeners para Modal
btnAgendar.addEventListener('click', openAppointmentModal);
closeModal.addEventListener('click', closeAppointmentForm);
appointmentForm.addEventListener('submit', handleAppointmentSubmit);

// Cerrar modal al hacer clic fuera
appointmentModal.addEventListener('click', (e) => {
  if (e.target === appointmentModal) {
    closeAppointmentForm();
  }
});

// Initialize
initializeDarkMode();
renderProducts(products);
renderCart();
updateActiveCategory();
