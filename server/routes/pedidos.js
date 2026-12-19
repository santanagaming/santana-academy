const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireAdmin } = require('../middleware/auth');

// Genera un código de pedido único tipo "SA-20251218-0001"
function generarCodigo() {
  const fecha = new Date();
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  const count = db.prepare('SELECT COUNT(*) as c FROM pedidos').get().c + 1;
  const num = String(count).padStart(4, '0');
  return `SA-${y}${m}${d}-${num}`;
}

// POST /api/pedidos — crear un pedido (público)
router.post('/', (req, res) => {
  try {
    const { cliente_nombre, cliente_email, cliente_whatsapp, items, total, notas } = req.body;

    if (!cliente_nombre || !cliente_email || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Faltan datos: nombre, email y productos son obligatorios' });
    }

    if (typeof total !== 'number' || total <= 0) {
      return res.status(400).json({ error: 'Total inválido' });
    }

    const codigo = generarCodigo();

    const info = db.prepare(`
      INSERT INTO pedidos (codigo, cliente_nombre, cliente_email, cliente_whatsapp, items, total, metodo_pago, notas)
      VALUES (?, ?, ?, ?, ?, ?, 'yape', ?)
    `).run(
      codigo,
      cliente_nombre,
      cliente_email,
      cliente_whatsapp || '',
      JSON.stringify(items),
      total,
      notas || ''
    );

    const pedido = db.prepare('SELECT * FROM pedidos WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(pedido);
  } catch (err) {
    console.error('Error creando pedido:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/pedidos — listar todos los pedidos (solo admin)
router.get('/', requireAdmin, (req, res) => {
  const pedidos = db.prepare('SELECT * FROM pedidos ORDER BY id DESC').all();
  res.json(pedidos);
});

// GET /api/pedidos/:codigo — consultar un pedido por código (público)
router.get('/:codigo', (req, res) => {
  const pedido = db.prepare('SELECT * FROM pedidos WHERE codigo = ?').get(req.params.codigo);
  if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' });
  res.json(pedido);
});

// PUT /api/pedidos/:id — actualizar estado del pedido (solo admin)
router.put('/:id', requireAdmin, (req, res) => {
  const actual = db.prepare('SELECT * FROM pedidos WHERE id = ?').get(req.params.id);
  if (!actual) return res.status(404).json({ error: 'Pedido no encontrado' });

  const { estado, notas } = req.body;
  const estadosValidos = ['pendiente', 'pagado', 'enviado', 'cancelado'];
  if (estado && !estadosValidos.includes(estado)) {
    return res.status(400).json({ error: 'Estado inválido. Usa: pendiente, pagado, enviado, cancelado' });
  }

  db.prepare(`
    UPDATE pedidos SET estado = ?, notas = ?, actualizado_en = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    estado ?? actual.estado,
    notas ?? actual.notas,
    req.params.id
  );

  res.json(db.prepare('SELECT * FROM pedidos WHERE id = ?').get(req.params.id));
});

// DELETE /api/pedidos/:id — eliminar pedido (solo admin)
router.delete('/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM pedidos WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Pedido no encontrado' });
  res.json({ ok: true });
});

// GET /api/pedidos/config/yape — devuelve datos de Yape para mostrar al cliente (público)
router.get('/config/yape', (req, res) => {
  res.json({
    numero: process.env.YAPE_NUMERO || '',
    titular: process.env.YAPE_TITULAR || 'Santana',
    whatsapp: process.env.WHATSAPP_NUMERO || ''
  });
});

module.exports = router;