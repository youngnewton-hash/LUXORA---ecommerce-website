const hamburger = document.querySelector("#hamburger")
const navMenu = document.querySelector(".categories")
const cartBtn = document.querySelector("#cartBtn")
const cartSidebar = document.querySelector("#cartSidebar")
const cartOverlay = document.querySelector("#cartOverlay")
const closeCart = document.querySelector("#closeCart")
const cartItemsContainer = document.querySelector("#cartItems")
const cartCountBadge = document.querySelector("#cartCount")
const cartTotalSpan = document.querySelector("#cartTotal")
const productGridContainer = document.querySelector(".product-grid")

let cart = JSON.parse(localStorage.getItem("cart")) || []

// Hamburger menu
hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("active")
    navMenu.classList.toggle("open")
})

document.addEventListener("click", (e) => {
    if(!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
        hamburger.classList.remove("active")
        navMenu.classList.remove("open")
    }
})

// Cart functionality
cartBtn.addEventListener("click", () => {
    cartSidebar.classList.add("open")
    cartOverlay.style.display = "block"
})

closeCart.addEventListener("click", () => {
    cartSidebar.classList.remove("open")
    cartOverlay.style.display = "none"
})

cartOverlay.addEventListener("click", () => {
    cartSidebar.classList.remove("open")
    cartOverlay.style.display = "none"
})

// Fetch and display products
axios.get("https://fakestoreapi.com/products").then((res) => {
    renderProducts(res.data)
    updateCartUI()
})
.catch(err => console.log(err))

function renderProducts(products) {
    productGridContainer.innerHTML = ""

    products.forEach(product => {
        const productCard = document.createElement("div")
        productCard.className = "product-card"
        productCard.innerHTML = `
            <div class="image-container">
                <img src="${product.image}" alt="${product.title}">
            </div>
            <div class="product-info">
                <h3>${product.title.substring(0, 30)}...</h3>
                <p class="colors">${product.category}</p>
                <div class="price-row">
                    <span class="price">$${product.price.toFixed(2)}</span>
                    <button class="add-to-bag" data-id="${product.id}" data-title="${product.title}" data-price="${product.price}" data-image="${product.image}">ADD TO BAG</button>
                </div>
            </div>
        `
        productGridContainer.appendChild(productCard)
    })

    attachAddToCartListeners()
}

function attachAddToCartListeners() {
    document.querySelectorAll(".add-to-bag").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const id = e.target.dataset.id
            const title = e.target.dataset.title
            const price = parseFloat(e.target.dataset.price)
            const image = e.target.dataset.image

            addToCart({id, title, price, image})
            e.target.textContent = "ADDED!"
            e.target.style.opacity = "0.5"
            setTimeout(() => {
                e.target.textContent = "ADD TO BAG"
                e.target.style.opacity = "1"
            }, 1500)
        })
    })
}

function addToCart(product) {
    const existingItem = cart.find(item => parseInt(item.id) === parseInt(product.id))

    if(existingItem) {
        existingItem.qty++
    } else {
        cart.push({...product, id: parseInt(product.id), qty: 1})
    }

    localStorage.setItem("cart", JSON.stringify(cart))
    updateCartUI()
}

function updateCartUI() {
    cartCountBadge.textContent = cart.reduce((sum, item) => sum + item.qty, 0)
    cartItemsContainer.innerHTML = ""

    if(cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your bag is empty</p>'
        cartTotalSpan.textContent = "$0.00"
        return
    }

    let total = 0
    cart.forEach(item => {
        total += item.price * item.qty
        const cartItem = document.createElement("div")
        cartItem.className = "cart-item"
        cartItem.innerHTML = `
            <div class="cart-item-img">
                <img src="${item.image}" alt="${item.title}">
            </div>
            <div class="cart-item-info">
                <div class="cart-item-title">${item.title.substring(0, 40)}...</div>
                <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                <div class="cart-item-qty">
                    <button class="qty-btn decrease-qty" data-id="${item.id}">−</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn increase-qty" data-id="${item.id}">+</button>
                </div>
                <button class="remove-btn remove-item" data-id="${item.id}">Remove</button>
            </div>
        `
        cartItemsContainer.appendChild(cartItem)
    })

    attachCartEventListeners()
    cartTotalSpan.textContent = `$${total.toFixed(2)}`
}

function attachCartEventListeners() {
    document.querySelectorAll(".increase-qty").forEach(btn => {
        btn.addEventListener("click", () => {
            updateQty(parseInt(btn.dataset.id), 1)
        })
    })

    document.querySelectorAll(".decrease-qty").forEach(btn => {
        btn.addEventListener("click", () => {
            updateQty(parseInt(btn.dataset.id), -1)
        })
    })

    document.querySelectorAll(".remove-item").forEach(btn => {
        btn.addEventListener("click", () => {
            removeFromCart(parseInt(btn.dataset.id))
        })
    })
}

function updateQty(id, change) {
    const item = cart.find(item => parseInt(item.id) === id)
    if(item) {
        item.qty += change
        if(item.qty <= 0) {
            removeFromCart(id)
        } else {
            localStorage.setItem("cart", JSON.stringify(cart))
            updateCartUI()
        }
    }
}

function removeFromCart(id) {
    cart = cart.filter(item => parseInt(item.id) !== id)
    localStorage.setItem("cart", JSON.stringify(cart))
    updateCartUI()
}

// Search functionality (optional enhancement)
const searchBtn = document.querySelector("#searchBtn")
searchBtn.addEventListener("click", () => {
    const query = prompt("Search for a product:")
    if(query) {
        axios.get(`https://fakestoreapi.com/products`)
        .then(res => {
            const filtered = res.data.filter(p =>
                p.title.toLowerCase().includes(query.toLowerCase())
            )
            renderProducts(filtered)
        })
    }
})

// Checkout functionality
const checkoutBtn = document.querySelector(".checkout-btn")
checkoutBtn.addEventListener("click", () => {
    if(cart.length === 0) {
        alert("Your cart is empty!")
        return
    }
    alert(`Order placed! Total: $${cart.reduce((sum, item) => sum + (item.price * item.qty), 0).toFixed(2)}\n\nThank you for shopping with LUXORA!`)
    cart = []
    localStorage.setItem("cart", JSON.stringify(cart))
    updateCartUI()
    cartSidebar.classList.remove("open")
    cartOverlay.style.display = "none"
})