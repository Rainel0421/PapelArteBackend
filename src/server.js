require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const orderRoutes = require("./routes/orders.routes");

const app = express();

app.use(cors({
  origin: [
    'http://localhost:5173',  // Para desarrollo local (Vite)
    'https://papelarte.vercel.app' // URL de tu Frontend en Vercel
  ],
  credentials: true
}));

app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);

// Manejo de errores centralizado
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Algo salió mal en el servidor." });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Papel Artes API corriendo en http://localhost:${PORT}`);
});