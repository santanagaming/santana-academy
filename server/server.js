require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const cookieParser = require('cookie-parser');

const imgDir = path.join(__dirname, '..', 'public', 'img');
if (!fs.existsSync(imgDir)) {
  fs.mkdirSync(imgDir, { recursive: true });
}

const productosRouter = require('./routes/productos');
const pagosRouter = require('./routes/pagos');
const authRouter = require('./routes/auth');
const uploadRouter = require('./routes/upload');
const pedidosRouter = require('./routes/pedidos');

const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/productos', productosRouter);
app.use('/api/pagos', pagosRouter);
app.use('/api/auth', authRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/pedidos', pedidosRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🛡️  Santana Academy corriendo en http://localhost:${PORT}`);
});