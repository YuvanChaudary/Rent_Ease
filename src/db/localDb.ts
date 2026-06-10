import fs from "fs";
import path from "path";

// A robust local file-backed JSON store matching MongoDB collections perfectly
// for visual testing and sandbox execution when Mongo is not connected.
const DB_FILE = path.join(process.cwd(), "database.json");

export interface LocalUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  phone: string;
  address: string;
  role: "user" | "admin";
  isBlocked: boolean;
  createdAt: string;
}

export interface LocalProduct {
  id: string;
  name: string;
  description: string;
  category: "Furniture" | "Appliances";
  monthlyRent: number;
  securityDeposit: number;
  tenureOptions: number[]; // e.g., [3, 6, 12] months
  quantity: number;
  image: string;
  available: boolean;
  createdAt: string;
}

export interface LocalRental {
  id: string;
  userId: string;
  productId: string;
  deliveryAddress: string;
  deliveryDate: string;
  rentalStartDate: string;
  rentalEndDate: string;
  monthlyRent: number;
  securityDeposit: number;
  status: "pending" | "approved" | "rejected" | "active" | "completed" | "cancelled";
  createdAt: string;
}

export interface LocalMaintenance {
  id: string;
  userId: string;
  productId: string;
  issueDescription: string;
  status: "pending" | "resolving" | "resolved";
  createdAt: string;
}

export interface LocalCartItem {
  productId: string;
  tenure: number;
  quantity: number;
}

export interface LocalCart {
  userId: string;
  items: LocalCartItem[];
}

export interface LocalSchema {
  users: LocalUser[];
  products: LocalProduct[];
  rentals: LocalRental[];
  maintenance: LocalMaintenance[];
  carts: LocalCart[];
}

// Pre-seeded products for outstanding out-of-the-box experience
const defaultProducts: LocalProduct[] = [
  {
    id: "prod-1",
    name: "Emperor L-Shaped Sectional Sofa",
    description: "Ultra-comfortable, modular, premium grey fabric sectional perfect for modern living rooms. Easy-to-clean stain-resistant tech fabric with plush memory foam core support.",
    category: "Furniture",
    monthlyRent: 49,
    securityDeposit: 150,
    tenureOptions: [3, 6, 12, 24],
    quantity: 12,
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=800",
    available: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "prod-2",
    name: "ErgoComfort Orthopedic Task Chair",
    description: "Premium ergonomic corporate desk chair with 3D lumbar support adjustability, dynamic mesh breathing back, and synchronization seat tilting.",
    category: "Furniture",
    monthlyRent: 15,
    securityDeposit: 50,
    tenureOptions: [3, 6, 12],
    quantity: 25,
    image: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&q=80&w=800",
    available: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "prod-3",
    name: "Signature Solid Oak Dining Table",
    description: "Handcrafted natural oak dining table with four minimalist cushioned chairs. Refined sleek oil finish showcasing authentic premium wood grains.",
    category: "Furniture",
    monthlyRent: 35,
    securityDeposit: 100,
    tenureOptions: [6, 12, 18],
    quantity: 8,
    image: "https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&q=80&w=800",
    available: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "prod-4",
    name: "HydroFresh Inverter Double-Door Fridge",
    description: "350L smart twin eco-inverter cooling double-door refrigerator. Low power consumption, super silent, with adjustable toughened glass organizer racks.",
    category: "Appliances",
    monthlyRent: 39,
    securityDeposit: 120,
    tenureOptions: [3, 6, 12, 18],
    quantity: 15,
    image: "https://images.unsplash.com/photo-1549046467-f13155ca6025?auto=format&fit=crop&q=80&w=800",
    available: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "prod-5",
    name: "Cyclone Steam Smart Front-Load Washer",
    description: "8kg high-efficiency smart front-load washing machine featuring sanitizing steam-allergy guard cycle and deep express speed wash controller.",
    category: "Appliances",
    monthlyRent: 29,
    securityDeposit: 90,
    tenureOptions: [3, 6, 12, 24],
    quantity: 10,
    image: "https://images.unsplash.com/photo-1582730147234-5264b66dfdfc?auto=format&fit=crop&q=80&w=800",
    available: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "prod-6",
    name: "CineMax 4K Ultra-Short Throw Projector",
    description: "2500 ANSI Lumens, 4K high fidelity intelligent projection system with integrated Harmon Kardon atmospheric theater soundbars.",
    category: "Appliances",
    monthlyRent: 55,
    securityDeposit: 200,
    tenureOptions: [3, 6, 12],
    quantity: 6,
    image: "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&q=80&w=800",
    available: true,
    createdAt: new Date().toISOString(),
  }
];

