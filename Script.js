const GEMINI_API_KEY = "your API Key";
const WHATSAPP_NUMBER = "917905885948";
const DELIVERY_CHARGE = 69;      
const FREE_DELIVERY_ABOVE = 499;  

const products = [
    { 
        id: 1, 
        name: "Ecoसार Herbal Shampoo (100ml)", 
        size: "100ml Travel & Trial Pack",
        desc: "100% Herbal & Natural Formula with Amla, Reetha, Shikakai & Bhringraj. Paraben & Sulphate Free.", 
        price: 179, 
        image: "Ecosaar herbal Shampoo 100ml.png"
    },
    { 
        id: 2, 
        name: "Ecoसार Herbal Shampoo (200ml)", 
        size: "200ml Regular Care Pack",
        desc: "Reduces hair fall, fights dandruff, and gives naturally radiant, stronger & smoother hair.", 
        price: 349, 
        image: "Ecosaar herbal Shampoo 200ml.png"
    },
    { 
        id: 3, 
        name: "Ecoसार Herbal Shampoo (500ml)", 
        size: "500ml Family Value Pack",
        desc: "Complete herbal nourishment for healthy scalp and shiny hair. Pure, Safe & Natural daily care.", 
        price: 849, 
        image: "Ecosaar herbal Shampoo 500ml.png"
    }
];
// Cart ko localStorage 
let cart = JSON.parse(localStorage.getItem("ecosaar_cart")) || [];

function saveCart() {
    localStorage.setItem("ecosaar_cart", JSON.stringify(cart));
}

// Render Products 
const productList = document.getElementById("product-list");
productList.innerHTML = products.map(p => `
    <div class="card">
        <div>
            <img src="${p.image}" alt="${p.name}">
            <span class="size-badge">${p.size}</span>
            <h3>${p.name}</h3>
            <p>${p.desc}</p>
        </div>
        <div>
            <span class="price">₹${p.price}</span>
            <button class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
        </div>
    </div>
`).join("");

function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    saveCart();
    updateCart();
}

function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        cart = cart.filter(i => i.id !== id);
    }
    saveCart();
    updateCart();
}

function removeItem(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    updateCart();
}

