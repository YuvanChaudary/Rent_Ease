import { Response } from "express";
import { CartModel } from "../models/Cart.ts";
import { AuthenticatedRequest } from "../middleware/authMiddleware.ts";

export async function getUserCart(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const cart = await CartModel.findOne({ user: req.user.id });
    res.json(cart);
  } catch (err: any) {
    console.error("Fetch user cart error:", err);
    res.status(500).json({ message: "Server error retrieving cart state", error: err.message });
  }
}

export async function addToCart(req: AuthenticatedRequest, res: Response) {
  try {
    const { productId, tenure, quantity } = req.body;
    if (!productId || !tenure) {
      res.status(400).json({ message: "Product ID and tenure selection are required" });
      return;
    }

    const userId = req.user!.id;
    const currentCart = await CartModel.findOne({ user: userId });
    
    // Check if item is already in cart, update it. Else push.
    const items = [...(currentCart?.items || [])].map(item => {
      // items in JSON or populated are products. Simplify matching.
      const pId = typeof item.product === "object" ? (item.product._id || item.product.id) : item.product;
      return {
        productId: String(pId),
        tenure: Number(item.tenure),
        quantity: Number(item.quantity)
      };
    });

    const itemIndex = items.findIndex(item => item.productId === productId);
    const addedQty = Number(quantity) || 1;

    if (itemIndex !== -1) {
      items[itemIndex].quantity += addedQty;
      items[itemIndex].tenure = Number(tenure); // overwrite with new tenure option
    } else {
      items.push({
        productId,
        tenure: Number(tenure),
        quantity: addedQty
      });
    }

    const updatedCart = await CartModel.update(userId, items);
    res.json(updatedCart);
  } catch (err: any) {
    console.error("Add item to cart error:", err);
    res.status(500).json({ message: "Server error modifying cart state", error: err.message });
  }
}

export async function updateCartItem(req: AuthenticatedRequest, res: Response) {
  try {
    const { productId, tenure, quantity } = req.body;
    if (!productId) {
      res.status(400).json({ message: "Product ID is required" });
      return;
    }

    const userId = req.user!.id;
    const currentCart = await CartModel.findOne({ user: userId });
    
    const items = [...(currentCart?.items || [])].map(item => {
      const pId = typeof item.product === "object" ? (item.product._id || item.product.id) : item.product;
      return {
        productId: String(pId),
        tenure: Number(item.tenure),
        quantity: Number(item.quantity)
      };
    });

    const itemIndex = items.findIndex(item => item.productId === productId);
    if (itemIndex === -1) {
      res.status(404).json({ message: "Item not present in cart" });
      return;
    }

    if (tenure !== undefined) items[itemIndex].tenure = Number(tenure);
    if (quantity !== undefined) {
      const qty = Number(quantity);
      if (qty <= 0) {
        items.splice(itemIndex, 1); // remove
      } else {
        items[itemIndex].quantity = qty;
      }
    }

    const updatedCart = await CartModel.update(userId, items);
    res.json(updatedCart);
  } catch (err: any) {
    console.error("Update cart item error:", err);
    res.status(500).json({ message: "Server error modifying cart item", error: err.message });
  }
}

export async function deleteCartItem(req: AuthenticatedRequest, res: Response) {
  try {
    const { id: productId } = req.params; // DELETE /api/cart/:id
    const userId = req.user!.id;
    const currentCart = await CartModel.findOne({ user: userId });

    const items = [...(currentCart?.items || [])]
      .map(item => {
        const pId = typeof item.product === "object" ? (item.product._id || item.product.id) : item.product;
        return {
          productId: String(pId),
          tenure: Number(item.tenure),
          quantity: Number(item.quantity)
        };
      })
      .filter(item => item.productId !== productId);

    const updatedCart = await CartModel.update(userId, items);
    res.json(updatedCart);
  } catch (err: any) {
    console.error("Delete cart item error:", err);
    res.status(500).json({ message: "Server error deleting cart item", error: err.message });
  }
}
