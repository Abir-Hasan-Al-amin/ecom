import { Router } from "express";
import { z } from "zod";
import { storage } from "../storage";

const router = Router();

// Mock orders data for demonstration
const mockOrders = [
  {
    id: 1,
    orderNumber: "ORD-2025-001",
    date: "2025-06-20",
    status: "delivered",
    total: 45999,
    items: [
      {
        id: 1,
        name: "Samsung WA70BG4441BY 7KG Top Load Washing Machine",
        price: 45999,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=400&h=300&fit=crop&crop=center&auto=format&q=80"
      }
    ]
  },
  {
    id: 2,
    orderNumber: "ORD-2025-002",
    date: "2025-06-18",
    status: "shipped",
    total: 67999,
    items: [
      {
        id: 2,
        name: "Samsung RT28T3922S8 253L Frost Free Refrigerator",
        price: 67999,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=400&h=300&fit=crop&crop=center&auto=format&q=80"
      }
    ]
  },
  {
    id: 3,
    orderNumber: "ORD-2025-003",
    date: "2025-06-15",
    status: "processing",
    total: 78999,
    items: [
      {
        id: 3,
        name: "LG 55UP7500PTC 55'' 4K UHD Smart TV",
        price: 78999,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=300&fit=crop&crop=center&auto=format&q=80"
      }
    ]
  }
];

// Mock wishlist data
const mockWishlist = [
  {
    id: 1,
    name: "Daikin FTKM50TV16U 1.5 Ton Inverter AC",
    price: 89999,
    compareAtPrice: 95999,
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&crop=center&auto=format&q=80",
    inStock: true,
    rating: 4.8
  },
  {
    id: 2,
    name: "Sony 65X90J 65'' 4K OLED Smart TV",
    price: 189999,
    compareAtPrice: 199999,
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=300&fit=crop&crop=center&auto=format&q=80",
    inStock: true,
    rating: 4.9
  },
  {
    id: 3,
    name: "Hitachi R-VG400PND3 382L Vacuum Insulated Refrigerator",
    price: 89999,
    image: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=400&h=300&fit=crop&crop=center&auto=format&q=80",
    inStock: false,
    rating: 4.7
  }
];

// Mock addresses data
const mockAddresses = [
  {
    id: 1,
    type: "home",
    name: "John Doe",
    phone: "+880 1712-345678",
    address: "House 15, Road 7, Block C",
    city: "Dhaka",
    area: "Bashundhara R/A",
    isDefault: true
  },
  {
    id: 2,
    type: "office",
    name: "John Doe",
    phone: "+880 1712-345678",
    address: "Suite 401, Pacific Tower",
    city: "Dhaka",
    area: "Gulshan-2",
    isDefault: false
  }
];

// Get user orders
router.get("/orders", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  res.json(mockOrders);
});

// Get user wishlist
router.get("/wishlist", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  res.json(mockWishlist);
});

// Remove from wishlist
router.delete("/wishlist/:id", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  const { id } = req.params;
  // In a real app, remove from database
  res.json({ success: true, message: "Item removed from wishlist" });
});

// Get user addresses
router.get("/addresses", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  res.json(mockAddresses);
});

// Add new address
router.post("/addresses", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  const addressSchema = z.object({
    type: z.enum(["home", "office", "other"]),
    name: z.string().min(1),
    phone: z.string().min(1),
    address: z.string().min(1),
    city: z.string().min(1),
    area: z.string().min(1),
    isDefault: z.boolean().optional()
  });
  
  try {
    const validatedData = addressSchema.parse(req.body);
    const newAddress = {
      id: Date.now(),
      ...validatedData,
      isDefault: validatedData.isDefault || false
    };
    
    res.status(201).json(newAddress);
  } catch (error) {
    res.status(400).json({ error: "Invalid address data" });
  }
});

// Update address
router.put("/addresses/:id", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  const { id } = req.params;
  // In a real app, update in database
  res.json({ success: true, message: "Address updated" });
});

// Delete address
router.delete("/addresses/:id", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  const { id } = req.params;
  // In a real app, delete from database
  res.json({ success: true, message: "Address deleted" });
});

export default router;