function updateCart() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    document.getElementById("cart-count").innerText = totalCount;
    document.getElementById("cart-total").innerText = totalAmount;

    const cartItems = document.getElementById("cart-items");
    if (cart.length === 0) {
        cartItems.innerHTML = `<p class="empty-cart">Your cart is empty.</p>`;
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <strong>${item.name}</strong>
                <span>₹${item.price} × ${item.qty} = ₹${item.price * item.qty}</span>
            </div>
            <div class="qty-controls">
                <button onclick="changeQty(${item.id}, -1)">-</button>
                <span>${item.qty}</span>
                <button onclick="changeQty(${item.id}, 1)">+</button>
                <button class="remove-btn" onclick="removeItem(${item.id})">✖</button>
            </div>
        </div>
    `).join("");
}


updateCart();
function toggleCart() {
    document.getElementById("cart-sidebar").classList.toggle("open");
}

// Amazon/Flipkart Style Checkout & Payment Logic
let selectedPaymentMode = "UPI";
let selectedUpiApp = "";
let customerDetails = {};

function calculateFinalAmount() {
    const subtotal = parseInt(document.getElementById("cart-total").innerText);
    const deliveryFee = subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_CHARGE;
    const grandTotal = subtotal + deliveryFee;
    return { subtotal, deliveryFee, grandTotal };
}

function openCheckoutModal() {
    if (cart.length === 0) {
        alert("Your cart is empty! Please add an Ecoसार shampoo pack first.");
        return;
    }
    const { subtotal, deliveryFee, grandTotal } = calculateFinalAmount();

    document.getElementById("summary-subtotal").innerText = subtotal;
    const feeEl = document.getElementById("delivery-fee-display");
    if (feeEl) {
        if (deliveryFee === 0) {
            feeEl.innerText = "FREE";
            feeEl.style.color = "#2d6a4f";
        } else {
            feeEl.innerText = "₹" + deliveryFee;
            feeEl.style.color = "#333";
        }
    }

    document.getElementById("modal-total").innerText = grandTotal;
    document.getElementById("btn-pay-amt").innerText = grandTotal;

    // Load saved address if customer visited before
    const savedAddress = JSON.parse(localStorage.getItem("ecosaar_customer_address"));
    if (savedAddress) {
        document.getElementById("cust-name").value = savedAddress.name || "";
        document.getElementById("cust-phone").value = savedAddress.phone || "";
        document.getElementById("cust-pincode").value = savedAddress.pincode || "";
        document.getElementById("cust-city").value = savedAddress.city || "";
        document.getElementById("cust-address").value = savedAddress.address || "";
    }

    document.getElementById("checkout-step-title").innerText = "Step 1 of 2: Delivery Address";
    document.getElementById("address-form").classList.remove("hidden");
    document.getElementById("payment-step").classList.add("hidden");

    toggleCart();
    document.getElementById("checkout-modal").classList.remove("hidden");
}

function closeCheckoutModal() {
    document.getElementById("checkout-modal").classList.add("hidden");
}

function goToPaymentStep(e) {
    e.preventDefault();
    customerDetails = {
        name: document.getElementById("cust-name").value.trim(),
        phone: document.getElementById("cust-phone").value.trim(),
        pincode: document.getElementById("cust-pincode").value.trim(),
        city: document.getElementById("cust-city").value.trim(),
        address: document.getElementById("cust-address").value.trim()
    };

    // Save address in customer's browser for future orders
    localStorage.setItem("ecosaar_customer_address", JSON.stringify(customerDetails));

    document.getElementById("preview-name").innerText = customerDetails.name;
    document.getElementById("preview-pincode").innerText = customerDetails.pincode;
    document.getElementById("preview-addr").innerText = `${customerDetails.address}, ${customerDetails.city}`;

    document.getElementById("checkout-step-title").innerText = "Step 2 of 2: Payment Options";
    document.getElementById("address-form").classList.add("hidden");
    document.getElementById("payment-step").classList.remove("hidden");
}


function backToAddress() {
    document.getElementById("checkout-step-title").innerText = "Step 1 of 2: Delivery Address";
    document.getElementById("payment-step").classList.add("hidden");
    document.getElementById("address-form").classList.remove("hidden");
}

function setUpiApp(appName) {
    selectedUpiApp = appName;
    document.querySelectorAll(".upi-pill").forEach(pill => {
        pill.classList.remove("active-upi");
        if (pill.innerText.includes(appName.split(" ")[0])) {
            pill.classList.add("active-upi");
        }
    });
}

function selectPayment(mode, element) {
    selectedPaymentMode = mode;
    document.querySelectorAll(".pay-option").forEach(opt => {
        opt.classList.remove("selected");
        opt.querySelector("input[type='radio']").checked = false;
    });
    element.classList.add("selected");
    element.querySelector("input[type='radio']").checked = true;

    document.querySelectorAll(".pay-details").forEach(det => det.classList.add("hidden"));
    document.getElementById("details-" + mode).classList.remove("hidden");

    const { grandTotal } = calculateFinalAmount();
    const btn = document.getElementById("final-pay-btn");
    if (mode === "COD") {
        btn.innerHTML = `Place COD Order (₹${grandTotal})`;
    } else {
        btn.innerHTML = `Pay ₹${grandTotal} & Place Order`;
    }
}

function completePaymentOrder() {
    const { subtotal, deliveryFee, grandTotal } = calculateFinalAmount();
    let paymentInfo = selectedPaymentMode;

    if (selectedPaymentMode === "UPI") {
        const upiId = document.getElementById("upi-id-input").value.trim();
        if (upiId) {
            paymentInfo = `UPI (${upiId})`;
        } else if (selectedUpiApp) {
            paymentInfo = `UPI (${selectedUpiApp})`;
        } else {
            paymentInfo = "UPI (GPay / PhonePe / Paytm)";
        }
    } else if (selectedPaymentMode === "Card") {
        const cardNum = document.getElementById("card-num").value.trim();
        if (cardNum.length < 12) {
            alert("Please enter a valid 16-digit card number.");
            return;
        }
        paymentInfo = `Card ending in ${cardNum.slice(-4)}`;
    } else if (selectedPaymentMode === "Wallet") {
        paymentInfo = `Wallet (${document.getElementById("wallet-select").value})`;
    } else if (selectedPaymentMode === "NetBanking") {
        paymentInfo = `Net Banking (${document.getElementById("bank-select").value})`;
    } else if (selectedPaymentMode === "PayLater") {
        paymentInfo = `EMI / Pay Later (${document.getElementById("paylater-select").value})`;
    } else if (selectedPaymentMode === "COD") {
        paymentInfo = "Cash on Delivery (COD)";
    }

    let itemList = cart.map((item, i) => `${i + 1}. ${item.name} - ₹${item.price}`).join("%0A");
    let feeText = deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`;

    let message = `*New Order - Ecoसार Herbal Shampoo*%0A%0A` +
                  `*Customer:* ${customerDetails.name}%0A` +
                  `*Phone:* ${customerDetails.phone}%0A` +
                  `*Address:* ${customerDetails.address}, ${customerDetails.city} - ${customerDetails.pincode}%0A` +
                  `*Payment Method:* ${paymentInfo}%0A%0A` +
                  `*Items Ordered:*%0A${itemList}%0A%0A` +
                  `*Subtotal:* ₹${subtotal}%0A` +
                  `*Delivery Fee:* ${feeText}%0A` +
                  `*Grand Total: ₹${grandTotal}*`;

    alert(`Order Confirmed via ${paymentInfo}! Redirecting to WhatsApp for instant order receipt.`);
    const waHost = "https://" + "wa.me/";
    window.open(waHost + WHATSAPP_NUMBER + "?text=" + message, "_blank");

    cart = [];
    updateCart();
    closeCheckoutModal();
    document.getElementById("address-form").reset();
}

