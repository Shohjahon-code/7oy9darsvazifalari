def cart_count(request):
    """
    Har bir so'rovda sessiyadan savat sonini navbar-ga uzatadi.
    """
    cart = request.session.get('cart', {})
    total = sum(item['qty'] for item in cart.values())
    return {'cart_count': total}
