// =============================================
//   FityGO — app.js final
//   API: http://localhost:8000
// =============================================

const API = "http://localhost:8000";

// =============================================
//  SESIÓN
// =============================================

function guardarSesion(u)  { sessionStorage.setItem("usuario", JSON.stringify(u)); }
function obtenerSesion()   { const d = sessionStorage.getItem("usuario"); return d ? JSON.parse(d) : null; }
function cerrarSesion()    { sessionStorage.removeItem("usuario"); window.location.href = "login.html"; }
function esAdmin()         { const u = obtenerSesion(); return u && u.rol === "ADMIN"; }
function protegerPagina()  { if (!obtenerSesion()) { window.location.href = "login.html"; return false; } return true; }

// =============================================
//  LOGIN
// =============================================

async function iniciarSesion(event) {
  event.preventDefault();
  const correo   = document.getElementById("correo").value.trim();
  const password = document.getElementById("password").value;

  try {
    const res = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo, password })
    });
    if (res.ok) {
      guardarSesion(await res.json());
      window.location.href = "interfaz.html";
    } else {
      const err = await res.json();
      alert("" + (err.error || "Correo o contraseña incorrectos"));
    }
  } catch (e) {
    alert("No se pudo conectar con la API. ¿Está corriendo en el puerto 8000?");
  }
}

// =============================================
//  PERMISOS Y ROLES
// =============================================

function aplicarPermisos() {
  const pagina = window.location.pathname.split("/").pop();
  if (!esAdmin()) {
    document.querySelectorAll(".btn-add").forEach(b => b.style.display = "none");
    document.querySelectorAll(".edit, .delete").forEach(b => b.style.display = "none");
    const bloqueadas = ["agregar.html","editar.html","agregar_usuario.html","editar_usuario.html"];
    if (bloqueadas.includes(pagina)) mostrarAccesoDenegado();
  }
}

function mostrarAccesoDenegado() {
  const main = document.querySelector(".main");
  if (main) main.innerHTML = `
    <div style="text-align:center;margin-top:100px;">
      <div style="font-size:60px;"></div>
      <h2 style="margin-top:15px;">Acceso denegado</h2>
      <p style="color:#555;margin-top:8px;">No tienes permisos para esta sección.</p>
      <a href="interfaz.html" style="display:inline-block;margin-top:20px;padding:10px 25px;
         background:#3fd26f;color:white;border-radius:8px;text-decoration:none;font-weight:bold;">
        ← Volver al inicio
      </a>
    </div>`;
}

function mostrarUsuarioHeader() {
  const s = obtenerSesion();
  const el = document.getElementById("nombre-usuario");
  if (el && s) el.textContent = `${s.nombre} (${s.rol}) 👤`;
}

// =============================================
//  PRODUCTOS — LISTAR
// =============================================

async function cargarProductos() {
  const tbody = document.getElementById("tbody-productos");
  if (!tbody) return;
  tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#999;padding:20px;">Cargando...</td></tr>`;

  try {
    const res = await fetch(`${API}/productos`);
    if (!res.ok) throw new Error();
    const productos = await res.json();

    if (productos.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#999;padding:20px;">No hay productos registrados</td></tr>`;
      return;
    }

    tbody.innerHTML = "";
    productos.forEach(p => {
      const acciones = esAdmin()
        ? `<a href="editar.html?id=${p.id}" class="edit">Editar</a>
           <a href="#" class="delete" onclick="eliminarProducto(${p.id}); return false;">Eliminar</a>`
        : `<span style="color:#aaa;font-size:13px;">Solo lectura</span>`;

      tbody.innerHTML += `
        <tr>
          <td>${p.id}</td>
          <td>${p.nombre}</td>
          <td>${p.categoria || "—"}</td>
          <td>$${Number(p.precio).toLocaleString("es-CO")}</td>
          <td>${p.stock}</td>
          <td>${acciones}</td>
        </tr>`;
    });
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="6" style="color:red;padding:15px;text-align:center;">❌ Error al conectar con la API</td></tr>`;
  }
}

// =============================================
//  PRODUCTOS — AGREGAR
// =============================================

async function guardarProducto(event) {
  event.preventDefault();
  if (!esAdmin()) { alert("No tienes permisos"); return; }

  const btn = event.target.querySelector("button[type=submit]");
  btn.disabled = true; btn.textContent = "Guardando...";

  const datos = {
    nombre:    document.getElementById("producto").value.trim(),
    precio:    parseFloat(document.getElementById("precio").value),
    stock:     parseInt(document.getElementById("stock").value),
    categoria: document.getElementById("categoria").value
  };

  try {
    const res = await fetch(`${API}/productos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });
    if (res.ok) { alert("Producto guardado"); window.location.href = "inventario.html"; }
    else { alert("Error al guardar"); btn.disabled = false; btn.textContent = "Guardar"; }
  } catch (e) {
    alert("No se pudo conectar con la API");
    btn.disabled = false; btn.textContent = "Guardar";
  }
}

