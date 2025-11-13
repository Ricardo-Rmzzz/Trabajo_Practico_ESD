document.addEventListener("DOMContentLoaded", () => {
  // Elementos del DOM
  const elements = {
    formCommit: document.getElementById("form-commit"),
    historial: document.getElementById("historial"),
    ramaActual: document.getElementById("rama-actual"),
    toast: new bootstrap.Toast(document.getElementById("toast"))
  };

  // Mostrar notificaciones
  function mostrarToast(mensaje, tipo = 'info') {
    const iconos = {
      success: 'fas fa-check-circle text-success',
      error: 'fas fa-exclamation-circle text-danger',
      warning: 'fas fa-exclamation-triangle text-warning',
      info: 'fas fa-info-circle text-primary'
    };
    
    const toastEl = document.getElementById("toast");
    toastEl.querySelector('.toast-header i').className = iconos[tipo] + ' me-2';
    document.getElementById("toast-message").textContent = mensaje;
    elements.toast.show();
  }

  // Función genérica para peticiones POST
  async function postData(url, data) {
    const res = await fetch(url, {
      method: "POST",
      body: new URLSearchParams(data)
    });
    return res.json();
  }

  // Actualizar select con opciones
  function actualizarSelect(selectId, opciones, placeholder = '') {
    const select = document.getElementById(selectId);
    if (!select) return;
    
    const valorActual = select.value;
    select.innerHTML = placeholder ? `<option value="">${placeholder}</option>` : '';
    
    opciones.forEach(opcion => {
      const option = document.createElement('option');
      option.value = opcion;
      option.textContent = opcion;
      if (opcion === valorActual) option.selected = true;
      select.appendChild(option);
    });
  }

  // Actualizar listas de repositorios
  async function actualizarListaRepositorios() {
    try {
      const res = await fetch('/obtener_repositorios');
      const repositorios = await res.json();
      actualizarSelect('select-repositorio', repositorios, 'Selecciona repositorio');
    } catch (error) {
      console.error('Error al actualizar repositorios:', error);
    }
  }

  // Actualizar listas de ramas
  async function actualizarListasRamas() {
    try {
      const res = await fetch('/obtener_ramas');
      const ramas = await res.json();
      
      actualizarSelect('select-rama', ramas);
      actualizarSelect('origen', ramas, 'Selecciona rama origen');
      actualizarSelect('destino', ramas, 'Selecciona rama destino');
    } catch (error) {
      console.error('Error al actualizar ramas:', error);
    }
  }

  // Cargar archivos del repositorio
  async function cargarArchivos() {
    const listaArchivos = document.getElementById('lista-archivos');
    if (!listaArchivos) return;

    try {
      const res = await fetch('/archivos_repositorio');
      const archivos = await res.json();

      if (archivos.length === 0) {
        listaArchivos.innerHTML = `
          <div class="empty-state p-4 text-center">
            <i class="fas fa-folder-open fa-3x text-muted mb-3"></i>
            <p class="text-muted mb-0">No hay archivos en el repositorio</p>
          </div>
        `;
        return;
      }

      listaArchivos.innerHTML = `
        <div class="list-group list-group-flush">
          ${archivos.map(archivo => `
            <div class="list-group-item d-flex justify-content-between align-items-center">
              <div>
                <i class="fas fa-file${archivo.existe ? '' : '-slash'} me-2 ${archivo.existe ? 'text-primary' : 'text-muted'}"></i>
                <span class="${archivo.existe ? '' : 'text-muted'}">${archivo.nombre}</span>
              </div>
              ${archivo.commits > 1 ? `<span class="badge bg-info">${archivo.commits} commits</span>` : ''}
            </div>
          `).join('')}
        </div>
      `;
    } catch (error) {
      console.error('Error al cargar archivos:', error);
      listaArchivos.innerHTML = `
        <div class="empty-state p-4 text-center">
          <i class="fas fa-exclamation-triangle fa-2x text-warning mb-2"></i>
          <p class="text-muted mb-0">Error al cargar archivos</p>
        </div>
      `;
    }
  }

  // Cargar historial de commits
  async function cargarHistorial(rama) {
    if (!rama || !elements.historial) return;

    try {
      const res = await fetch(`/historial?rama=${encodeURIComponent(rama)}`);
      const commits = await res.json();
      elements.historial.innerHTML = "";

      // Header de la rama
      elements.historial.innerHTML = `
        <div class="rama-header p-3 bg-light border-bottom">
          <div class="d-flex align-items-center">
            <i class="fas fa-code-branch text-primary me-2"></i>
            <strong>Rama: ${rama}</strong>
            <span class="badge bg-secondary ms-2">${commits.length} commit${commits.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      `;

      if (commits.length === 0) {
        elements.historial.innerHTML += `
          <div class="empty-state p-4 text-center">
            <i class="fas fa-code-branch fa-3x text-muted mb-3"></i>
            <h5>No hay commits en la rama "${rama}"</h5>
            <p class="text-muted">Crea tu primer commit para comenzar el historial de esta rama</p>
          </div>
        `;
        return;
      }

      // Renderizar commits
      commits.forEach((commit, index) => {
        const archivosHtml = commit.archivos?.length > 0 ? `
          <div class="commit-files mt-2">
            <small class="text-muted"><i class="fas fa-file me-1"></i>Archivos (${commit.archivos.length}):</small>
            <div class="ms-3">
              ${commit.archivos.map(archivo => `<small class="d-block text-info"><i class="fas fa-file-alt me-1"></i>${archivo}</small>`).join('')}
            </div>
          </div>
        ` : '';

        const timelineItem = document.createElement("div");
        timelineItem.className = "timeline-item p-3 border-bottom";
        timelineItem.style.animationDelay = `${index * 0.1}s`;
        timelineItem.innerHTML = `
          <div class="timeline-content">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <div class="d-flex align-items-center gap-2">
                <span class="commit-hash badge bg-primary text-white">${commit.hash}</span>
                <button class="btn btn-sm btn-outline-secondary copy-hash-btn" title="Copiar hash">
                  <i class="fas fa-copy"></i>
                </button>
              </div>
              <small class="text-muted"><i class="fas fa-clock me-1"></i>${commit.fecha}</small>
            </div>
            <div class="commit-message fw-bold mb-2">${commit.mensaje}</div>
            <div class="commit-meta text-muted"><i class="fas fa-user me-1"></i><strong>${commit.autor}</strong></div>
            ${archivosHtml}
          </div>
        `;

        // Evento copiar hash
        timelineItem.querySelector('.copy-hash-btn').addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(commit.hash);
            const btn = timelineItem.querySelector('.copy-hash-btn');
            const icon = btn.querySelector('i');
            
            icon.className = 'fas fa-check';
            btn.classList.replace('btn-outline-secondary', 'btn-success');
            mostrarToast(`Hash ${commit.hash} copiado`, 'success');
            
            setTimeout(() => {
              icon.className = 'fas fa-copy';
              btn.classList.replace('btn-success', 'btn-outline-secondary');
            }, 2000);
          } catch (err) {
            mostrarToast('Error al copiar', 'error');
          }
        });

        elements.historial.appendChild(timelineItem);
      });
    } catch (error) {
      console.error('Error al cargar historial:', error);
      elements.historial.innerHTML = `
        <div class="empty-state p-4 text-center">
          <i class="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
          <h5>Error al cargar el historial</h5>
          <p class="text-muted">Intenta recargar la página</p>
        </div>
      `;
    }
  }

  // Manejar botón con loading
  async function handleButtonAction(btn, action) {
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Procesando...';
    btn.disabled = true;
    
    try {
      await action();
    } finally {
      btn.innerHTML = originalText;
      btn.disabled = false;
    }
  }

  // Crear commit
  elements.formCommit.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = elements.formCommit.querySelector('button[type="submit"]');
    
    await handleButtonAction(btn, async () => {
      const formData = new FormData(elements.formCommit);
      const data = await fetch("/commit", { method: "POST", body: formData }).then(r => r.json());
      
      if (data.mensaje?.includes('No hay repositorio')) {
        mostrarToast(data.mensaje, 'warning');
      } else {
        mostrarToast(`Commit creado: ${data.hash}`, 'success');
        cargarHistorial(elements.ramaActual?.textContent.trim() || 'main');
        cargarArchivos();
        elements.formCommit.reset();
      }
    });
  });

  // Crear rama
  document.getElementById("crear-rama").addEventListener("click", async function() {
    const nombre = document.getElementById("nueva-rama").value.trim();
    if (!nombre) return mostrarToast('Ingresa un nombre para la rama', 'warning');
    
    await handleButtonAction(this, async () => {
      const data = await postData("/crear_rama", { nombre });
      
      if (data.mensaje.includes('creada')) {
        mostrarToast(data.mensaje, 'success');
        await actualizarListasRamas();
        document.getElementById('nueva-rama').value = '';
        
        const cambiarData = await postData("/cambiar_rama", { nombre });
        if (cambiarData.mensaje.includes('Cambiado')) {
          elements.ramaActual.textContent = nombre;
          cargarHistorial(nombre);
        }
      } else {
        mostrarToast(data.mensaje, 'warning');
      }
    });
  });

  // Cambiar rama
  document.getElementById("cambiar-rama").addEventListener("click", async function() {
    const nombre = document.getElementById("select-rama").value;
    
    await handleButtonAction(this, async () => {
      const data = await postData("/cambiar_rama", { nombre });
      
      if (data.mensaje.includes('Cambiado')) {
        mostrarToast(data.mensaje, 'success');
        elements.ramaActual.textContent = nombre;
        cargarHistorial(nombre);
      } else {
        mostrarToast(data.mensaje, 'error');
      }
    });
  });

  // Hacer merge
  document.getElementById("merge-btn").addEventListener("click", async function() {
    const origen = document.getElementById("origen").value;
    const destino = document.getElementById("destino").value;
    
    if (!origen || !destino) return mostrarToast('Selecciona ambas ramas', 'warning');
    if (origen === destino) return mostrarToast('No puedes fusionar una rama consigo misma', 'warning');
    
    await handleButtonAction(this, async () => {
      const data = await postData("/merge", { origen, destino });
      
      if (data.mensaje.includes('completado')) {
        mostrarToast(data.mensaje, 'success');
        cargarHistorial(destino);
        document.getElementById("origen").value = '';
        document.getElementById("destino").value = '';
      } else {
        mostrarToast(data.mensaje, 'warning');
      }
    });
  });

  // Crear repositorio
  const crearRepo = document.getElementById("crear-repositorio");
  if (crearRepo) {
    crearRepo.addEventListener("click", async function() {
      const nombre = document.getElementById("nuevo-repositorio").value.trim();
      if (!nombre) return mostrarToast('Ingresa un nombre para el repositorio', 'warning');
      
      await handleButtonAction(this, async () => {
        const data = await postData("/crear_repositorio", { nombre });
        
        if (data.mensaje.includes('creado')) {
          mostrarToast(data.mensaje, 'success');
          window.location.reload();
        } else {
          mostrarToast(data.mensaje, 'warning');
        }
      });
    });
  }

  // Cambiar repositorio
  const cambiarRepo = document.getElementById("cambiar-repositorio");
  if (cambiarRepo) {
    cambiarRepo.addEventListener("click", async function() {
      const nombre = document.getElementById("select-repositorio").value;
      
      await handleButtonAction(this, async () => {
        const data = await postData("/cambiar_repositorio", { nombre });
        
        if (data.mensaje.includes('Cambiado')) {
          mostrarToast(data.mensaje, 'success');
          window.location.reload();
        } else {
          mostrarToast(data.mensaje, 'error');
        }
      });
    });
  }

  // Comparar commits
  const compararBtn = document.getElementById("comparar-btn");
  if (compararBtn) {
    compararBtn.addEventListener("click", async function() {
      const hash1 = document.getElementById("hash1").value.trim();
      const hash2 = document.getElementById("hash2").value.trim();
      const resultadoDiv = document.getElementById("resultado-comparacion");
      
      if (!hash1 || !hash2) return mostrarToast('Ingresa ambos hashes', 'warning');
      
      await handleButtonAction(this, async () => {
        const data = await postData("/comparar_commits", { hash1, hash2 });
        
        if (data.error) {
          mostrarToast(data.error, 'error');
          resultadoDiv.style.display = 'none';
        } else {
          resultadoDiv.style.display = 'block';
          
          if (data.mensaje) {
            // Caso especial: mismo hash
            resultadoDiv.innerHTML = `
              <div class="alert alert-info">
                <h6><i class="fas fa-info-circle me-2"></i>No hay diferencias</h6>
                <p class="mb-0">${data.mensaje}</p>
              </div>
            `;
            mostrarToast('No hay diferencias', 'info');
          } else if (data.hay_diferencias) {
            resultadoDiv.innerHTML = `
              <div class="alert alert-danger">
                <h6><i class="fas fa-exclamation-triangle me-2"></i>Hay diferencias</h6>
                <p class="mb-2"><strong>Diferencias en:</strong></p>
                <ul class="mb-0">${data.diferencias.map(d => `<li>${d}</li>`).join('')}</ul>
              </div>
              <div class="row">
                <div class="col-md-6">
                  <div class="card">
                    <div class="card-header bg-primary text-white"><small>Commit 1: ${data.commit1.hash}</small></div>
                    <div class="card-body">
                      <p><strong>Mensaje:</strong> ${data.commit1.mensaje}</p>
                      <p><strong>Autor:</strong> ${data.commit1.autor}</p>
                      <p><strong>Fecha:</strong> ${data.commit1.fecha}</p>
                      <p><strong>Archivos:</strong> ${data.commit1.archivos.length > 0 ? data.commit1.archivos.join(', ') : 'Ninguno'}</p>
                    </div>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="card">
                    <div class="card-header bg-secondary text-white"><small>Commit 2: ${data.commit2.hash}</small></div>
                    <div class="card-body">
                      <p><strong>Mensaje:</strong> ${data.commit2.mensaje}</p>
                      <p><strong>Autor:</strong> ${data.commit2.autor}</p>
                      <p><strong>Fecha:</strong> ${data.commit2.fecha}</p>
                      <p><strong>Archivos:</strong> ${data.commit2.archivos.length > 0 ? data.commit2.archivos.join(', ') : 'Ninguno'}</p>
                    </div>
                  </div>
                </div>
              </div>
            `;
            mostrarToast('Se encontraron diferencias', 'warning');
          } else {
            resultadoDiv.innerHTML = `
              <div class="alert alert-success">
                <h6><i class="fas fa-check-circle me-2"></i>No hay diferencias</h6>
                <p class="mb-0">Los commits <code>${hash1}</code> y <code>${hash2}</code> son idénticos.</p>
              </div>
            `;
            mostrarToast('No hay diferencias', 'success');
          }
        }
      });
    });
  }

  // Undo - Deshacer último commit
  const undoBtn = document.getElementById("undo-btn");
  if (undoBtn) {
    undoBtn.addEventListener("click", async function() {
      await handleButtonAction(this, async () => {
        const data = await postData("/undo", {});
        
        if (data.error) {
          mostrarToast(data.error, 'warning');
        } else {
          mostrarToast(data.mensaje, 'success');
          cargarHistorial(elements.ramaActual?.textContent.trim() || 'main');
          cargarArchivos();
        }
      });
    });
    
    // Verificar si se puede deshacer
    async function actualizarEstadoUndo() {
      try {
        const res = await fetch('/puede_deshacer');
        const data = await res.json();
        undoBtn.disabled = !data.puede;
      } catch (error) {
        console.error('Error al verificar undo:', error);
      }
    }
    
    // Actualizar estado del botón cada vez que se carga el historial
    setInterval(actualizarEstadoUndo, 1000);
    actualizarEstadoUndo();
  }

  // Botón refrescar archivos
  const refreshArchivosBtn = document.getElementById("refresh-archivos");
  if (refreshArchivosBtn) {
    refreshArchivosBtn.addEventListener("click", cargarArchivos);
  }

  // Buscar commit por hash
  const buscarCommitBtn = document.getElementById("buscar-commit-btn");
  const limpiarBusquedaBtn = document.getElementById("limpiar-busqueda-btn");
  const buscarCommitInput = document.getElementById("buscar-commit");
  const resultadosBusqueda = document.getElementById("resultados-busqueda");
  const contenidoResultados = document.getElementById("contenido-resultados");

  if (buscarCommitBtn && buscarCommitInput) {
    async function buscarCommit() {
      const hash = buscarCommitInput.value.trim();
      
      if (!hash) {
        mostrarToast('Ingresa un hash para buscar', 'warning');
        return;
      }

      try {
        const res = await fetch(`/buscar_commit?hash=${encodeURIComponent(hash)}`);
        const data = await res.json();

        if (data.error) {
          mostrarToast(data.error, 'error');
          contenidoResultados.innerHTML = `
            <div class="alert alert-danger mb-0">
              <i class="fas fa-exclamation-circle me-2"></i>${data.error}
            </div>
          `;
          resultadosBusqueda.style.display = 'block';
          limpiarBusquedaBtn.style.display = 'inline-block';
          return;
        }

        // Mostrar resultados en el apartado
        contenidoResultados.innerHTML = `
          <div class="alert alert-success mb-3">
            <i class="fas fa-check-circle me-2"></i>
            <strong>${data.total} commit${data.total !== 1 ? 's' : ''} encontrado${data.total !== 1 ? 's' : ''}</strong>
          </div>
        `;

        data.commits.forEach((commit) => {
          const archivosHtml = commit.archivos?.length > 0 ? `
            <div class="mt-2">
              <small class="text-muted"><i class="fas fa-file me-1"></i>Archivos:</small>
              <div class="ms-3">
                ${commit.archivos.map(archivo => `<small class="d-block text-info"><i class="fas fa-file-alt me-1"></i>${archivo}</small>`).join('')}
              </div>
            </div>
          ` : '<div class="mt-2"><small class="text-muted">Sin archivos</small></div>';

          const commitCard = document.createElement("div");
          commitCard.className = "card mb-3";
          commitCard.innerHTML = `
            <div class="card-body">
              <span class="badge bg-success mb-2">${commit.hash}</span>
              <h6 class="card-title mb-2">${commit.mensaje}</h6>
              <div class="card-text">
                <small class="text-muted d-block">
                  <i class="fas fa-user me-1"></i><strong>Autor:</strong> ${commit.autor}
                </small>
                <small class="text-muted d-block">
                  <i class="fas fa-clock me-1"></i><strong>Fecha:</strong> ${commit.fecha}
                </small>
                ${archivosHtml}
              </div>
            </div>
          `;

          contenidoResultados.appendChild(commitCard);
        });

        resultadosBusqueda.style.display = 'block';
        limpiarBusquedaBtn.style.display = 'inline-block';
        mostrarToast(`${data.total} commit${data.total !== 1 ? 's' : ''} encontrado${data.total !== 1 ? 's' : ''}`, 'success');
      } catch (error) {
        console.error('Error al buscar commit:', error);
        mostrarToast('Error al buscar commit', 'error');
      }
    }

    buscarCommitBtn.addEventListener("click", buscarCommit);
    buscarCommitInput.addEventListener("keypress", (e) => {
      if (e.key === 'Enter') buscarCommit();
    });

    // Limpiar búsqueda
    if (limpiarBusquedaBtn && resultadosBusqueda) {
      limpiarBusquedaBtn.addEventListener("click", () => {
        buscarCommitInput.value = '';
        limpiarBusquedaBtn.style.display = 'none';
        resultadosBusqueda.style.display = 'none';
        contenidoResultados.innerHTML = '';
        mostrarToast('Búsqueda limpiada', 'info');
      });
    }
  }

  // Eventos Enter
  document.getElementById("nueva-rama")?.addEventListener("keypress", (e) => {
    if (e.key === 'Enter') document.getElementById("crear-rama").click();
  });
  
  document.getElementById("nuevo-repositorio")?.addEventListener("keypress", (e) => {
    if (e.key === 'Enter') document.getElementById("crear-repositorio")?.click();
  });

  // Inicializar
  if (elements.ramaActual?.textContent.trim()) {
    cargarHistorial(elements.ramaActual.textContent.trim());
  } else if (elements.historial) {
    elements.historial.innerHTML = `
      <div class="empty-state p-4 text-center">
        <i class="fas fa-folder-open fa-3x text-muted mb-3"></i>
        <h5>No hay repositorio seleccionado</h5>
        <p class="text-muted">Crea un repositorio para comenzar</p>
      </div>
    `;
  }
  
  actualizarListasRamas();
  actualizarListaRepositorios();
  cargarArchivos();
  
  setTimeout(() => mostrarToast('¡Bienvenido a Mini Git!', 'success'), 1000);
});
