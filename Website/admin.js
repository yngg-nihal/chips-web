// ── CONSTANTS ──
const ADMIN_PASSWORD = 'obsidian2026';
const BUILTIN_PRODUCTS = [
    { id: 'builtin-1', name: 'Truffle & Black Pepper', category: 'Gourmet Series', price: 6.99, filter: 'gourmet', desc: 'An exquisite blend of earthy black truffles and freshly cracked black pepper.', img: 'assets/truffle_chips_1775099997841.png', builtin: true },
    { id: 'builtin-2', name: 'Volcanic Jalapeño', category: 'Spicy Series', price: 6.99, filter: 'spicy', desc: 'Extreme heat meets our signature crunch. Seasoned with a fiery blend of roasted jalapeños and habanero.', img: 'assets/jalapeno_chips_1775099337220.png', builtin: true },
    { id: 'builtin-3', name: 'Midnight Sea Salt', category: 'Classic Series', price: 5.99, filter: 'classic', desc: 'The purest artisan sea salt flakes harvested at midnight.', img: 'assets/seasalt_chips_1775099354967.png', builtin: true },
    { id: 'builtin-4', name: 'Phantom Ghost Pepper', category: 'Extreme Series', price: 7.99, filter: 'spicy', desc: 'Not for the faint of heart. Intensely spicy ghost pepper seasoning.', img: 'assets/jalapeno_chips_1775099337220.png', builtin: true },
    { id: 'builtin-5', name: 'Charcoal & Lime', category: 'Zesty Series', price: 6.49, filter: 'zesty', desc: 'A zesty, refreshing punch of lime paired with activated charcoal styling.', img: 'assets/seasalt_chips_1775099354967.png', builtin: true },
    { id: 'builtin-6', name: 'Hickory Smoked Paprika', category: 'Smoked Series', price: 6.49, filter: 'gourmet', desc: 'Rich, deeply smoked paprika gently coats every crevice for a savory explosion.', img: 'assets/truffle_chips_1775099997841.png', builtin: true },
];

let uploadedImageBase64 = null;
let customProducts = [];

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
    loadCustomProducts();

    // Check if already authenticated this session
    if (sessionStorage.getItem('obsidian_admin_auth') === 'true') {
        unlockPanel();
    }

    // Allow pressing Enter on password field
    const pwdInput = document.getElementById('admin-password-input');
    if (pwdInput) {
        pwdInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') attemptLogin();
        });
    }
});

// ── AUTH ──
function attemptLogin() {
    const input = document.getElementById('admin-password-input');
    const error = document.getElementById('lock-error');

    if (input.value === ADMIN_PASSWORD) {
        sessionStorage.setItem('obsidian_admin_auth', 'true');
        unlockPanel();
    } else {
        error.style.display = 'block';
        input.value = '';
        input.animate([
            { transform: 'translateX(0)' },
            { transform: 'translateX(-6px)' },
            { transform: 'translateX(6px)' },
            { transform: 'translateX(-6px)' },
            { transform: 'translateX(6px)' },
            { transform: 'translateX(0)' }
        ], { duration: 350, easing: 'ease' });
    }
}

function unlockPanel() {
    const lock = document.getElementById('lock-screen');
    lock.style.opacity = '0';
    lock.style.transition = 'opacity 0.4s ease';
    setTimeout(() => { lock.style.display = 'none'; }, 400);
    refreshAllViews();
}

// ── NAVIGATION ──
function showPage(name) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('page-' + name).classList.add('active');
    document.getElementById('nav-' + name).classList.add('active');

    if (name === 'products') renderProductsTable();
    if (name === 'dashboard') renderDashboard();
}

// ── LOCAL STORAGE ──
function loadCustomProducts() {
    try {
        const saved = localStorage.getItem('obsidian_custom_products');
        customProducts = saved ? JSON.parse(saved) : [];
    } catch (e) { customProducts = []; }
}

function saveCustomProducts() {
    localStorage.setItem('obsidian_custom_products', JSON.stringify(customProducts));
}

// ── IMAGE UPLOAD ──
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        uploadedImageBase64 = ev.target.result;
        const preview = document.getElementById('img-preview');
        preview.src = uploadedImageBase64;
        preview.style.display = 'block';
        lucide.createIcons();
    };
    reader.readAsDataURL(file);
}

