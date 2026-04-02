document.addEventListener('DOMContentLoaded', () => {

    // ── PRODUCT DATA ──
    const BUILTIN_PRODUCTS = [
        { id: 'builtin-1', name: 'Truffle & Black Pepper', nameLine1: 'Truffle & Black', nameLine2: 'Pepper', category: 'Gourmet Series', price: 6.99, img: 'assets/truffle_chips_1775099997841.png', desc: 'An exquisite blend of earthy black truffles and freshly cracked black pepper. A true gourmet experience.' },
        { id: 'builtin-2', name: 'Volcanic Jalapeño',      nameLine1: 'Volcanic',         nameLine2: 'Jalapeño',  category: 'Spicy Series',   price: 6.99, img: 'assets/jalapeno_chips_1775099337220.png', desc: 'Extreme heat meets our signature crunch. Seasoned with a fiery blend of roasted jalapeños and habanero.' },
        { id: 'builtin-3', name: 'Midnight Sea Salt',      nameLine1: 'Midnight',          nameLine2: 'Sea Salt',  category: 'Classic Series', price: 5.99, img: 'assets/seasalt_chips_1775099354967.png', desc: 'The purest artisan sea salt flakes harvested at midnight, sprinkled over our intensely dark, thick-cut chips.' },
        { id: 'builtin-4', name: 'Phantom Ghost Pepper',   nameLine1: 'Phantom',           nameLine2: 'Ghost Pepper', category: 'Extreme Series', price: 7.99, img: 'assets/jalapeno_chips_1775099337220.png', desc: 'Not for the faint of heart. Intensely spicy ghost pepper seasoning designed for night owls.' },
        { id: 'builtin-5', name: 'Charcoal & Lime',        nameLine1: 'Charcoal',          nameLine2: '& Lime',    category: 'Zesty Series',   price: 6.49, img: 'assets/seasalt_chips_1775099354967.png', desc: 'A zesty, refreshing punch of lime paired with the deep earthy notes of activated charcoal styling.' },
        { id: 'builtin-6', name: 'Hickory Smoked Paprika', nameLine1: 'Hickory',           nameLine2: 'Smoked Paprika', category: 'Smoked Series', price: 6.49, img: 'assets/truffle_chips_1775099997841.png', desc: 'Rich, deeply smoked paprika gently coats every crevice for a savory, smoky flavor explosion.' },
    ];

    function getAllProducts() {
        let custom = [];
        try {
            const saved = localStorage.getItem('obsidian_custom_products');
            if (saved) custom = JSON.parse(saved);
        } catch (e) {}
        return [...BUILTIN_PRODUCTS, ...custom];
    }

    function renderProductGrid() {
        const grid = document.getElementById('product-grid');
        if (!grid) return;
        const products = getAllProducts();

        grid.innerHTML = products.map(p => {
            const nameHTML = p.nameLine1
                ? `${p.nameLine1}<br>${p.nameLine2}`
                : p.name;
            return `
            <div class="product-card" data-desc="${(p.desc || '').replace(/"/g, '&quot;')}">
                <div class="product-img-wrapper">
                    <img src="${p.img}" alt="${p.name}">
                </div>
                <div class="product-category">${p.category}</div>
                <h3 class="product-name">${nameHTML}</h3>
                <div class="product-price">$${parseFloat(p.price).toFixed(2)}</div>
                <div style="display: flex; gap: 10px;">
                    <button class="add-to-cart" style="flex: 1;">
                        <i data-lucide="shopping-cart" size="18"></i> Add to Cart
                    </button>
                    <button class="icon-btn card-fav-btn" style="border: 1px solid rgba(255,255,255,0.2); border-radius: 4px; padding: 0 15px; display: flex; align-items: center; justify-content: center;" title="Favourite">
                        <i data-lucide="heart" size="18"></i>
                    </button>
                </div>
            </div>`;
        }).join('');

        lucide.createIcons();
    }

    // Render products immediately
    renderProductGrid();

    // 1. Cart Functionality
    const cartCountSpan = document.querySelector('.cart-count');
    const cartToggleBtn = document.getElementById('cart-toggle-btn');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCartBtn = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalPrice = document.getElementById('cart-total-price');

    let cart = [];
    let favorites = [];
    let orders = [];
    try {
        const savedCart = localStorage.getItem('obsidian_cart');
        const savedFav = localStorage.getItem('obsidian_favorites');
        const savedOrders = localStorage.getItem('obsidian_orders');
        if (savedCart) cart = JSON.parse(savedCart);
        if (savedFav) favorites = JSON.parse(savedFav);
        if (savedOrders) orders = JSON.parse(savedOrders);
        if (savedCart) cart = JSON.parse(savedCart);
    } catch (e) { }

    // Ensure transition exists on cart count for animations
    cartCountSpan.style.transition = 'transform 0.2s cubic-bezier(0.25, 4, 0.5, 1)';

    // Auto-update UI on load to match saved cart
    setTimeout(updateCartUI, 10);

    function toggleCart() {
        if (!cartDrawer) return; // guard against missing HTML
        cartDrawer.classList.toggle('open');
        cartOverlay.classList.toggle('active');
    }

    if (cartToggleBtn) cartToggleBtn.addEventListener('click', toggleCart);
    if (closeCartBtn) closeCartBtn.addEventListener('click', toggleCart);
    if (cartOverlay) cartOverlay.addEventListener('click', toggleCart);

    function updateCartUI() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountSpan.textContent = totalItems;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart">Your cart is empty.</div>';
            cartTotalPrice.textContent = '$0.00';
            return;
        }

        cartItemsContainer.innerHTML = '';
        let totalCost = 0;

        cart.forEach((item, index) => {
            totalCost += item.price * item.quantity;
            const itemHTML = `
                <div class="cart-item">
                    <img src="${item.img}" alt="${item.name}">
                    <div class="cart-item-info">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-price">$${item.price.toFixed(2)} &times; ${item.quantity}</div>
                    </div>
                    <button class="cart-remove" data-index="${index}">
                        <i data-lucide="trash-2" size="18"></i>
                    </button>
                </div>
            `;
            cartItemsContainer.insertAdjacentHTML('beforeend', itemHTML);
        });

        cartTotalPrice.textContent = '$' + totalCost.toFixed(2);
        lucide.createIcons();

        // Save to Local Storage
        localStorage.setItem('obsidian_cart', JSON.stringify(cart));

        document.querySelectorAll('.cart-remove').forEach(btn => {
            btn.addEventListener('click', function () {
                const idx = parseInt(this.getAttribute('data-index'));
                cart.splice(idx, 1);
                updateCartUI();
            });
        });
    }

    const cartDrawerEl = document.getElementById('cart-drawer');
    const checkoutBtn = cartDrawerEl ? cartDrawerEl.querySelector('.checkout-btn') : null;
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) return;
            
            // Create Mock Order
            orders.unshift({
                id: '#' + Math.floor(1000 + Math.random() * 9000),
                items: cart.reduce((sum, item) => sum + item.quantity, 0),
                total: cartTotalPrice.textContent,
                date: new Date().toLocaleDateString()
            });
            localStorage.setItem('obsidian_orders', JSON.stringify(orders));
            
            // Clear cart
            cart = [];
            updateCartUI();
            
            // UI feedback
            const originalCheckoutHTML = checkoutBtn.innerHTML;
            checkoutBtn.innerHTML = '<i data-lucide="check"></i> Order Placed!';
            lucide.createIcons();
            setTimeout(() => { checkoutBtn.innerHTML = originalCheckoutHTML; lucide.createIcons(); }, 2000);
        });
    }

    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', function () {
            const card = this.closest('.product-card');
            const name = card.querySelector('.product-name').innerHTML.replace(/<br>/gi, ' ').replace(/&amp;/g, '&').trim();
            const priceText = card.querySelector('.product-price').textContent;
            const price = parseFloat(priceText.replace('$', ''));
            const img = card.querySelector('img').src;

            const existing = cart.find(item => item.name === name);
            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({ name, price, img, quantity: 1 });
            }

            updateCartUI();

            const originalHTML = this.innerHTML;
            this.innerHTML = '<i data-lucide="check" size="18"></i> Added!';
            this.style.backgroundColor = '#fff';
            this.style.color = '#000';
            lucide.createIcons();

            cartCountSpan.style.transform = 'scale(1.5)';
            setTimeout(() => { cartCountSpan.style.transform = 'scale(1)'; }, 200);

            setTimeout(() => {
                this.innerHTML = originalHTML;
                this.style.backgroundColor = 'transparent';
                this.style.color = '#fff';
                lucide.createIcons();
            }, 2000);

            if (cart.length === 1 && !cartDrawer.classList.contains('open')) toggleCart();
        });
    });

    function updateCardFavUI(btn, isFav) {
        const svg = btn.querySelector('svg');
        if (!svg) return;
        if (isFav) {
            svg.style.fill = 'var(--accent-brand)';
            svg.style.stroke = 'var(--accent-brand)';
            btn.style.borderColor = 'var(--accent-brand)';
            btn.style.color = 'var(--accent-brand)';
        } else {
            svg.style.fill = 'none';
            svg.style.stroke = 'currentColor';
            btn.style.borderColor = 'rgba(255,255,255,0.2)';
            btn.style.color = 'inherit';
        }
    }

    document.querySelectorAll('.card-fav-btn').forEach(btn => {
        const card = btn.closest('.product-card');
        const nameRaw = card.querySelector('.product-name').innerHTML;
        const nameClean = nameRaw.replace(/<br>/gi, ' ').replace(/&amp;/g, '&').trim();

        updateCardFavUI(btn, favorites.includes(nameClean));

        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            if (favorites.includes(nameClean)) {
                favorites = favorites.filter(f => f !== nameClean);
            } else {
                favorites.push(nameClean);
            }
            localStorage.setItem('obsidian_favorites', JSON.stringify(favorites));
            updateCardFavUI(btn, favorites.includes(nameClean));
        });
    });

    // 2. Smooth Scrolling for Anchor Links (like "Shop The Collection")
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // 3. Navbar Visual Effect on Scroll
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            // Enhance the blur and background opacity when scrolling down
            header.style.background = 'rgba(5, 5, 5, 0.95)';
            header.style.boxShadow = '0 10px 30px rgba(0,0,0,0.8)';
            header.style.padding = '15px 5%'; // slightly shrink the header
        } else {
            // Revert to original state near the top
            header.style.background = 'rgba(5, 5, 5, 0.7)';
            header.style.boxShadow = 'none';
            header.style.padding = '20px 5%';
        }
        // Add transition so it animates smoothly (could also be in CSS)
        header.style.transition = 'all 0.3s ease';
    });

    // 4. Search Functionality
    const searchToggle = document.querySelector('.search-toggle');
    const searchInput = document.getElementById('search-input');

    // Elements to hide when searching so we only see the chips
    const elementsToHide = document.querySelectorAll('.hero, .marquee, .story, .stockists, footer, .section-header');

    if (searchToggle && searchInput) {
        searchToggle.addEventListener('click', () => {
            searchInput.classList.toggle('active');
            if (searchInput.classList.contains('active')) {
                searchInput.focus();
            } else {
                // When closing search, clear the input and trigger input event to restore all elements
                searchInput.value = '';
                searchInput.dispatchEvent(new Event('input'));
            }
        });

        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.trim().toLowerCase();
            const currentCards = document.querySelectorAll('.product-card');

            let delayIndex = 0;
            currentCards.forEach(card => {
                const name = card.querySelector('.product-name').textContent.toLowerCase();
                const category = card.querySelector('.product-category').textContent.toLowerCase();

                // Clear any running animation
                card.style.animation = 'none';

                // Filter logic
                if (name.includes(term) || category.includes(term)) {
                    card.style.display = 'block';

                    if (term.length > 0) {
                        // Reflow to restart animation
                        void card.offsetWidth;
                        card.style.animation = `fadeUpSearch 0.5s cubic-bezier(0.25, 1, 0.5, 1) ${delayIndex * 0.08}s backwards`;
                        delayIndex++;
                    }
                } else {
                    card.style.display = 'none';
                }
            });

            // Toggle visibility of the non-shop elements
            if (term.length > 0) {
                elementsToHide.forEach(el => el.style.display = 'none');

                // Optional: ensure we are at the top since only chips exist now
                window.scrollTo({ top: 0, behavior: 'auto' });
            } else {
                elementsToHide.forEach(el => el.style.display = ''); // revert to css default
            }

            // Auto scroll to shop area if user begins searching while they aren't looking at products
            // (Only relevant if we aren't hiding everything, but keeping logic just in case we change it later)
            const shopSection = document.getElementById('shop');
            if (term.length > 0 && shopSection && window.scrollY < shopSection.offsetTop - 100 && elementsToHide[0].style.display !== 'none') {
                shopSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }


    // 6. Product Details Modal
    const productModal = document.getElementById('product-modal');
    const productModalOverlay = document.getElementById('product-modal-overlay');
    const closeModalBtn = document.getElementById('close-modal');

    const modalImg = document.getElementById('modal-img');
    const modalCategory = document.getElementById('modal-category');
    const modalTitle = document.getElementById('modal-title');
    const modalPrice = document.getElementById('modal-price');
    const modalDesc = document.getElementById('modal-desc');
    const modalAddToCart = document.getElementById('modal-add-to-cart');

    function closeProductModal() {
        if (!productModal) return;
        productModal.classList.remove('open');
        productModalOverlay.classList.remove('active');
    }

    if (closeModalBtn) closeModalBtn.addEventListener('click', closeProductModal);
    if (productModalOverlay) productModalOverlay.addEventListener('click', closeProductModal);

    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', function (e) {
            if (e.target.closest('.add-to-cart') || e.target.closest('.card-fav-btn')) return;

            const nameRaw = this.querySelector('.product-name').innerHTML;
            const nameClean = nameRaw.replace(/<br>/gi, ' ').replace(/&amp;/g, '&').trim();
            const lookupName = nameClean.replace(/&/g, '').replace(/\s{2,}/g, ' ').trim();
            const price = this.querySelector('.product-price').textContent;
            const category = this.querySelector('.product-category').textContent;
            const img = this.querySelector('img').src;

            modalImg.src = img;
            modalCategory.textContent = category;
            modalTitle.textContent = nameClean;
            modalPrice.textContent = price;
            // Use data-desc attribute if available (supports admin-added products)
            const cardDesc = this.getAttribute('data-desc');
            modalDesc.textContent = cardDesc || "Premium kettle-cooked dark potato chips engineered for intense flavor.";

            const modalFavBtn = document.getElementById('modal-fav-btn');
            if (modalFavBtn) {
                const favIcon = modalFavBtn.querySelector('i');
                
                function updateFavUI() {
                    const isFav = favorites.includes(nameClean);
                    favIcon.setAttribute('fill', isFav ? 'var(--accent-brand)' : 'none');
                    favIcon.style.color = isFav ? 'var(--accent-brand)' : 'inherit';
                }
                updateFavUI();

                modalFavBtn.onclick = () => {
                    if (favorites.includes(nameClean)) {
                        favorites = favorites.filter(f => f !== nameClean);
                    } else {
                        favorites.push(nameClean);
                    }
                    localStorage.setItem('obsidian_favorites', JSON.stringify(favorites));
                    updateFavUI();
                };
            }

            modalAddToCart.onclick = () => {
                const numericPrice = parseFloat(price.replace('$', ''));
                const existing = cart.find(item => item.name === nameClean);
                if (existing) {
                    existing.quantity += 1;
                } else {
                    cart.push({ name: nameClean, price: numericPrice, img, quantity: 1 });
                }
                updateCartUI();

                const originalHTML = modalAddToCart.innerHTML;
                modalAddToCart.innerHTML = '<i data-lucide="check" size="18"></i> Added!';
                modalAddToCart.style.backgroundColor = '#fff';
                modalAddToCart.style.color = '#000';
                lucide.createIcons();

                if (!cartDrawer.classList.contains('open')) toggleCart();

                setTimeout(() => {
                    modalAddToCart.innerHTML = originalHTML;
                    modalAddToCart.style.backgroundColor = '';
                    modalAddToCart.style.color = '';
                    lucide.createIcons();
                }, 2000);
            };

            productModalOverlay.classList.add('active');
            productModal.classList.add('open');
        });
    });

    // 7. Auth & Profile
    let isLoggedIn = localStorage.getItem('obsidian_isLoggedIn') === 'true';
    const userBtn = document.getElementById('user-btn');
    const authModal = document.getElementById('auth-modal');
    const authModalOverlay = document.getElementById('auth-modal-overlay');
    const closeAuthBtn = document.getElementById('close-auth-modal');

    // Auth Views
    const loginContent = document.getElementById('login-content');
    const signupContent = document.getElementById('signup-content');
    const showSignupBtn = document.getElementById('show-signup');
    const showLoginBtn = document.getElementById('show-login');
    const authFormLogin = document.getElementById('auth-form-login');
    const authFormSignup = document.getElementById('auth-form-signup');

    const profileDrawer = document.getElementById('profile-drawer');
    const profileOverlay = document.getElementById('profile-overlay');
    const closeProfileBtn = document.getElementById('close-profile');
    const logoutBtn = document.getElementById('logout-btn');

    function closeAuth() {
        if (!authModal) return;
        authModal.classList.remove('open');
        authModalOverlay.classList.remove('active');

        // Reset to login for next time cleanly behind the scenes
        setTimeout(() => {
            loginContent.classList.add('active');
            loginContent.classList.remove('hidden');
            signupContent.classList.add('hidden');
            signupContent.classList.remove('active');
        }, 400);
    }

    function toggleProfile() {
        if (!profileDrawer) return;
        profileDrawer.classList.toggle('open');
        profileOverlay.classList.toggle('active');
    }

    if (userBtn) {
        userBtn.addEventListener('click', () => {
            if (isLoggedIn) {
                toggleProfile();
            } else {
                authModalOverlay.classList.add('active');
                authModal.classList.add('open');
            }
        });
    }

    // Toggle views with explicit height calculation for smooth animation
    function smoothSwapAuth(hideEl, showEl) {
        const container = document.querySelector('.auth-views-container');

        // 1. Measure initial
        const startHeight = container.offsetHeight;

        // 2. Secretly swap to measure target
        hideEl.classList.remove('active');
        hideEl.classList.add('hidden');
        showEl.classList.remove('hidden');
        showEl.classList.add('active');
        const targetHeight = container.offsetHeight;

        // 3. Revert to initial to prepare animation
        showEl.classList.remove('active');
        showEl.classList.add('hidden');
        hideEl.classList.remove('hidden');
        hideEl.classList.add('active');

        // 4. Set concrete initial state
        container.style.height = startHeight + 'px';
        container.style.overflow = 'hidden';
        container.style.transition = 'height 0.4s cubic-bezier(0.25, 1, 0.5, 1)';

        // Force reflow
        void container.offsetHeight;

        // 5. Apply real swap and trigger animation
        hideEl.classList.remove('active');
        hideEl.classList.add('hidden');
        showEl.classList.remove('hidden');
        showEl.classList.add('active');
        container.style.height = targetHeight + 'px';

        // 6. Housekeeping cleanup
        setTimeout(() => {
            container.style.height = '';
            container.style.overflow = '';
            container.style.transition = '';
        }, 400);
    }

    if (showSignupBtn) {
        showSignupBtn.addEventListener('click', (e) => {
            e.preventDefault();
            smoothSwapAuth(loginContent, signupContent);
        });
    }

    if (showLoginBtn) {
        showLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            smoothSwapAuth(signupContent, loginContent);
        });
    }

    if (closeAuthBtn) closeAuthBtn.addEventListener('click', closeAuth);
    if (authModalOverlay) authModalOverlay.addEventListener('click', closeAuth);

    if (closeProfileBtn) closeProfileBtn.addEventListener('click', toggleProfile);
    if (profileOverlay) profileOverlay.addEventListener('click', toggleProfile);

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            isLoggedIn = false;
            localStorage.setItem('obsidian_isLoggedIn', 'false');
            toggleProfile();
        });
    }

    function executeLogin(e) {
        if (e) e.preventDefault();
        isLoggedIn = true;
        localStorage.setItem('obsidian_isLoggedIn', 'true');
        closeAuth();

        // Clear the form fields upon successful authentication
        if (authFormLogin) authFormLogin.reset();
        if (authFormSignup) authFormSignup.reset();

        setTimeout(toggleProfile, 300); // Wait for modal to close, then pop drawer open
    }

    let hasSimulatedAccount = localStorage.getItem('obsidian_hasAccount') === 'true';
    const loginError = document.getElementById('login-error');

    // Profile DOM Elements
    const profileNameEl = document.getElementById('profile-name');
    const profileEmailEl = document.getElementById('profile-email');
    const profileAvatarEl = document.getElementById('profile-avatar');

    function updateProfileData(name, email) {
        if (profileNameEl) profileNameEl.textContent = name;
        if (profileEmailEl) profileEmailEl.textContent = email;
        if (profileAvatarEl) profileAvatarEl.textContent = name.charAt(0).toUpperCase() || 'U';

        localStorage.setItem('obsidian_userName', name);
        localStorage.setItem('obsidian_userEmail', email);
    }

    // Reload profile if logged in
    if (isLoggedIn) {
        const savedName = localStorage.getItem('obsidian_userName');
        const savedEmail = localStorage.getItem('obsidian_userEmail');
        if (savedName && savedEmail) updateProfileData(savedName, savedEmail);
    }

    if (authFormLogin) {
        authFormLogin.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!hasSimulatedAccount) {
                // Show localized error inline
                loginError.style.display = 'block';
                // Trigger shake animation for attention
                const loginContentBox = document.getElementById('login-content');
                loginContentBox.animate([
                    { transform: 'translateY(0) translateX(0)' },
                    { transform: 'translateY(0) translateX(-5px)' },
                    { transform: 'translateY(0) translateX(5px)' },
                    { transform: 'translateY(0) translateX(-5px)' },
                    { transform: 'translateY(0) translateX(5px)' },
                    { transform: 'translateY(0) translateX(0)' }
                ], { duration: 400, easing: 'ease' });
                return;
            }

            // Extract Mock Data
            const email = authFormLogin.querySelector('input[type="email"]').value;
            // Best guess for a name from a login email
            const name = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, ' ');
            updateProfileData(name, email);

            // Success
            loginError.style.display = 'none';
            executeLogin();
        });
    }

    if (authFormSignup) {
        authFormSignup.addEventListener('submit', (e) => {
            e.preventDefault();
            hasSimulatedAccount = true;
            localStorage.setItem('obsidian_hasAccount', 'true');
            loginError.style.display = 'none';

            // Extract Data
            const email = authFormSignup.querySelector('input[type="email"]').value;
            const name = authFormSignup.querySelector('input[type="text"]').value;
            updateProfileData(name, email);

            executeLogin();
        });
    }
    
    // Profile Dynamic Actions
    const viewOrdersBtn = document.getElementById('view-orders-btn');
    const viewFavoritesBtn = document.getElementById('view-favorites-btn');
    const profileContentArea = document.getElementById('profile-dynamic-content');
    const profileContentTitle = document.getElementById('profile-content-title');
    const profileContentList = document.getElementById('profile-content-list');

    function showProfileContent(type) {
        if (!profileContentArea) return;
        profileContentArea.style.display = 'block';
        
        if (type === 'orders') {
            profileContentTitle.textContent = 'Past Orders';
            if (orders.length === 0) {
                profileContentList.innerHTML = '<div style="color: var(--text-muted); font-size: 0.9rem;">No orders yet.</div>';
            } else {
                profileContentList.innerHTML = orders.map(o => `
                    <div style="background: rgba(255,255,255,0.03); padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <div style="font-weight: bold; font-size: 0.9rem;">Order ${o.id}</div>
                            <div style="color: var(--text-muted); font-size: 0.8rem;">${o.date} &bull; ${o.items} items</div>
                        </div>
                        <div style="font-weight: 800; color: var(--accent-brand);">${o.total}</div>
                    </div>
                `).join('');
            }
        } else if (type === 'favorites') {
            profileContentTitle.textContent = 'Favorites';
            if (favorites.length === 0) {
                profileContentList.innerHTML = '<div style="color: var(--text-muted); font-size: 0.9rem;">No favorites yet. Explore the shop!</div>';
            } else {
                profileContentList.innerHTML = favorites.map(f => `
                    <div style="background: rgba(255,255,255,0.03); padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); display: flex; align-items: center; justify-content: space-between;">
                        <span style="font-weight: 500;">${f}</span>
                        <i data-lucide="heart" fill="var(--accent-brand)" color="var(--accent-brand)" size="18"></i>
                    </div>
                `).join('');
                lucide.createIcons();
            }
        }
    }

    if (viewOrdersBtn) viewOrdersBtn.addEventListener('click', () => showProfileContent('orders'));
    if (viewFavoritesBtn) viewFavoritesBtn.addEventListener('click', () => showProfileContent('favorites'));
});