// AI Assistant Logic with Gemini API
function toggleChat() {
    document.getElementById("chat-box").classList.toggle("hidden");
}

function handleKeyPress(e) {
    if (e.key === "Enter") sendMessage();
}

async function sendMessage() {
    const input = document.getElementById("user-input");
    const text = input.value.trim();
    if (!text) return;

    const messages = document.getElementById("chat-messages");
    messages.innerHTML += `<div class="user-msg">${text}</div>`;
    input.value = "";

    const loadingId = "loading-" + Date.now();
    messages.innerHTML += `<div class="bot-msg" id="${loadingId}">Thinking...</div>`;
    messages.scrollTop = messages.scrollHeight;

    const systemPrompt = `You are a friendly and knowledgeable Hair Care Expert for "Ecoसार Herbal Shampoo" (Tagline: Nature's Care for Your Hair).
    Our shampoo is 100% Herbal & Natural, Paraben-Free, and Sulphate-Free, made with Amla, Reetha, Shikakai, and Bhringraj.
    Benefits: Reduces hair fall, fights dandruff, promotes a healthy scalp, and makes hair stronger, softer, and shinier.
    Available Pack Sizes:
    1. ID: 1 | Name: "Ecoसार Herbal Shampoo (100ml)" | Price: ₹179 | Best for: trial, travel, first-time users.
    2. ID: 2 | Name: "Ecoसार Herbal Shampoo (200ml)" | Price: ₹349 | Best for: regular individual hair care (most popular).
    3. ID: 3 | Name: "Ecoसार Herbal Shampoo (500ml)" | Price: ₹849 | Best for: family use and best value (includes FREE delivery).

    Answer the customer's question concisely in English or Hinglish (2-3 short sentences max).
    Recommend the most suitable pack size based on their need and end your message with the exact tag [RECOMMEND:ID] (e.g., [RECOMMEND:1], [RECOMMEND:2], or [RECOMMEND:3]). Do not use markdown formatting.`;

    try {
        const host = "generativelanguage" + ".googleapis.com";
        const path = "/v1beta/models/" + "gemini-3.5-flash-lite";
        const endpoint = "https://" + host + path + ":generateContent?key=";
        const response = await fetch(endpoint + GEMINI_API_KEY, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: systemPrompt + "\n\nCustomer: " + text }]
                }]
            })
        });

        const data = await response.json();
        document.getElementById(loadingId).remove();

        if (data.error) {
            messages.innerHTML += `<div class="bot-msg">Error: ${data.error.message}</div>`;
            return;
        }

        let aiReply = data.candidates[0].content.parts[0].text;
        let btnHTML = "";

        const match = aiReply.match(/\[RECOMMEND:(\d+)\]/);
        if (match) {
            const prodId = parseInt(match[1]);
            const recProduct = products.find(p => p.id === prodId);
            aiReply = aiReply.replace(match[0], "").trim();
            if (recProduct) {
                btnHTML = `<button class="chat-buy-btn" onclick="addToCart(${recProduct.id}); toggleCart();">🛒 Add to Cart (₹${recProduct.price})</button>`;
            }
        }

        messages.innerHTML += `<div class="bot-msg">${aiReply}${btnHTML}</div>`;
        messages.scrollTop = messages.scrollHeight;

    } catch (error) {
        document.getElementById(loadingId).remove();
        messages.innerHTML += `<div class="bot-msg">Sorry, there was a network issue connecting to AI.</div>`;
    }
}