export class LocalDbHelper {
  private data: LocalSchema;

  constructor() {
    this.data = {
      users: [],
      products: [],
      rentals: [],
      maintenance: [],
      carts: [],
    };
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, "utf-8");
        this.data = JSON.parse(fileContent);
        // Ensure standard fields exist
        if (!this.data.users) this.data.users = [];
        if (!this.data.products || this.data.products.length === 0) {
          this.data.products = defaultProducts;
        }
        if (!this.data.rentals) this.data.rentals = [];
        if (!this.data.maintenance) this.data.maintenance = [];
        if (!this.data.carts) this.data.carts = [];
      } else {
        this.data.products = defaultProducts;
        this.save();
      }
    } catch (err) {
      console.warn("Could not read local DB, initializing empty state", err);
      this.data.products = defaultProducts;
    }
  }

  public save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (err) {
      console.error("Local database save error:", err);
    }
  }

  // Users
  getUsers() { return this.data.users; }
  addUser(user: LocalUser) { this.data.users.push(user); this.save(); }
  updateUser(id: string, updates: Partial<LocalUser>) {
    const user = this.data.users.find(u => u.id === id);
    if (user) {
      Object.assign(user, updates);
      this.save();
    }
    return user;
  }

  // Products
  getProducts() { return this.data.products; }
  getProduct(id: string) { return this.data.products.find(p => p.id === id); }
  addProduct(product: LocalProduct) { this.data.products.push(product); this.save(); }
  updateProduct(id: string, updates: Partial<LocalProduct>) {
    const p = this.data.products.find(item => item.id === id);
    if (p) {
      Object.assign(p, updates);
      this.save();
    }
    return p;
  }
  deleteProduct(id: string) {
    this.data.products = this.data.products.filter(p => p.id !== id);
    this.save();
  }

  // Rentals
  getRentals() { return this.data.rentals; }
  getRental(id: string) { return this.data.rentals.find(r => r.id === id); }
  addRental(rental: LocalRental) { this.data.rentals.push(rental); this.save(); }
  updateRental(id: string, updates: Partial<LocalRental>) {
    const r = this.data.rentals.find(item => item.id === id);
    if (r) {
      Object.assign(r, updates);
      this.save();
    }
    return r;
  }

  // Maintenance
  getMaintenance() { return this.data.maintenance; }
  addMaintenance(m: LocalMaintenance) { this.data.maintenance.push(m); this.save(); }
  updateMaintenance(id: string, updates: Partial<LocalMaintenance>) {
    const m = this.data.maintenance.find(item => item.id === id);
    if (m) {
      Object.assign(m, updates);
      this.save();
    }
    return m;
  }

  // Carts
  getCart(userId: string) {
    let cart = this.data.carts.find(c => c.userId === userId);
    if (!cart) {
      cart = { userId, items: [] };
      this.data.carts.push(cart);
      this.save();
    }
    return cart;
  }
  saveCart(userId: string, items: LocalCartItem[]) {
    const index = this.data.carts.findIndex(c => c.userId === userId);
    if (index !== -1) {
      this.data.carts[index].items = items;
    } else {
      this.data.carts.push({ userId, items });
    }
    this.save();
  }
}

export const localDb = new LocalDbHelper();
