# Mini Git - Sistema de Control de Versiones

Sistema de control de versiones simplificado con persistencia de datos.

## Características

### ✅ Sistema en Memoria
- **Repositorios temporales**: Los repositorios existen solo durante la sesión
- **Reinicio limpio**: Al reiniciar la aplicación, todo comienza de nuevo
- **Sin persistencia**: Los datos no se guardan en disco

### 📁 Gestión de Repositorios
- Crear múltiples repositorios
- Cambiar entre repositorios
- Cada repositorio mantiene su propio historial de commits

### 🌿 Gestión de Ramas
- Crear ramas independientes
- Cambiar entre ramas
- Fusionar ramas (merge)
- Cada rama mantiene su propio historial

### 📝 Commits
- Crear commits con mensaje y autor
- Adjuntar archivos a los commits
- Visualizar historial completo con scroll optimizado
- **Copiar hash del commit** con un solo clic
- Comparar commits

## Estructura de Archivos

```
.
├── app.py                  # Aplicación Flask principal
├── uploads/                # Archivos subidos en commits
├── templates/
│   └── index.html         # Interfaz web
└── static/
    ├── css/
    │   └── style.css
    └── js/
        └── main.js
```

## Uso

1. **Iniciar la aplicación**:
   ```bash
   python app.py
   ```

2. **Crear un repositorio**:
   - Ingresa un nombre en "Nuevo Repositorio"
   - Haz clic en el botón "+"

3. **Crear commits**:
   - Escribe un mensaje descriptivo
   - Ingresa tu nombre como autor
   - (Opcional) Adjunta archivos
   - Haz clic en "Crear Commit"

4. **Visualizar historial**:
   - El historial se muestra automáticamente en la interfaz
   - Haz clic en los hashes para usarlos en comparaciones
   - Usa el botón de copiar (📋) para copiar el hash al portapapeles
   - Scroll optimizado con una sola barra de desplazamiento

5. **Gestionar ramas**:
   - Crea nuevas ramas desde el panel derecho
   - Cambia entre ramas para trabajar en diferentes líneas de desarrollo
   - Fusiona ramas cuando sea necesario

## Funcionamiento

El sistema funciona completamente en memoria:
- **Sin persistencia**: Los datos no se guardan en archivos
- **Sesión temporal**: Al cerrar o reiniciar la aplicación, todo se pierde
- **Ideal para pruebas**: Perfecto para aprender y experimentar con control de versiones

## Tecnologías

- **Backend**: Flask (Python)
- **Frontend**: HTML, CSS, JavaScript
- **Estilos**: Bootstrap 5
- **Iconos**: Font Awesome
- **Persistencia**: JSON
