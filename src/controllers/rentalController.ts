import { Response } from "express";
import { RentalModel } from "../models/Rental.ts";
import { ProductModel } from "../models/Product.ts";
import { CartModel } from "../models/Cart.ts";
import { AuthenticatedRequest } from "../middleware/authMiddleware.ts";

export async function createRentalOrder(req: AuthenticatedRequest, res: Response) {
  try {
    const { deliveryAddress, deliveryDate, items } = req.body;
    const userId = req.user!.id;

    if (!deliveryAddress || !deliveryDate) {
      res.status(400).json({ message: "Delivery address and slated delivery date are required to checkout" });
      return;
    }

    let orderItems = items;

    // If items are not passed explicitly in query, pull from user active cart state
    if (!orderItems || !orderItems.length) {
      const cart = await CartModel.findOne({ user: userId });
      if (!cart || !cart.items || !cart.items.length) {
        res.status(400).json({ message: "Your shopping cart is empty. Please select products to rent." });
        return;
      }
      orderItems = cart.items.map(item => {
        const pId = typeof item.product === "object" ? (item.product._id || item.product.id) : item.product;
        return {
          productId: String(pId),
          tenure: item.tenure,
          quantity: item.quantity,
          monthlyRent: (item.product as any).monthlyRent || 0,
          securityDeposit: (item.product as any).securityDeposit || 0
        };
      });
    }

    const createdRentals = [];

    for (const item of orderItems) {
      const product = await ProductModel.findById(item.productId);
      if (!product) {
        res.status(404).json({ message: `Product item ${item.productId} no longer exists in inventory.` });
        return;
      }

      if (product.quantity < item.quantity) {
        res.status(400).json({
          message: `Insufficient stock for product '${product.name}'. Remaining: ${product.quantity}, Requested: ${item.quantity}`
        });
        return;
      }

      // Calculate rental times
      const start = new Date(deliveryDate);
      const end = new Date(deliveryDate);
      end.setMonth(start.getMonth() + Number(item.tenure));

      // Create subscription order standard
      const rental = await RentalModel.create({
        user: userId,
        product: item.productId,
        deliveryAddress,
        deliveryDate: start,
        rentalStartDate: start,
        rentalEndDate: end,
        monthlyRent: product.monthlyRent * Number(item.quantity),
        securityDeposit: product.securityDeposit * Number(item.quantity),
        status: "pending"
      });

      // Decrement inventory stock
      const updatedQty = product.quantity - Number(item.quantity);
      await ProductModel.findByIdAndUpdate(item.productId, {
        quantity: updatedQty,
        available: updatedQty > 0
      });

      createdRentals.push(rental);
    }

    // Purge cart states upon successful checkout operations
    await CartModel.clear(userId);

    res.status(201).json({
      message: "Rental order placed successfully",
      rentals: createdRentals
    });
  } catch (err: any) {
    console.error("Placing rental order fault:", err);
    res.status(500).json({ message: "Server error checking out rental order", error: err.message });
  }
}

export async function getUserRentals(req: AuthenticatedRequest, res: Response) {
  try {
    const rentals = await RentalModel.find({ user: req.user!.id });
    res.json(rentals);
  } catch (err: any) {
    console.error("Fetch user rentals error:", err);
    res.status(500).json({ message: "Server error gathering your rental list", error: err.message });
  }
}

export async function getAllRentals(req: AuthenticatedRequest, res: Response) {
  try {
    const rentals = await RentalModel.find();
    res.json(rentals);
  } catch (err: any) {
    console.error("Admin fetch rentals error:", err);
    res.status(500).json({ message: "Server error obtaining all platform rentals", error: err.message });
  }
}

export async function updateRentalState(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { status, extendMonths } = req.body;
    const userId = req.user!.id;
    const isUserAdmin = req.user!.role === "admin";

    const rental = await RentalModel.findById(id);
    if (!rental) {
      res.status(404).json({ message: "Rental record not found" });
      return;
    }

    // Verify ownership permissions if user is not admin
    const rentalUserId = typeof rental.user === "object" ? (rental.user._id || rental.user.id) : rental.userId || rental.user;
    if (!isUserAdmin && String(rentalUserId) !== userId) {
      res.status(403).json({ message: "Access denied. This is not your rental plan." });
      return;
    }

    const updates: any = {};

    // 1. Double tenure extension
    if (extendMonths) {
      const currentEndDate = new Date(rental.rentalEndDate);
      currentEndDate.setMonth(currentEndDate.getMonth() + Number(extendMonths));
      updates.rentalEndDate = currentEndDate;
    }

    // 2. Cancellation and refund processing
    if (status === "cancelled") {
      if (rental.status === "completed" || rental.status === "cancelled" || rental.status === "rejected") {
        res.status(400).json({ message: `Cannot cancel a rental that is already completed, rejected, or cancelled` });
        return;
      }
      updates.status = "cancelled";

      // Re-increment product stock levels
      const pId = typeof rental.product === "object" ? (rental.product._id || rental.product.id) : rental.productId || rental.product;
      const product = await ProductModel.findById(String(pId));
      if (product) {
        // Count quantity. Standard is 1 if unspecified, or calculate based on rent ratios
        const qtyToReturn = 1; // standard
        await ProductModel.findByIdAndUpdate(String(pId), {
          quantity: product.quantity + qtyToReturn,
          available: true
        });
      }
    } else if (status) {
      // Admin-only updates for official states (approved, rejected, active, completed)
      if (!isUserAdmin) {
        res.status(403).json({ message: "Only platform administrators can approve or progress rental states" });
        return;
      }
      updates.status = status;

      // If transition to rejected, return quantities
      if (status === "rejected" && rental.status !== "rejected") {
        const pId = typeof rental.product === "object" ? (rental.product._id || rental.product.id) : rental.productId || rental.product;
        const product = await ProductModel.findById(String(pId));
        if (product) {
          await ProductModel.findByIdAndUpdate(String(pId), {
            quantity: product.quantity + 1,
            available: true
          });
        }
      }
    }

    const updatedRental = await RentalModel.findByIdAndUpdate(id, updates);
    res.json({
      message: "Rental plan updated successfully",
      rental: updatedRental
    });
  } catch (err: any) {
    console.error("Error updating rental transaction:", err);
    res.status(500).json({ message: "Server error altering rental transaction details", error: err.message });
  }
}