// ── ADD PRODUCT ──
function handleAddProduct(e) {
    e.preventDefault();

    const name = document.getElementById('prod-name').value.trim();
    const category = document.getElementById('prod-category').value.trim();
    const price = parseFloat(document.getElementById('prod-price').value);
    const desc = document.getElementById('prod-desc').value.trim();
    const filter = document.getElementById('prod-filter').value;
    const img = uploadedImageBase64 || 'assets/truffle_chips_1775099997841.png';

    const newProduct = {
        id: 'custom-' + Date.now(),
        name,
        category,
        price,
        desc,
        filter,
        img,
        builtin: false,
        addedAt: new Date().toLocaleDateString()
    };

    customProducts.unshift(newProduct);
    saveCustomProducts();

    showToast(`"${name}" added to the store!`);
    resetForm();
    refreshAllViews();
}

function resetForm() {
    document.getElementById('add-product-form').reset();
    uploadedImageBase64 = null;
    const preview = document.getElementById('img-preview');
    preview.src = '';
    preview.style.display = 'none';
}

// ── DELETE PRODUCT ──
function deleteProduct(id) {
    customProducts = customProducts.filter(p => p.id !== id);
    saveCustomProducts();
    renderProductsTable();
    renderDashboard();
    showToast('Product removed from store.');
}

// ── RENDER DASHBOARD ──
function renderDashboard() {
    const total = BUILTIN_PRODUCTS.length + customProducts.length;
    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-custom').textContent = customProducts.length;

    try {
        const orders = JSON.parse(localStorage.getItem('obsidian_orders') || '[]');
        document.getElementById('stat-orders').textContent = orders.length;
    } catch(e) { document.getElementById('stat-orders').textContent = 0; }

    const recentEl = document.getElementById('dashboard-recent');
    const recent = customProducts.slice(0, 3);

    if (recent.length === 0) {
        recentEl.innerHTML = `<div style="color: var(--muted); font-size: 0.9rem;">No custom products yet. <button class="btn btn-ghost btn-sm" onclick="showPage('add')" style="margin-left: 10px;"><i data-lucide="plus"></i> Add one</button></div>`;
        lucide.createIcons();
        return;
    }

    recentEl.innerHTML = recent.map(p => `
        <div style="display: flex; align-items: center; gap: 20px; padding: 16px 0; border-bottom: 1px solid var(--border);">
            <img src="${p.img}" style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover; background: #1a1a1a;">
            <div style="flex: 1;">
                <div style="font-weight: 700;">${p.name}</div>
                <div style="color: var(--muted); font-size: 0.8rem;">${p.category}</div>
            </div>
            <div style="font-weight: 800; color: var(--brand);">$${p.price.toFixed(2)}</div>
            <span style="font-size: 0.7rem; color: var(--muted);">${p.addedAt || ''}</span>
        </div>
    `).join('');
    lucide.createIcons();
}

// ── RENDER ALL PRODUCTS TABLE ──
function renderProductsTable() {
    const body = document.getElementById('products-table-body');
    const all = [...customProducts, ...BUILTIN_PRODUCTS];

    if (all.length === 0) {
        body.innerHTML = `<div class="empty-state"><i data-lucide="package" size="48"></i><p>No products yet.</p></div>`;
        lucide.createIcons();
        return;
    }

    body.innerHTML = all.map(p => `
        <div class="table-row">
            <img class="table-img" src="${p.img}" alt="${p.name}">
            <div>
                <div class="table-name">${p.name}</div>
                <div style="color: var(--muted); font-size: 0.8rem; margin-top: 3px;">${p.desc ? p.desc.substring(0, 50) + '…' : ''}</div>
            </div>
            <div class="table-cat">${p.category}</div>
            <div class="table-price">$${p.price.toFixed(2)}</div>
            <div>
                <span class="badge ${p.builtin ? 'badge-builtin' : 'badge-custom'}">
                    ${p.builtin ? 'Built-in' : 'Custom'}
                </span>
            </div>
            <div class="table-actions">
                ${!p.builtin ? `
                    <button class="btn btn-danger btn-sm" onclick="deleteProduct('${p.id}')">
                        <i data-lucide="trash-2" size="14"></i>
                    </button>
                ` : `<span style="color: var(--muted); font-size: 0.8rem;">—</span>`}
            </div>
        </div>
    `).join('');
    lucide.createIcons();
}

// ── REFRESH ALL ──
function refreshAllViews() {
    loadCustomProducts();
    renderDashboard();
}

// ── TOAST ──
function showToast(msg) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-msg');
    toastMsg.textContent = msg;
    toast.classList.add('show');
    lucide.createIcons();
    setTimeout(() => toast.classList.remove('show'), 3500);
}
