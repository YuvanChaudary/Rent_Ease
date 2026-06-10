import { Request, Response } from "express";
import { ProductModel } from "../models/Product.ts";

export async function getProducts(req: Request, res: Response) {
  try {
    const { category, search } = req.query;
    let products = await ProductModel.find();

    if (category) {
      products = products.filter(p => p.category?.toLowerCase() === String(category).toLowerCase());
    }

    if (search) {
      const q = String(search).toLowerCase();
      products = products.filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
      );
    }

    res.json(products);
  } catch (err: any) {
    console.error("Fetch products error:", err);
    res.status(500).json({ message: "Server error fetching products", error: err.message });
  }
}

export async function getProductById(req: Request, res: Response) {
  try {
    const product = await ProductModel.findById(req.params.id);
    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }
    res.json(product);
  } catch (err: any) {
    console.error("Fetch product details error:", err);
    res.status(500).json({ message: "Server error fetching product details", error: err.message });
  }
}

export async function createProduct(req: Request, res: Response) {
  try {
    const { name, description, category, monthlyRent, securityDeposit, tenureOptions, quantity, image } = req.body;

    if (!name || !description || !category || !monthlyRent || !securityDeposit) {
      res.status(400).json({ message: "Missing required fields to insert product" });
      return;
    }

    // Capture standard categories
    if (!["Furniture", "Appliances"].includes(category)) {
      res.status(400).json({ message: "Category must be either 'Furniture' or 'Appliances'" });
      return;
    }

    const newProduct = await ProductModel.create({
      name,
      description,
      category,
      monthlyRent: Number(monthlyRent),
      securityDeposit: Number(securityDeposit),
      tenureOptions: tenureOptions || [3, 6, 12],
      quantity: Number(quantity) || 1,
      image: image || "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=800",
      available: (Number(quantity) || 1) > 0
    });

    res.status(201).json(newProduct);
  } catch (err: any) {
    console.error("Create product inventory error:", err);
    res.status(500).json({ message: "Server error adding product to inventory", error: err.message });
  }
}

export async function updateProduct(req: Request, res: Response) {
  try {
    const updated = await ProductModel.findByIdAndUpdate(req.params.id, req.body);
    if (!updated) {
      res.status(404).json({ message: "Product not found to update" });
      return;
    }
    res.json({ message: "Product updated successfully", product: updated });
  } catch (err: any) {
    console.error("Update product inventory error:", err);
    res.status(500).json({ message: "Server error updating product", error: err.message });
  }
}

export async function deleteProduct(req: Request, res: Response) {
  try {
    const deleted = await ProductModel.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ message: "Product not found to delete" });
      return;
    }
    res.json({ message: "Product deleted from inventory successfully" });
  } catch (err: any) {
    console.error("Delete product inventory error:", err);
    res.status(500).json({ message: "Server error deleting product", error: err.message });
  }
}
