from django.shortcuts import render, get_object_or_404, redirect
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from .models import Category, Product


def index(request):
    categories = Category.objects.all()
    products = Product.objects.filter(is_available=True).select_related('category')
    return render(request, 'shop/index.html', {
        'categories': categories,
        'products': products,
    })


def product_by_category(request, category_slug):
    categories = Category.objects.all()
    category = get_object_or_404(Category, slug=category_slug)
    products = Product.objects.filter(category=category, is_available=True).select_related('category')
    return render(request, 'shop/index.html', {
        'categories': categories,
        'products': products,
        'active_category': category,
    })


def product_detail(request, slug):
    product = get_object_or_404(Product, slug=slug, is_available=True)
    related = Product.objects.filter(category=product.category, is_available=True).exclude(pk=product.pk)[:4]
    return render(request, 'shop/detail.html', {
        'product': product,
        'related': related,
    })


# ── Cart ─────────────────────────────────────────────────────────────────────

def _get_cart(request):
    """Sessiyadan savat dict-ini qaytaradi. Format: {product_id: {qty, price, name, image}}"""
    if 'cart' not in request.session:
        request.session['cart'] = {}
    return request.session['cart']


@require_POST
def add_to_cart(request, product_id):
    """
    Mahsulotni savatga qo'shadi yoki mavjud miqdorni oshiradi.
    POST parametri: quantity (ixtiyoriy, default=1)
    JSON yoki redirect bilan javob beradi.
    """
    product = get_object_or_404(Product, pk=product_id, is_available=True)
    quantity = int(request.POST.get('quantity', 1))

    cart = _get_cart(request)
    key = str(product_id)

    if key in cart:
        cart[key]['qty'] += quantity
    else:
        cart[key] = {
            'qty': quantity,
            'price': str(product.price),
            'name': product.name,
            'image': product.get_main_image(),
        }

    # Sessiyani "o'zgargan" deb belgilash
    request.session.modified = True

    # Cart umumiy soni
    total_items = sum(item['qty'] for item in cart.values())

    # AJAX so'rov bo'lsa JSON qaytaramiz
    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        return JsonResponse({
            'success': True,
            'message': f'"{product.name}" savatga qo\'shildi!',
            'cart_total': total_items,
        })

    return redirect(request.META.get('HTTP_REFERER', 'index'))


@require_POST
def remove_from_cart(request, product_id):
    """Mahsulotni savatdan o'chiradi."""
    cart = _get_cart(request)
    key = str(product_id)
    if key in cart:
        del cart[key]
        request.session.modified = True

    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        total_items = sum(item['qty'] for item in cart.values())
        return JsonResponse({'success': True, 'cart_total': total_items})

    return redirect('cart_detail')


def cart_detail(request):
    """Savat sahifasi."""
    cart = _get_cart(request)
    items = []
    total = 0
    for product_id, data in cart.items():
        subtotal = float(data['price']) * data['qty']
        total += subtotal
        items.append({
            'product_id': product_id,
            'name': data['name'],
            'price': data['price'],
            'qty': data['qty'],
            'image': data['image'],
            'subtotal': subtotal,
        })
    return render(request, 'shop/cart.html', {
        'cart_items': items,
        'cart_total': total,
    })
