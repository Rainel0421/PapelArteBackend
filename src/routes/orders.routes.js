const express = require("express");
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
} = require("../controller/orders.controller");
const { requireAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

// Público: el cliente crea su pedido sin necesidad de login
router.post("/", createOrder);

// A partir de aquí, todo requiere estar logueado como admin
router.get("/", requireAdmin, getOrders);
router.get("/:id", requireAdmin, getOrderById);
router.patch("/:id", requireAdmin, updateOrder);
router.delete("/:id", requireAdmin, deleteOrder);

module.exports = router;