// 1. Configuración de IndexedDB según la actividad
const request = indexedDB.open("ProyectoPWD", 1);

request.onupgradeneeded = (event) => {
    const db = event.target.result;
    // Creamos la tabla registros con id autoincremental
    if (!db.objectStoreNames.contains("registros")) {
        db.createObjectStore("registros", { keyPath: "id", autoIncrement: true });
    }
};

// Función para guardar el objeto completo
function guardarEnDB(objetoDatos) {
    const db = request.result;
    const transaction = db.transaction("registros", "readwrite");
    const store = transaction.objectStore("registros");
    
    // Guardamos el objeto que contiene equipo, correo, fecha y foto
    const solicitud = store.add(objetoDatos);

    solicitud.onsuccess = () => {
        console.log("¡Éxito! El error se guardó localmente en IndexedDB.");
    };

    solicitud.onerror = () => {
        console.error("Hubo un fallo al intentar persistir los datos.");
    };
}

// 2. Captura de elementos
const form = document.getElementById('dataForm');
const emailInput = document.getElementById('correo');
const fotoInput = document.getElementById('foto');
const imgPreview = document.getElementById('imgPreview');
const emailError = document.getElementById('emailError');

// 3. Validación de Email
emailInput.addEventListener('input', () => {
    if (!emailInput.value.includes('@')) {
        emailInput.classList.add('borde-rojo');
        emailError.textContent = "El correo debe tener un @";
    } else {
        emailInput.classList.remove('borde-rojo');
        emailInput.classList.add('borde-verde');
        emailError.textContent = "";
    }
});

// 4. Preview de Imagen 
fotoInput.addEventListener('change', function() {
    const archivo = this.files[0];
    if (archivo) {
        const reader = new FileReader();
        reader.onload = function() {
            imgPreview.src = reader.result;
            imgPreview.style.display = 'block';
        };
        reader.readAsDataURL(archivo);
    }
});

// 5. Manejo del Submit
form.addEventListener('submit', (evento) => {
    evento.preventDefault(); 
    
    if (!emailInput.value.includes('@')) {
        alert("Corregí el correo antes de enviar.");
        return; 
    }

    // Estructuramos los datos para cumplir con la "Arquitectura Moderna"
    const datosRecopilados = {
        id_equipo: document.getElementById('equipoId').value,
        correo_responsable: emailInput.value,
        fecha_registro: new Date().toLocaleString(), // Fecha y hora actual
        foto_base64: imgPreview.src // Guardamos la imagen como texto largo (Base64)
    };

    // PERSISTENCIA: Mandamos el objeto a la DB local
    guardarEnDB(datosRecopilados);

    // Feedback visual con Toastify
    Toastify({
        text: "Reporte guardado localmente (IndexedDB)",
        duration: 3000,
        gravity: "top",
        position: "right",
        style: { background: "linear-gradient(to right, #00b09b, #96c93d)" }
    }).showToast();

    // Limpieza
    form.reset();
    imgPreview.style.display = 'none';
    emailInput.classList.remove('borde-verde');
});