// =============================================
//  PRODUCTOS — EDITAR (carga datos y muestra form)
// =============================================

async function cargarProductoEditar() {
  const id = new URLSearchParams(window.location.search).get("id");
  const msgCargando = document.getElementById("msg-cargando");
  const form = document.getElementById("form-editar");

  if (!id) {
    alert("No se especificó el producto a editar");
    window.location.href = "inventario.html";
    return;
  }

  try {
    const res = await fetch(`${API}/productos/${id}`);
    if (!res.ok) throw new Error("No encontrado");
    const p = await res.json();

    // Llenar el formulario con los datos reales
    document.getElementById("producto").value  = p.nombre  || "";
    document.getElementById("precio").value    = p.precio  || 0;
    document.getElementById("stock").value     = p.stock   || 0;

    // Seleccionar la categoría correcta en el select
    const selectCat = document.getElementById("categoria");
    const catValor  = (p.categoria || "").toLowerCase();
    for (let opt of selectCat.options) {
      if (opt.value.toLowerCase() === catValor) { opt.selected = true; break; }
    }

    // Guardar id en el form para usarlo al actualizar
    form.dataset.id = id;

    // Ocultar mensaje y mostrar formulario
    if (msgCargando) msgCargando.style.display = "none";
    form.style.display = "block";

  } catch (e) {
    if (msgCargando) msgCargando.textContent = "Error al cargar el producto. Verifica que la API esté corriendo.";
    console.error(e);
  }
}

