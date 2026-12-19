const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const dbPath = process.env.DB_PATH || 'tienda.db';
const dir = path.dirname(dbPath);

if (dir && dir !== '.' && !fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio REAL NOT NULL,
    categoria TEXT,
    imagen TEXT,
    stock INTEGER DEFAULT 999,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS pedidos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT UNIQUE NOT NULL,
    cliente_nombre TEXT NOT NULL,
    cliente_email TEXT NOT NULL,
    cliente_whatsapp TEXT,
    items TEXT NOT NULL,
    total REAL NOT NULL,
    metodo_pago TEXT DEFAULT 'yape',
    estado TEXT DEFAULT 'pendiente',
    notas TEXT,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

const productosEjemplo = [
  { nombre: "Guía Estratégica Gunbound — Clase Armor", descripcion: "PDF de 45 páginas con ángulos, builds y tácticas 1v1. Por Santana.", precio: 9.99, categoria: "guia", imagen: "/img/placeholder.svg" },
  { nombre: "Coaching 1 a 1 (60 min) con Santana", descripcion: "Sesión privada por Discord. Revisamos tus replays y ajustamos tu gameplay.", precio: 24.99, categoria: "coaching", imagen: "/img/placeholder.svg" },
  { nombre: "Inscripción Torneo Santana Academy", descripcion: "Participa en el torneo mensual de la comunidad. Premios en créditos y merch.", precio: 4.99, categoria: "torneo", imagen: "/img/placeholder.svg" },
  { nombre: "Bundle Maestro Santana (Guía + Coaching + Torneo)", descripcion: "Ahorra 20% comprando los tres productos juntos.", precio: 34.99, categoria: "bundle", imagen: "/img/placeholder.svg" },
  { nombre: "Pack de Skins para Streamers", descripcion: "10 overlays y emotes personalizados para tu canal.", precio: 14.99, categoria: "arte", imagen: "/img/placeholder.svg" },
  { nombre: "Guía de DragonBound — Economía y Farming", descripcion: "Cómo farmear oro y materiales de forma eficiente y legal. Por Santana.", precio: 7.99, categoria: "guia", imagen: "/img/placeholder.svg" }
];

const count = db.prepare('SELECT COUNT(*) as c FROM productos').get().c;
if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO productos (nombre, descripcion, precio, categoria, imagen)
    VALUES (@nombre, @descripcion, @precio, @categoria, @imagen)
  `);
  productosEjemplo.forEach(p => insert.run(p));
  console.log('✅ Productos de ejemplo de Santana Academy insertados');
}

module.exports = db;