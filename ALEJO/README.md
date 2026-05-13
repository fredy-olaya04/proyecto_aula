# FityGO

FityGO es una aplicación web para la gestión de gimnasios, incluyendo inventario, usuarios y roles. Esta aplicación frontend se conecta a una API backend que debe estar corriendo en `http://localhost:8000`.

## Requisitos Previos

- Un navegador web moderno (Chrome, Firefox, etc.)
- Un servidor local para servir los archivos estáticos (debido a las llamadas a la API)
- El backend API corriendo en `http://localhost:8000` (no incluido en este repositorio)

## Instalación y Configuración

1. **Clona el repositorio:**
   ```
   git clone <url-del-repositorio>
   cd fitygo
   ```

2. **Configura el Backend:**
   - Asegúrate de que el backend esté corriendo en `http://localhost:8000`.
   - Si no tienes el backend, contacta al desarrollador para obtenerlo.

3. **Sirve los Archivos Frontend:**
   - Para evitar problemas de CORS y permitir las llamadas a la API, no abras los archivos directamente en el navegador (file://).
   - Usa un servidor local. Opciones:

     **Opción 1: Usando Python (si tienes Python instalado):**
     ```
     python -m http.server 3000
     ```
     Luego abre `http://localhost:3000/interfaz.html` en tu navegador.

     **Opción 2: Usando Node.js (instala http-server globalmente):**
     ```
     npm install -g http-server
     http-server -p 3000
     ```
     Luego abre `http://localhost:3000/interfaz.html`.

     **Opción 3: Usando VS Code Live Server extension:**
     - Instala la extensión "Live Server" en VS Code.
     - Abre `interfaz.html` y haz clic derecho > "Open with Live Server".

4. **Accede a la Aplicación:**
   - Ve a `http://localhost:3000/interfaz.html` (o el puerto que uses).
   - Inicia sesión con tus credenciales.

## Estructura del Proyecto

- `interfaz.html`: Página principal
- `login.html`: Página de login
- `inventario.html`: Gestión de inventario
- `usuarios.html`: Gestión de usuarios
- `roles.html`: Gestión de roles
- `app.js`: Lógica JavaScript
- `*.css`: Archivos de estilos

## Notas

- Asegúrate de que el backend esté configurado correctamente para aceptar solicitudes desde el origen del servidor local.
- Si encuentras errores de conexión, verifica que el backend esté corriendo y accesible.

## Contribución

Si deseas contribuir, por favor contacta al equipo de desarrollo.