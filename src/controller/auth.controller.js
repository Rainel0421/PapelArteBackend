const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../lib/prismaclient");

async function login(req, res) {
  const { usuario, password } = req.body;

  if (!usuario || !password) {
    return res.status(400).json({ error: "Usuario y contraseña son obligatorios." });
  }

  const admin = await prisma.admin.findUnique({ where: { usuario } });
  if (!admin) {
    return res.status(401).json({ error: "Credenciales inválidas." });
  }

  const passwordValida = await bcrypt.compare(password, admin.password);
  if (!passwordValida) {
    return res.status(401).json({ error: "Credenciales inválidas." });
  }

  const token = jwt.sign(
    { id: admin.id, usuario: admin.usuario },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  );

  res.json({ token, admin: { id: admin.id, usuario: admin.usuario } });
}

module.exports = { login };