const bcrypt = require("bcryptjs");

// Cambia esto por la contraseña que quieras usar
const password = "0";

const hash = bcrypt.hashSync(password, 10);

console.log("Password en texto plano:", password);
console.log("Hash generado:         ", hash);
console.log("Longitud del hash:      ", hash.length);