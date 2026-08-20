from pathlib import Path
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from typing import Dict, List, Optional
from urllib.parse import quote_plus
from uuid import uuid4

app = FastAPI(title="Aryan Purse Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

class Product(BaseModel):
    id: str
    name: str
    price: int
    price_display: str
    image: Optional[str] = None
    description: Optional[str] = None

class CartItem(BaseModel):
    product_id: str
    quantity: int

class AddToCartRequest(BaseModel):
    product_id: str
    quantity: int = 1

class RemoveFromCartRequest(BaseModel):
    product_id: str

class UpdateCartRequest(BaseModel):
    product_id: str
    quantity: int

class OrderRequest(BaseModel):
    name: str = Field(min_length=1)
    phone: str = Field(min_length=1)
    city: str = Field(min_length=1)
    address: str = Field(min_length=1)
    notes: Optional[str] = ""
    cart_id: Optional[str] = None

products: List[Product] = [
    Product(id="elegant-handbag", name="Elegant Handbag", price=1999, price_display="₹1,999 / 12 pcs pack", image="WhatsApp Image 2026-08-05 at 4.34.40 PM.jpeg", description="Premium crafted handbag pack."),
    Product(id="leather-purse", name="Leather Purse", price=1499, price_display="₹1,499 / 12 pcs pack", image="WhatsApp Image 2026-08-05 at 4.34.40 PM (1).jpeg", description="Stylish leather purse pack."),
    Product(id="luxury-wallet", name="Luxury Wallet", price=999, price_display="₹999 / 12 pcs pack", image="WhatsApp Image 2026-08-05 at 4.34.40 PM (2).jpeg", description="Compact wallet pack."),
    Product(id="designer-tote", name="Designer Tote", price=2499, price_display="₹2,499 / 12 pcs pack", image="WhatsApp Image 2026-08-05 at 4.34.41 PM.jpeg", description="Designer tote pack."),
    Product(id="signature-clutch", name="Signature Clutch", price=1299, price_display="₹1,299 / 12 pcs pack", image="WhatsApp Image 2026-08-05 at 4.34.41 PM (1).jpeg", description="Elegant clutch pack."),
    Product(id="city-sling", name="City Sling", price=1799, price_display="₹1,799 / 12 pcs pack", image="WhatsApp Image 2026-08-05 at 4.34.41 PM (2).jpeg", description="Compact city sling pack."),
]

carts: Dict[str, Dict[str, int]] = {}


def get_cart(cart_id: str) -> Dict[str, int]:
    return carts.setdefault(cart_id, {})


def find_product(product_id: str) -> Product:
    for product in products:
        if product.id == product_id:
            return product
    raise HTTPException(status_code=404, detail="Product not found")


def create_cart_id() -> str:
    return str(uuid4())


@app.get("/products")
def get_products() -> List[Product]:
    return products


@app.get("/cart")
def read_cart(x_cart_id: Optional[str] = Header(None)):
    if not x_cart_id:
        return {"cart_id": None, "items": [], "total_amount": 0, "total_count": 0}
    cart = carts.get(x_cart_id, {})
    items = []
    total_amount = 0
    total_count = 0
    for product_id, quantity in cart.items():
        product = find_product(product_id)
        items.append({
            "product_id": product_id,
            "name": product.name,
            "price": product.price,
            "price_display": product.price_display,
            "image": product.image,
            "quantity": quantity,
            "line_total": product.price * quantity,
        })
        total_amount += product.price * quantity
        total_count += quantity
    return {"cart_id": x_cart_id, "items": items, "total_amount": total_amount, "total_count": total_count}


@app.post("/cart/add")
def add_to_cart(request: AddToCartRequest, x_cart_id: Optional[str] = Header(None)):
    if request.quantity < 1:
        raise HTTPException(status_code=400, detail="Quantity must be at least 1")
    find_product(request.product_id)
    if not x_cart_id:
        x_cart_id = create_cart_id()
    cart = get_cart(x_cart_id)
    cart[request.product_id] = cart.get(request.product_id, 0) + request.quantity
    return {"cart_id": x_cart_id, "message": "Item added to cart"}


@app.post("/cart/remove")
def remove_from_cart(request: RemoveFromCartRequest, x_cart_id: Optional[str] = Header(None)):
    if not x_cart_id or x_cart_id not in carts:
        raise HTTPException(status_code=404, detail="Cart not found")
    cart = carts[x_cart_id]
    if request.product_id in cart:
        del cart[request.product_id]
    return {"cart_id": x_cart_id, "message": "Item removed from cart"}


@app.put("/cart/update")
def update_cart(request: UpdateCartRequest, x_cart_id: Optional[str] = Header(None)):
    if not x_cart_id or x_cart_id not in carts:
        raise HTTPException(status_code=404, detail="Cart not found")
    if request.quantity < 0:
        raise HTTPException(status_code=400, detail="Quantity cannot be negative")

    find_product(request.product_id)
    cart = carts[x_cart_id]
    if request.quantity == 0:
        cart.pop(request.product_id, None)
    else:
        cart[request.product_id] = request.quantity

    return {"cart_id": x_cart_id, "message": "Cart updated"}


@app.post("/cart/clear")
def clear_cart(x_cart_id: Optional[str] = Header(None)):
    if x_cart_id and x_cart_id in carts:
        carts[x_cart_id] = {}
    return {"cart_id": x_cart_id, "message": "Cart cleared"}


@app.post("/order")
def create_order(request: OrderRequest):
    cart_id = request.cart_id
    if not cart_id or cart_id not in carts or not carts[cart_id]:
        raise HTTPException(status_code=400, detail="Cart is empty")
    cart = carts[cart_id]
    order_lines = []
    total_amount = 0
    for product_id, quantity in cart.items():
        product = find_product(product_id)
        line_total = product.price * quantity
        total_amount += line_total
        order_lines.append(f"{product.name} x{quantity} - ₹{line_total}")
    summary = "\n".join(order_lines)
    message = (
        f"Hello ARYAN PURSE,\n"
        f"I want to place an order.\n"
        f"Name: {request.name}\n"
        f"Phone: {request.phone}\n"
        f"City: {request.city}\n"
        f"Address: {request.address}\n"
        f"Notes: {request.notes or 'None'}\n"
        f"Order details:\n{summary}\n"
        f"Total: ₹{total_amount}\n"
        f"Please confirm the order and payment details."
    )
    encoded_message = quote_plus(message)
    return {"whatsapp_url": f"https://wa.me/918750889940?text={encoded_message}"}


STATIC_DIR = Path(__file__).resolve().parent
app.mount("/", StaticFiles(directory=str(STATIC_DIR), html=True), name="static")