async function actualizarProducto(event) {
  event.preventDefault();
  if (!esAdmin()) { alert("No tienes permisos"); return; }

  const id = document.getElementById("form-editar").dataset.id;
  if (!id) { alert("Error: falta el ID del producto"); return; }

  const btn = event.target.querySelector("button[type=submit]");
  btn.disabled = true; btn.textContent = "Guardando...";

  const datos = {
    nombre:    document.getElementById("producto").value.trim(),
    precio:    parseFloat(document.getElementById("precio").value),
    stock:     parseInt(document.getElementById("stock").value),
    categoria: document.getElementById("categoria").value
  };

  try {
    const res = await fetch(`${API}/productos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });
    if (res.ok) { alert("Producto actualizado"); window.location.href = "inventario.html"; }
    else { alert("Error al actualizar"); btn.disabled = false; btn.textContent = "Actualizar"; }
  } catch (e) {
    alert("No se pudo conectar con la API");
    btn.disabled = false; btn.textContent = "Actualizar";
  }
}

async function eliminarProducto(id) {
  if (!esAdmin()) { alert("No tienes permisos"); return; }
  if (!confirm("¿Seguro que deseas eliminar este producto?")) return;
  try {
    const res = await fetch(`${API}/productos/${id}`, { method: "DELETE" });
    if (res.ok) { alert("Producto eliminado"); cargarProductos(); }
    else alert("Error al eliminar");
  } catch (e) { console.error(e); }
}

// =============================================
//  USUARIOS — LISTAR
// =============================================

async function cargarUsuarios() {
  const tbody = document.getElementById("tbody-usuarios");
  if (!tbody) return;
  tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#999;padding:20px;">Cargando...</td></tr>`;

  try {
    const res = await fetch(`${API}/usuarios`);
    if (!res.ok) throw new Error();
    const usuarios = await res.json();

    if (usuarios.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#999;padding:20px;">No hay usuarios registrados</td></tr>`;
      return;
    }

    tbody.innerHTML = "";
    usuarios.forEach(u => {
      const acciones = esAdmin()
        ? `<a href="editar_usuario.html?id=${u.id}" class="edit">Editar</a>
           <a href="#" class="delete" onclick="eliminarUsuario(${u.id}); return false;">Eliminar</a>`
        : `<span style="color:#aaa;font-size:13px;">Solo lectura</span>`;

      tbody.innerHTML += `
        <tr>
          <td>${u.id}</td>
          <td>${u.nombre}</td>
          <td>${u.correo}</td>
          <td>${u.rol || "USUARIO"}</td>
          <td>${acciones}</td>
        </tr>`;
    });
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="5" style="color:red;padding:15px;text-align:center;">Error al conectar con la API</td></tr>`;
  }
}

// =============================================
//  USUARIOS — AGREGAR
// =============================================

async function guardarUsuario(event) {
  event.preventDefault();
  if (!esAdmin()) { alert("No tienes permisos"); return; }

  const password  = document.getElementById("password").value;
  const confirmar = document.getElementById("confirmar").value;
  if (password !== confirmar) { alert("Las contraseñas no coinciden"); return; }

  const btn = event.target.querySelector("button[type=submit]");
  btn.disabled = true; btn.textContent = "Guardando...";

  const datos = {
    nombre:   document.getElementById("nombre").value.trim(),
    correo:   document.getElementById("correo").value.trim(),
    password: password,
    rol:      document.getElementById("rol").value === "admin" ? "ADMIN" : "USUARIO",
    edad:     0
  };

  try {
    const res = await fetch(`${API}/usuarios`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });
    if (res.ok) { alert("Usuario creado"); window.location.href = "usuarios.html"; }
    else { alert("Error al crear usuario"); btn.disabled = false; btn.textContent = "Guardar"; }
  } catch (e) {
    alert("No se pudo conectar con la API");
    btn.disabled = false; btn.textContent = "Guardar";
  }
}

// =============================================
//  USUARIOS — EDITAR (carga datos y muestra form)
// =============================================

async function cargarUsuarioEditar() {
  const id = new URLSearchParams(window.location.search).get("id");
  const msgCargando = document.getElementById("msg-cargando");
  const form = document.getElementById("form-editar-usuario");

  if (!id) {
    alert("No se especificó el usuario a editar");
    window.location.href = "usuarios.html";
    return;
  }

  try {
    const res = await fetch(`${API}/usuarios/${id}`);
    if (!res.ok) throw new Error("No encontrado");
    const u = await res.json();

    // Llenar el formulario con los datos reales
    document.getElementById("nombre").value  = u.nombre  || "";
    document.getElementById("correo").value  = u.correo  || "";
    document.getElementById("usuario").value = u.correo  || "";

    // Seleccionar el rol correcto en el select
    const selectRol = document.getElementById("rol");
    selectRol.value = (u.rol === "ADMIN") ? "admin" : "user";

    // Guardar id en el form para usarlo al actualizar
    form.dataset.id = id;

    // Ocultar mensaje y mostrar formulario
    if (msgCargando) msgCargando.style.display = "none";
    form.style.display = "block";

  } catch (e) {
    if (msgCargando) msgCargando.textContent = "Error al cargar el usuario. Verifica que la API esté corriendo.";
    console.error(e);
  }
}

async function actualizarUsuario(event) {
  event.preventDefault();
  if (!esAdmin()) { alert("No tienes permisos"); return; }

  const id = document.getElementById("form-editar-usuario").dataset.id;
  if (!id) { alert("Error: falta el ID del usuario"); return; }

  const password  = document.getElementById("password").value;
  const confirmar = document.getElementById("confirmar").value;
  if (password && password !== confirmar) { alert("Las contraseñas no coinciden"); return; }

  const btn = event.target.querySelector("button[type=submit]");
  btn.disabled = true; btn.textContent = "Guardando...";

  const datos = {
    nombre:   document.getElementById("nombre").value.trim(),
    correo:   document.getElementById("correo").value.trim(),
    password: password || "",
    rol:      document.getElementById("rol").value === "admin" ? "ADMIN" : "USUARIO",
    edad:     0
  };

  try {
    const res = await fetch(`${API}/usuarios/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });
    if (res.ok) { alert("Usuario actualizado"); window.location.href = "usuarios.html"; }
    else { alert("Error al actualizar"); btn.disabled = false; btn.textContent = "Actualizar"; }
  } catch (e) {
    alert("No se pudo conectar con la API");
    btn.disabled = false; btn.textContent = "Actualizar";
  }
}

async function eliminarUsuario(id) {
  if (!esAdmin()) { alert("No tienes permisos"); return; }
  if (!confirm("¿Seguro que deseas eliminar este usuario?")) return;
  try {
    const res = await fetch(`${API}/usuarios/${id}`, { method: "DELETE" });
    if (res.ok) { alert("Usuario eliminado"); cargarUsuarios(); }
    else alert("Error al eliminar");
  } catch (e) { console.error(e); }
}

