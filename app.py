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
    Product(id="elegant-handbag", name="Elegant Handbag", price=300, price_display="₹300", image="WhatsApp Image 2026-08-05 at 4.34.40 PM.jpeg"),
    Product(id="leather-purse", name="Leather Purse", price=300, price_display="₹300", image="WhatsApp Image 2026-08-05 at 4.34.40 PM (1).jpeg"),
    Product(id="luxury-wallet", name="Luxury Wallet", price=420, price_display="₹420", image="WhatsApp Image 2026-08-05 at 4.34.40 PM (2).jpeg"),
    Product(id="designer-tote", name="Designer Tote", price=420, price_display="₹420", image="WhatsApp Image 2026-08-05 at 4.34.41 PM.jpeg"),
    Product(id="signature-clutch", name="Signature Clutch", price=480, price_display="₹480", image="WhatsApp Image 2026-08-05 at 4.34.41 PM (1).jpeg"),
    Product(id="city-sling", name="City Sling", price=420, price_display="₹420", image="WhatsApp Image 2026-08-05 at 4.34.41 PM (2).jpeg"),
    Product(id="velvet-mini-purse", name="Velvet Mini Purse", price=480, price_display="₹480", image="WhatsApp Image 2026-08-05 at 4.34.42 PM.jpeg"),
    Product(id="premium-crossbody", name="Premium Crossbody", price=480, price_display="₹480", image="WhatsApp Image 2026-08-05 at 4.34.42 PM (1).jpeg"),
    Product(id="modern-satchel", name="Modern Satchel", price=660, price_display="₹660", image="WhatsApp Image 2026-08-05 at 4.34.42 PM (2).jpeg"),
    Product(id="bridal-evening-purse", name="Bridal Evening Purse", price=1920, price_display="₹1,920", image="WhatsApp Image 2026-08-10 at 4.08.10 PM.jpeg"),
    Product(id="luxury-evening-clutch", name="Luxury Evening Clutch", price=170, price_display="₹170", image="WhatsApp Image 2026-08-10 at 4.08.10 PM (1).jpeg"),
    Product(id="classic-diamond-purse", name="Classic Diamond Purse", price=180, price_display="₹180", image="WhatsApp Image 2026-08-10 at 4.08.11 PM (1).jpeg"),
    Product(id="royal-mini-wallet", name="Royal Mini Wallet", price=1920, price_display="₹1,920", image="WhatsApp Image 2026-08-10 at 4.08.11 PM (2).jpeg"),
    Product(id="glossy-party-purse", name="Glossy Party Purse", price=192, price_display="₹192", image="WhatsApp Image 2026-08-10 at 4.08.12 PM.jpeg"),
    Product(id="fancy-office-tote", name="Fancy Office Tote", price=576, price_display="₹576", image="WhatsApp Image 2026-08-10 at 4.08.12 PM (1).jpeg"),
    Product(id="trendy-tote", name="Trendy Tote", price=480, price_display="₹480", image="WhatsApp Image 2026-08-10 at 4.08.12 PM (2).jpeg"),
    Product(id="golden-evening-purse", name="Golden Evening Purse", price=660, price_display="₹660", image="WhatsApp Image 2026-08-10 at 4.08.12 PM (3).jpeg"),
    Product(id="hard-leather-purse", name="Hard Leather Purse", price=2160, price_display="₹2,160", image="WhatsApp Image 2026-08-10 at 4.08.13 PM.jpeg"),
    Product(id="elegant-day-purse", name="Elegant Day Purse", price=168, price_display="₹168", image="WhatsApp Image 2026-08-10 at 4.08.13 PM (1).jpeg"),
    Product(id="chic-carryall-purse", name="Chic Carryall Purse", price=180, price_display="₹180", image="WhatsApp Image 2026-08-10 at 4.08.14 PM.jpeg"),
    Product(id="luxury-travel-purse", name="Luxury Travel Purse", price=480, price_display="₹480", image="WhatsApp Image 2026-08-10 at 4.08.14 PM (1).jpeg"),
    Product(id="premium-party-purse", name="Premium Party Purse", price=480, price_display="₹480", image="WhatsApp Image 2026-08-10 at 4.08.14 PM (2).jpeg"),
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
