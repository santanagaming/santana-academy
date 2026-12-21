// ===== Carrito en localStorage =====
const getCarrito = () => JSON.parse(localStorage.getItem('carrito') || '[]');
const setCarrito = (c) => {
  localStorage.setItem('carrito', JSON.stringify(c));
  actualizarContador();
};

function actualizarContador() {
  const total = getCarrito().reduce((s, i) => s + i.cantidad, 0);
  const el = document.getElementById('contador');
  if (el) el.textContent = total;
}

function agregarAlCarrito(producto) {
  const c = getCarrito();
  const existente = c.find(i => i.id === producto.id);
  if (existente) existente.cantidad++;
  else c.push({ ...producto, cantidad: 1 });
  setCarrito(c);
  alert(`✅ "${producto.nombre}" agregado al carrito`);
}

// ===== Catálogo con cards rediseñadas (con imágenes reales) =====
async function cargarProductos() {
  const cont = document.getElementById('lista-productos');
  if (!cont) return;
  const res = await fetch('/api/productos');
  const productos = await res.json();

  const iconos = {
    guia: '📘',
    coaching: '🎓',
    torneo: '🏆',
    bundle: '🎁',
    arte: '🎨',
    otro: '📦'
  };

  const catNombres = {
    guia: 'GUÍA',
    coaching: 'COACHING',
    torneo: 'TORNEO',
    bundle: 'BUNDLE',
    arte: 'ARTE',
    otro: 'PRODUCTO'
  };

  cont.innerHTML = productos.map((p, idx) => {
    const cat = p.categoria || 'otro';
    const icono = iconos[cat] || '📦';
    const catNombre = catNombres[cat] || 'PRODUCTO';

    const features = (p.descripcion || '')
      .split(/[,\.]/)
      .map(f => f.trim())
      .filter(f => f.length > 3)
      .slice(0, 3);

    const esNuevo = idx < 2;

    // Si tiene imagen real (no es placeholder.svg), usar imagen
    const tieneImagenReal = p.imagen && !p.imagen.includes('placeholder');
    const imagenHTML = tieneImagenReal
      ? `<img src="${p.imagen}" alt="${p.nombre}" class="producto-img-real" loading="lazy">`
      : `<span class="producto-icono">${icono}</span>`;

    return `
      <div class="producto-card">
        <div class="producto-imagen cat-${cat}">
          ${imagenHTML}
          <div class="producto-badges">
            <span class="badge-cat">${catNombre}</span>
            ${esNuevo ? '<span class="badge-new">NEW</span>' : ''}
          </div>
        </div>
        <div class="producto-info">
          <h3>${p.nombre}</h3>
          ${features.length > 0 ? `
            <ul class="producto-features">
              ${features.map(f => `<li>✅ ${f}</li>`).join('')}
            </ul>
          ` : `<p class="producto-desc">${p.descripcion || ''}</p>`}
          <div class="producto-precio-row">
            <span class="producto-precio">$${Number(p.precio).toFixed(2)}</span>
            <span class="producto-moneda">USD</span>
          </div>
          <button class="producto-btn" onclick='agregarAlCarrito(${JSON.stringify(p)})'>
            🛒 Agregar al carrito
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// ===== Carrito =====
function renderCarrito() {
  const cont = document.getElementById('carrito-items');
  if (!cont) return;
  const c = getCarrito();
  if (c.length === 0) {
    cont.innerHTML = '<p style="padding:2rem;color:#9fb4ff">Tu carrito está vacío.</p>';
    return;
  }
  cont.innerHTML = c.map(i => `
    <div class="carrito-item">
      <span>${i.nombre} × ${i.cantidad}</span>
      <span>$${(i.precio * i.cantidad).toFixed(2)}</span>
    </div>
  `).join('');
  const total = c.reduce((s, i) => s + i.precio * i.cantidad, 0);
  document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

async function pagar() {
  const c = getCarrito();
  if (c.length === 0) return alert('Carrito vacío');
  const res = await fetch('/api/pagos/crear-sesion', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: c.map(i => ({ id: i.id, cantidad: i.cantidad })) })
  });
  const data = await res.json();
  if (data.url) window.location.href = data.url;
  else alert('Error: ' + data.error);
}

document.addEventListener('DOMContentLoaded', () => {
  actualizarContador();
  cargarProductos();
  renderCarrito();
});