// =============================================
//  DASHBOARD — interfaz.html
// =============================================

async function cargarEstadisticas() {
  try {
    const [resP, resU] = await Promise.all([
      fetch(`${API}/productos`),
      fetch(`${API}/usuarios`)
    ]);

    // Si cualquiera falla, mostrar error
    if (!resP.ok || !resU.ok) throw new Error("Error en la API");

    const productos = await resP.json();
    const usuarios  = await resU.json();

    const el = id => document.getElementById(id);

    // ── Cards ──────────────────────────────────
    if (el("total-productos")) el("total-productos").textContent = productos.length;
    if (el("total-usuarios"))  el("total-usuarios").textContent  = usuarios.length;

    // Total de unidades sumando el stock de todos los productos

    const bajos = productos.filter(p => Number(p.stock) <= 5);
    const totalStock = productos.reduce((suma, p) => suma + Number(p.stock), 0);
    if (el("productos-bajos")) el("productos-bajos").textContent = totalStock;

    // Categorías únicas
    const categorias = [...new Set(productos.map(p => p.categoria).filter(Boolean))];
    if (el("total-categorias")) el("total-categorias").textContent = categorias.length || "—";

    // ── Tabla stock bajo ───────────────────────
    const tbody = el("tbody-bajos");
    if (tbody) {
      if (bajos.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="3" style="text-align:center;color:#3fd26f;padding:20px;font-weight:bold;">
              Todos los productos tienen stock suficiente
            </td>
          </tr>`;
      } else {
        tbody.innerHTML = "";
        bajos.forEach(p => {
          tbody.innerHTML += `
            <tr>
              <td>${p.nombre}</td>
              <td>${p.categoria || "—"}</td>
              <td class="low">${p.stock}</td>
            </tr>`;
        });
      }
    }

    // Hora de actualización
    const hora = el("ultima-actualizacion");
    if (hora) hora.textContent = `Última actualización: ${new Date().toLocaleTimeString("es-CO")}`;

  } catch (e) {
    console.error("Error estadísticas:", e);
    const el = id => document.getElementById(id);
    ["total-productos","total-usuarios","productos-bajos","total-categorias"]
      .forEach(id => { if (el(id)) el(id).textContent = "—"; });
    const tbody = el("tbody-bajos");
    if (tbody) tbody.innerHTML = `<tr><td colspan="3" style="color:red;text-align:center;padding:15px;">Error al conectar con la API</td></tr>`;
  }
}

function iniciarActualizacionAutomatica() {
  cargarEstadisticas();           // carga inmediata al entrar
  setInterval(cargarEstadisticas, 10000); // cada 10 segundos
}

// =============================================
//  INICIO AUTOMÁTICO según la página
// =============================================

document.addEventListener("DOMContentLoaded", () => {
  const pagina = window.location.pathname.split("/").pop();

  // Login no necesita protección
  if (pagina === "login.html") {
    document.getElementById("form-login")?.addEventListener("submit", iniciarSesion);
    return;
  }

  // Todas las demás páginas requieren sesión activa
  if (!protegerPagina()) return;

  mostrarUsuarioHeader();
  aplicarPermisos();

  // Botón cerrar sesión
  document.getElementById("btn-logout")?.addEventListener("click", cerrarSesion);

  switch (pagina) {
    case "interfaz.html":
      iniciarActualizacionAutomatica();
      break;

    case "inventario.html":
      cargarProductos();
      break;

    case "agregar.html":
      document.getElementById("form-agregar")?.addEventListener("submit", guardarProducto);
      break;

    case "editar.html":
      // Primero carga datos, luego registra el submit
      cargarProductoEditar().then(() => {
        document.getElementById("form-editar")?.addEventListener("submit", actualizarProducto);
      });
      break;

    case "usuarios.html":
      cargarUsuarios();
      break;

    case "agregar_usuario.html":
      document.getElementById("form-agregar-usuario")?.addEventListener("submit", guardarUsuario);
      break;

    case "editar_usuario.html":
      // Primero carga datos, luego registra el submit
      cargarUsuarioEditar().then(() => {
        document.getElementById("form-editar-usuario")?.addEventListener("submit", actualizarUsuario);
      });
      break;
  }
});