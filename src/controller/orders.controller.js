const prisma = require("../lib/prismaclient");

const ESTADOS_VALIDOS = ["PENDIENTE", "EN_PROCESO", "ENTREGADO", "CANCELADO"];

/* ---------- Público: crear un pedido, sin login ---------- */
async function createOrder(req, res) {
  const { nombre, telefono, detalles, servicios, total } = req.body;

  if (!nombre?.trim() || !telefono?.trim()) {
    return res.status(400).json({ error: "Nombre y teléfono son obligatorios." });
  }

  let totalValue;
  if (total !== undefined) {
    totalValue = typeof total === "string" ? Number(total) : total;
    if (!Number.isFinite(totalValue) || totalValue < 0) {
      return res.status(400).json({ error: "El total debe ser un número válido igual o mayor a 0." });
    }
  }

  if (!Array.isArray(servicios) || servicios.length === 0) {
    return res.status(400).json({ error: "Debes incluir al menos un servicio." });
  }

  const itemsValidos = servicios.every(
    (s) => typeof s.servicio === "string" && s.servicio.trim() && Number.isInteger(s.cantidad) && s.cantidad > 0
  );
  if (!itemsValidos) {
    return res.status(400).json({ error: "Cada servicio debe tener nombre y una cantidad válida." });
  }

  const order = await prisma.order.create({
    data: {
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      detalles: detalles?.trim() || null,
      total: totalValue !== undefined ? totalValue : undefined,
      items: {
        create: servicios.map((s) => ({
          servicio: s.servicio.trim(),
          cantidad: s.cantidad,
        })),
      },
    },
    include: { items: true },
  });

  res.status(201).json(order);
}

/* ---------- Admin: listar pedidos, con filtro opcional por estado ---------- */
async function getOrders(req, res) {
  const { estado } = req.query;

  if (estado && !ESTADOS_VALIDOS.includes(estado)) {
    return res.status(400).json({ error: `Estado inválido. Usa uno de: ${ESTADOS_VALIDOS.join(", ")}` });
  }

  const orders = await prisma.order.findMany({
    where: estado ? { estado } : undefined,
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  res.json(orders);
}

/* ---------- Admin: ver un pedido específico ---------- */
async function getOrderById(req, res) {
  const { id } = req.params;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });

  if (!order) {
    return res.status(404).json({ error: "Pedido no encontrado." });
  }

  res.json(order);
}

/* ---------- Admin: actualizar un pedido completo ---------- */
async function updateOrder(req, res) {
  const { id } = req.params;
  const { nombre, telefono, detalles, estado, servicios, total } = req.body;

  if (estado !== undefined && !ESTADOS_VALIDOS.includes(estado)) {
    return res.status(400).json({ error: `Estado inválido. Usa uno de: ${ESTADOS_VALIDOS.join(", ")}` });
  }

  let totalValue;
  if (total !== undefined) {
    totalValue = typeof total === "string" ? Number(total) : total;
    if (!Number.isFinite(totalValue) || totalValue < 0) {
      return res.status(400).json({ error: "El total debe ser un número válido igual o mayor a 0." });
    }
  }

  if (nombre !== undefined && !nombre?.trim()) {
    return res.status(400).json({ error: "Nombre no puede estar vacío." });
  }

  if (telefono !== undefined && !telefono?.trim()) {
    return res.status(400).json({ error: "Teléfono no puede estar vacío." });
  }

  if (servicios !== undefined) {
    if (!Array.isArray(servicios) || servicios.length === 0) {
      return res.status(400).json({ error: "Debes incluir al menos un servicio." });
    }

    const itemsValidos = servicios.every(
      (s) => typeof s.servicio === "string" && s.servicio.trim() && Number.isInteger(s.cantidad) && s.cantidad > 0
    );
    if (!itemsValidos) {
      return res.status(400).json({ error: "Cada servicio debe tener nombre y una cantidad válida." });
    }
  }

  const data = {};
  if (nombre !== undefined) data.nombre = nombre.trim();
  if (telefono !== undefined) data.telefono = telefono.trim();
  if (detalles !== undefined) data.detalles = detalles?.trim() || null;
  if (estado !== undefined) data.estado = estado;
  if (total !== undefined) data.total = totalValue;
  if (servicios !== undefined) {
    data.items = {
      deleteMany: {},
      create: servicios.map((s) => ({
        servicio: s.servicio.trim(),
        cantidad: s.cantidad,
      })),
    };
  }

  if (Object.keys(data).length === 0) {
    return res.status(400).json({ error: "No hay datos para actualizar." });
  }

  try {
    const order = await prisma.order.update({
      where: { id },
      data,
      include: { items: true },
    });
    res.json(order);
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Pedido no encontrado." });
    }
    console.error(err);
    res.status(500).json({ error: "Error interno al actualizar el pedido." });
  }
}


/* ---------- Admin: eliminar un pedido ---------- */
async function deleteOrder(req, res) {
  const { id } = req.params;
  try {
    await prisma.order.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    res.status(404).json({ error: "Pedido no encontrado." });
  }
}

module.exports = { createOrder, getOrders, getOrderById, updateOrder, deleteOrder };