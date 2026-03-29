/* ===== ShopStyle – Main JS ===== */

// ── Cart (Session-based via Django backend) ──────────────────────────────────

/**
 * Django CSRF tokenini cookie'dan oladi.
 */
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

/**
 * Mahsulotni savatga qo'shish — Django session orqali.
 * @param {string|number} productId  - Mahsulot PK
 * @param {string}        name       - Mahsulot nomi (toast uchun)
 * @param {number}        price      - Narxi (faqat ko'rgazma uchun)
 * @param {string}        image      - Rasm URL (faqat ko'rgazma uchun)
 */
function addToCart(productId, name, price, image) {
    const qty = parseInt(document.getElementById('qty-val')?.textContent || '1');
    const csrfToken = getCookie('csrftoken');

    fetch(`/cart/add/${productId}/`, {
        method: 'POST',
        headers: {
            'X-CSRFToken': csrfToken,
            'X-Requested-With': 'XMLHttpRequest',
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `quantity=${qty}`,
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            updateCartBadge(data.cart_total);
            showToast(`"${name}" savatga qo'shildi!`);
        }
    })
    .catch(() => {
        showToast('Xatolik yuz berdi. Qayta urinib ko\'ring.');
    });
}

/**
 * Cart badge-ni yangilaydi.
 * @param {number} total - Savatdagi umumiy mahsulot soni
 */
function updateCartBadge(total) {
    document.querySelectorAll('.cart-badge').forEach(el => {
        el.textContent = total;
        el.style.display = total > 0 ? 'flex' : 'none';
    });
}

/**
 * Sahifa yuklanganda sessiyadan badge sonini olish.
 * Navbar serverda render bo'lgani uchun bu yerda data-attr orqali o'tamiz.
 */
document.addEventListener('DOMContentLoaded', () => {
    const badge = document.querySelector('.cart-badge');
    if (badge) {
        const count = parseInt(badge.getAttribute('data-count') || badge.textContent || '0');
        updateCartBadge(count);
    }
});

// ── Toast ───────────────────────────────────────────────────────────────────
function showToast(msg) {
    let t = document.getElementById('toast');
    if (!t) {
        t = document.createElement('div');
        t.id = 'toast';
        t.style.cssText = `
            position:fixed; bottom:24px; right:24px; z-index:9999;
            background:linear-gradient(135deg,#6c63ff,#a78bfa);
            color:#fff; padding:14px 22px; border-radius:12px;
            font-weight:600; font-size:14px;
            box-shadow:0 8px 30px rgba(108,99,255,0.4);
            transform:translateY(80px); opacity:0;
            transition:all 0.35s cubic-bezier(.34,1.56,.64,1);
            max-width:320px;
        `;
        document.body.appendChild(t);
    }
    t.textContent = '🛍️  ' + msg;
    setTimeout(() => { t.style.transform = 'translateY(0)'; t.style.opacity = '1'; }, 10);
    setTimeout(() => { t.style.transform = 'translateY(80px)'; t.style.opacity = '0'; }, 2800);
}

// ── Navbar scroll ───────────────────────────────────────────────────────────
window.addEventListener('scroll', () => {
    const nav = document.getElementById('main-nav');
    if (!nav) return;
    if (window.scrollY > 50) {
        nav.classList.add('scrolled');
        nav.style.background = 'rgba(15,15,26,0.97)';
        nav.style.boxShadow = '0 4px 30px rgba(0,0,0,0.4)';
    } else {
        nav.classList.remove('scrolled');
        nav.style.background = 'rgba(15,15,26,0.8)';
        nav.style.boxShadow = 'none';
    }
});

// ── Mobile menu ─────────────────────────────────────────────────────────────
function toggleMobileMenu() {
    const m = document.getElementById('mobile-menu');
    if (m) m.classList.toggle('hidden');
}

// ── Product image gallery ────────────────────────────────────────────────────
function switchMainImage(src, el) {
    const main = document.getElementById('main-img');
    if (main) {
        main.style.opacity = '0';
        setTimeout(() => { main.src = src; main.style.opacity = '1'; }, 180);
    }
    document.querySelectorAll('.thumb-item').forEach(t => t.classList.remove('selected'));
    if (el) el.classList.add('selected');
}

// ── Qty controls ─────────────────────────────────────────────────────────────
function changeQty(delta) {
    const el = document.getElementById('qty-val');
    if (el) el.textContent = Math.max(1, parseInt(el.textContent) + delta);
}
