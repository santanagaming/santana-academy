const express = require('express');
const router = express.Router();
const Stripe = require('stripe');
const db = require('../db');

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

router.post('/crear-sesion', async (req, res) => {
  try {
    const { items } = req.body;
    const line_items = items.map(item => {
      const p = db.prepare('SELECT * FROM productos WHERE id = ?').get(item.id);
      if (!p) throw new Error(`Producto ${item.id} no existe`);
      return {
        price_data: {
          currency: 'usd',
          product_data: { name: p.nombre, description: p.descripcion },
          unit_amount: Math.round(p.precio * 100)
        },
        quantity: item.cantidad
      };
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/gracias.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/carrito.html`
    });

    res.json({ url: session.url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;