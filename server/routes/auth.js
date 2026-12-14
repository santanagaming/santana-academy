const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

router.post('/login', (req, res) => {
  const { usuario, password } = req.body;
  if (usuario !== process.env.ADMIN_USER) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  const ok = bcrypt.compareSync(password, process.env.ADMIN_PASS_HASH);
  if (!ok) return res.status(401).json({ error: 'Credenciales inválidas' });

  const token = jwt.sign({ rol: 'admin' }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('admin_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' || process.env.RAILWAY_ENVIRONMENT ? true : false,
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  res.json({ ok: true });
});

router.post('/logout', (req, res) => {
  res.clearCookie('admin_token');
  res.json({ ok: true });
});

router.get('/yo', (req, res) => {
  try {
    const token = req.cookies.admin_token;
    if (!token) return res.status(401).json({ error: 'No autenticado' });
    jwt.verify(token, process.env.JWT_SECRET);
    res.json({ ok: true, usuario: process.env.ADMIN_USER });
  } catch {
    res.status(401).json({ error: 'Token inválido' });
  }
});

module.exports = router;