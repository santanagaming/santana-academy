const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireAdmin } = require('../middleware/auth');

router.get('/', (req, res) => {
  const productos = db.prepare('SELECT * FROM productos ORDER BY id DESC').all();
  res.json(productos);
});

router.get('/:id', (req, res) => {
  const producto = db.prepare('SELECT * FROM productos WHERE id = ?').get(req.params.id);
  if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json(producto);
});

router.post('/', requireAdmin, (req, res) => {
  const { nombre, descripcion, precio, categoria, imagen, stock } = req.body;
  if (!nombre || precio == null) {
    return res.status(400).json({ error: 'nombre y precio son obligatorios' });
  }
  const info = db.prepare(`
    INSERT INTO productos (nombre, descripcion, precio, categoria, imagen, stock)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(nombre, descripcion || '', precio, categoria || '', imagen || '', stock ?? 999);
  const nuevo = db.prepare('SELECT * FROM productos WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(nuevo);
});

router.put('/:id', requireAdmin, (req, res) => {
  const actual = db.prepare('SELECT * FROM productos WHERE id = ?').get(req.params.id);
  if (!actual) return res.status(404).json({ error: 'Producto no encontrado' });

  const { nombre, descripcion, precio, categoria, imagen, stock } = req.body;
  db.prepare(`
    UPDATE productos SET
      nombre = ?, descripcion = ?, precio = ?, categoria = ?, imagen = ?, stock = ?
    WHERE id = ?
  `).run(
    nombre ?? actual.nombre,
    descripcion ?? actual.descripcion,
    precio ?? actual.precio,
    categoria ?? actual.categoria,
    imagen ?? actual.imagen,
    stock ?? actual.stock,
    req.params.id
  );

  res.json(db.prepare('SELECT * FROM productos WHERE id = ?').get(req.params.id));
});

router.delete('/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM productos WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json({ ok: true });
});

module.exports = router;