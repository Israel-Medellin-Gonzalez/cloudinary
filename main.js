// Configuración de Cloudinary
const cloudname = "dephzh2bf";
const preset = "israelCloudi";

// Elementos del DOM
const inputf = document.getElementById("fileinput");
const uploadBtn = document.getElementById("uploadBtn");
const loadingIndicator = document.getElementById("loadingIndicator");
const message = document.getElementById("message");
const imagen = document.getElementById("imagen");
const imageUrl = document.getElementById("imageUrl");
const preview = document.getElementById("preview");
const filename = document.getElementById("filename");

// Event listener para previsualizar la imagen seleccionada
inputf.addEventListener("change", (event) => {
    const file = event.target.files[0];
    
    if (file) {
        // Mostrar nombre del archivo
        filename.textContent = `Archivo seleccionado: ${file.name}`;
        
        // Validar que sea una imagen
        if (!file.type.startsWith("image/")) {
            mostrarMensaje("El archivo debe ser una imagen válida", "error");
            preview.src = "";
            return;
        }
        
        // Validar tamaño (máximo 10MB)
        const maxSize = 10 * 1024 * 1024;
        if (file.size > maxSize) {
            mostrarMensaje("La imagen no debe superar 10MB", "error");
            preview.src = "";
            return;
        }
        
        // Previsualizar la imagen
        const reader = new FileReader();
        reader.onload = (e) => {
            preview.src = e.target.result;
        };
        reader.readAsDataURL(file);
        
        clearMessage();
    } else {
        filename.textContent = "";
        preview.src = "";
    }
});

// Función principal para subir imagen
const subirimg = () => {
    const foto = inputf.files[0];
    
    // Validar que se haya seleccionado un archivo
    if (!foto) {
        mostrarMensaje("Por favor, selecciona una imagen primero", "error");
        return;
    }
    
    // Validar que sea una imagen
    if (!foto.type.startsWith("image/")) {
        mostrarMensaje("El archivo debe ser una imagen válida", "error");
        return;
    }
    
    // Validar preset
    if (!preset) {
        mostrarMensaje("Error: upload_preset no está configurado. Configura tu Cloudinary first.", "error");
        return;
    }
    
    // Desabilitar botón y mostrar indicador de carga
    deshabilitarCarga();
    
    // Crear FormData
    const formdata = new FormData();
    formdata.append('file', foto);
    formdata.append('upload_preset', preset);
    
    // Realizar petición fetch
    fetch(`https://api.cloudinary.com/v1_1/${cloudname}/image/upload`, {
        method: 'POST',
        body: formdata
    })
    .then(response => {
        // Validar respuesta HTTP
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status} - ${response.statusText}`);
        }
        return response.json();
    })
    .then(data => {
        // Éxito: mostrar imagen y mensaje
        mostrarMensaje("¡Imagen subida exitosamente!", "success");
        imagen.src = data.secure_url;
        imageUrl.textContent = `URL: ${data.secure_url}`;
        
        // Limpiar inputs
        inputf.value = "";
        filename.textContent = "";
        preview.src = "";
    })
    .catch(error => {
        // Manejo de errores
        console.error("Error durante la carga:", error);
        
        let mensajeError = "Error al subir la imagen";
        
        // Mensajes de error específicos
        if (error.message.includes("HTTP")) {
            mensajeError = "Error del servidor. Por favor, intenta más tarde.";
        } else if (error instanceof TypeError) {
            mensajeError = "Error de conexión. Verifica tu conexión a internet.";
        } else if (error.message.includes("401")) {
            mensajeError = "Error de autenticación. Verifica tu upload_preset.";
        }
        
        mostrarMensaje(mensajeError, "error");
    })
    .finally(() => {
        // Siempre: habilitar botón y ocultar indicador
        habilitarCarga();
    });
};

// Función para deshabilitar carga
const deshabilitarCarga = () => {
    uploadBtn.disabled = true;
    loadingIndicator.classList.add("active");
};

// Función para habilitar carga
const habilitarCarga = () => {
    uploadBtn.disabled = false;
    loadingIndicator.classList.remove("active");
};

// Función para mostrar mensaje
const mostrarMensaje = (texto, tipo) => {
    message.textContent = texto;
    message.classList.add("active", tipo);
    message.classList.remove(tipo === "success" ? "error" : "success");
};

// Función para limpiar mensaje
const clearMessage = () => {
    message.classList.remove("active", "success", "error");
    message.textContent = "";
};