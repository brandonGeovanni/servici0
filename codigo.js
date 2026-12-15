
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
    getAuth,
    signInAnonymously
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// FIREBASE
const firebaseConfig = {
    apiKey: "AIzaSyCF9J-W4XbZUyPUMGw_nidDKSVGZOUmQP4",
    authDomain: "generadorqr-3f796.firebaseapp.com",
    projectId: "generadorqr-3f796",
    storageBucket: "generadorqr-3f796.firebasestorage.app",
    messagingSenderId: "37770222805",
    appId: "1:37770222805:web:0aa75da1eaff7875d2965c"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const DIRECCION_PAGINA =
    "https://brandongeovanni.github.io/nuevo/";

// ELEMENTOS
const btnGenerar = document.getElementById("btnGenerar");
const btnInformacion = document.getElementById("btnInformacion");

const seccionGenerar = document.getElementById("seccionGenerar");
const seccionInformacion = document.getElementById("seccionInformacion");

const login = document.getElementById("login");
const formularioInventario = document.getElementById("formularioInventario");

const usuario = document.getElementById("usuario");
const contrasena = document.getElementById("contrasena");
const btnLogin = document.getElementById("btnLogin");
const mensajeLogin = document.getElementById("mensajeLogin");

const descripcion = document.getElementById("descripcion");
const numeroInventario = document.getElementById("numeroInventario");
const marca = document.getElementById("marca");
const modelo = document.getElementById("modelo");
const ubicacion = document.getElementById("ubicacion");
const centroCostos = document.getElementById("centroCostos");
const comentarios = document.getElementById("comentarios");

const generar = document.getElementById("generar");
const descargar = document.getElementById("descargar");
const codigoQR = document.getElementById("codigoQR");
const estado = document.getElementById("estado");
const codigoAccesoQR = document.getElementById("codigoAccesoQR");

const btnCerrarSesion = document.getElementById("btnCerrarSesion");

const buscarInventario = document.getElementById("buscarInventario");
const btnBuscar = document.getElementById("btnBuscar");
const btnMostrarTodos = document.getElementById("btnMostrarTodos");
const estadoBusqueda = document.getElementById("estadoBusqueda");
const listaInformacion = document.getElementById("listaInformacion");
const btnActualizar = document.getElementById("btnActualizar");

const formularioEditar = document.getElementById("formularioEditar");
const editarId = document.getElementById("editarId");
const editarDescripcion = document.getElementById("editarDescripcion");
const editarNumero = document.getElementById("editarNumero");
const editarMarca = document.getElementById("editarMarca");
const editarModelo = document.getElementById("editarModelo");
const editarUbicacion = document.getElementById("editarUbicacion");
const editarCentroCostos = document.getElementById("editarCentroCostos");
const editarComentarios = document.getElementById("editarComentarios");
const btnGuardarEdicion = document.getElementById("btnGuardarEdicion");
const btnCancelarEdicion = document.getElementById("btnCancelarEdicion");

let qrGenerado = false;
let inventarioCompleto = [];

// CONECTAR FIREBASE
async function conectarFirebase() {
    if (!auth.currentUser) {
        await signInAnonymously(auth);
    }
}

// QR DE ACCESO
function generarQRAcceso() {
    codigoAccesoQR.innerHTML = "";

    new QRCode(codigoAccesoQR, {
        text: DIRECCION_PAGINA,
        width: 180,
        height: 180,
        correctLevel: QRCode.CorrectLevel.H
    });
}

// CAMBIAR SECCIONES
btnGenerar.addEventListener("click", () => {
    seccionGenerar.hidden = false;
    seccionInformacion.hidden = true;
});

btnInformacion.addEventListener("click", async () => {
    seccionGenerar.hidden = true;
    seccionInformacion.hidden = false;

    formularioEditar.hidden = true;

    await cargarInformacion();
});

// LOGIN SOLO PARA GENERAR CÓDIGO
btnLogin.addEventListener("click", async () => {
    const nombre = usuario.value.trim();
    const clave = contrasena.value;

    if (nombre === "mario" && clave === "mario1") {
        mensajeLogin.textContent = "Acceso correcto.";
        mensajeLogin.style.color = "#22c55e";

        try {
            await conectarFirebase();

            login.hidden = true;
            formularioInventario.hidden = false;

        } catch (error) {
            console.error("Error de Firebase:", error);

            mensajeLogin.textContent =
                "No se pudo conectar con Firebase.";

            mensajeLogin.style.color = "#ef4444";
        }

    } else {
        mensajeLogin.textContent =
            "Usuario o contraseña incorrectos.";

        mensajeLogin.style.color = "#ef4444";
    }
});

// PERMITIR ENTER EN EL LOGIN
contrasena.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
        btnLogin.click();
    }
});

// GENERAR QR
function generarCodigoQR(contenido) {
    codigoQR.innerHTML = "";

    new QRCode(codigoQR, {
        text: contenido,
        width: 220,
        height: 220,
        correctLevel: QRCode.CorrectLevel.H
    });

    qrGenerado = true;
    descargar.disabled = false;

    estado.textContent = "Código QR generado correctamente.";
}

// CONSTRUIR CONTENIDO DEL QR
function crearContenido(datos) {
    return (
        "DESCRIPCION: " + datos.descripcion + "\n" +
        "NUMERO NACIONAL DE INVENTARIO: " + datos.numeroInventario + "\n" +
        "MARCA: " + datos.marca + "\n" +
        "MODELO: " + datos.modelo + "\n" +
        "UBICACION: " + datos.ubicacion + "\n" +
        "CENTRO DE COSTOS: " + datos.centroCostos + "\n" +
        "COMENTARIOS O AVANCES: " + datos.comentarios
    );
}

// GUARDAR EN FIREBASE
async function guardarEnFirebase(datos) {
    await conectarFirebase();

    await addDoc(collection(db, "codigosQR"), {
        descripcion: datos.descripcion,
        numeroInventario: datos.numeroInventario,
        marca: datos.marca,
        modelo: datos.modelo,
        ubicacion: datos.ubicacion,
        centroCostos: datos.centroCostos,
        comentarios: datos.comentarios,
        contenido: datos.contenido,
        fechaCreacion: serverTimestamp()
    });
}

// GENERAR Y GUARDAR
generar.addEventListener("click", async () => {
    const datos = {
        descripcion: descripcion.value.trim(),
        numeroInventario: numeroInventario.value.trim(),
        marca: marca.value.trim(),
        modelo: modelo.value.trim(),
        ubicacion: ubicacion.value.trim(),
        centroCostos: centroCostos.value.trim(),
        comentarios: comentarios.value.trim()
    };

    if (Object.values(datos).some(valor => !valor)) {
        estado.textContent = "Completa todos los campos.";
        return;
    }

    generar.disabled = true;
    estado.textContent = "Guardando información...";

    datos.contenido = crearContenido(datos);

    try {
        await guardarEnFirebase(datos);

        generarCodigoQR(datos.contenido);

        descripcion.value = "";
        numeroInventario.value = "";
        marca.value = "";
        modelo.value = "";
        ubicacion.value = "";
        centroCostos.value = "";
        comentarios.value = "";

        estado.textContent =
            "¡Inventario guardado y código QR generado correctamente!";

    } catch (error) {
        console.error("Error al guardar:", error);

        estado.textContent =
            "No se pudo guardar el registro en Firebase. Revisa las reglas.";

    } finally {
        generar.disabled = false;
    }
});

// DESCARGAR QR
descargar.addEventListener("click", () => {
    if (!qrGenerado) return;

    const canvas = codigoQR.querySelector("canvas");
    const imagen = codigoQR.querySelector("img");

    const enlace = document.createElement("a");
    enlace.download = "inventario-hospitalario.png";

    if (canvas) {
        enlace.href = canvas.toDataURL("image/png");
    } else if (imagen) {
        enlace.href = imagen.src;
    } else {
        return;
    }

    enlace.click();
});

// CERRAR SESIÓN DE GENERACIÓN
btnCerrarSesion.addEventListener("click", () => {
    formularioInventario.hidden = true;
    login.hidden = false;

    usuario.value = "";
    contrasena.value = "";
    mensajeLogin.textContent = "";

    estado.textContent = "Sesión cerrada.";
    codigoQR.innerHTML = "";
    descargar.disabled = true;
    qrGenerado = false;
});

// CARGAR INFORMACIÓN DE FIREBASE
async function cargarInformacion() {
    listaInformacion.textContent = "Cargando inventario...";
    estadoBusqueda.textContent = "";

    try {
        await conectarFirebase();

        const consulta = await getDocs(
            collection(db, "codigosQR")
        );

        inventarioCompleto = [];

        consulta.forEach((documento) => {
            inventarioCompleto.push({
                id: documento.id,
                ...documento.data()
            });
        });

        mostrarInventario(inventarioCompleto);

    } catch (error) {
        console.error("Error al consultar Firebase:", error);

        listaInformacion.textContent =
            "No se pudo cargar la información. Revisa las reglas de Firestore.";
    }
}

// MOSTRAR TARJETAS
function mostrarInventario(registros) {
    listaInformacion.innerHTML = "";

    if (registros.length === 0) {
        listaInformacion.textContent =
            "No se encontraron registros de inventario.";
        return;
    }

    registros.forEach((datos) => {
        const tarjeta = document.createElement("div");
        tarjeta.className = "tarjeta-inventario";

        const titulo = document.createElement("h3");
        titulo.textContent = datos.descripcion || "Sin descripción";
        tarjeta.appendChild(titulo);

        const campos = [
            ["Número Nacional de Inventario", datos.numeroInventario],
            ["Marca", datos.marca],
            ["Modelo", datos.modelo],
            ["Ubicación", datos.ubicacion],
            ["Centro de costos", datos.centroCostos],
            ["Comentarios o avances", datos.comentarios || datos.avance]
        ];

        campos.forEach(([nombre, valor]) => {
            const parrafo = document.createElement("p");
            parrafo.textContent =
                nombre + ": " + (valor || "Sin información");

            tarjeta.appendChild(parrafo);
        });

        const fecha = document.createElement("small");

        fecha.textContent = datos.fechaCreacion?.toDate
            ? datos.fechaCreacion.toDate().toLocaleString("es-MX")
            : "Fecha no disponible";

        tarjeta.appendChild(fecha);

        const botonEditar = document.createElement("button");
        botonEditar.textContent = "Editar";
        botonEditar.className = "btn-editar";

        botonEditar.addEventListener("click", () => {
            abrirEdicion(datos);
        });

        tarjeta.appendChild(botonEditar);
        listaInformacion.appendChild(tarjeta);
    });
}

// BUSCAR POR NÚMERO DE INVENTARIO
function buscarPorNumero() {
    const numero = buscarInventario.value.trim().toLowerCase();

    if (!numero) {
        estadoBusqueda.textContent =
            "Escribe un número de inventario para buscar.";
        mostrarInventario(inventarioCompleto);
        return;
    }

    const resultados = inventarioCompleto.filter((datos) =>
        String(datos.numeroInventario || "")
            .toLowerCase()
            .includes(numero)
    );

    mostrarInventario(resultados);

    estadoBusqueda.textContent = resultados.length
        ? "Se encontraron " + resultados.length + " registro(s)."
        : "No se encontró ningún equipo con ese número.";
}

btnBuscar.addEventListener("click", buscarPorNumero);

buscarInventario.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
        buscarPorNumero();
    }
});

// MOSTRAR TODOS
btnMostrarTodos.addEventListener("click", () => {
    buscarInventario.value = "";
    estadoBusqueda.textContent = "";
    mostrarInventario(inventarioCompleto);
});

// ABRIR FORMULARIO DE EDICIÓN
function abrirEdicion(datos) {
    editarId.value = datos.id;

    editarDescripcion.value = datos.descripcion || "";
    editarNumero.value = datos.numeroInventario || "";
    editarMarca.value = datos.marca || "";
    editarModelo.value = datos.modelo || "";
    editarUbicacion.value = datos.ubicacion || "";
    editarCentroCostos.value = datos.centroCostos || "";
    editarComentarios.value = datos.comentarios || datos.avance || "";

    formularioEditar.hidden = false;

    formularioEditar.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// GUARDAR CAMBIOS
btnGuardarEdicion.addEventListener("click", async () => {
    const id = editarId.value;

    const datos = {
        descripcion: editarDescripcion.value.trim(),
        numeroInventario: editarNumero.value.trim(),
        marca: editarMarca.value.trim(),
        modelo: editarModelo.value.trim(),
        ubicacion: editarUbicacion.value.trim(),
        centroCostos: editarCentroCostos.value.trim(),
        comentarios: editarComentarios.value.trim()
    };

    if (Object.values(datos).some(valor => !valor)) {
        alert("Completa todos los campos antes de guardar.");
        return;
    }

    btnGuardarEdicion.disabled = true;

    try {
        datos.contenido = crearContenido(datos);

        await conectarFirebase();

        await updateDoc(doc(db, "codigosQR", id), datos);

        alert("¡Registro actualizado correctamente!");

        formularioEditar.hidden = true;

        await cargarInformacion();

        const numeroBuscado = buscarInventario.value.trim();

        if (numeroBuscado) {
            buscarPorNumero();
        }

    } catch (error) {
        console.error("Error al editar:", error);

        alert("No se pudieron guardar los cambios. Revisa Firebase.");

    } finally {
        btnGuardarEdicion.disabled = false;
    }
});

// CANCELAR EDICIÓN
btnCancelarEdicion.addEventListener("click", () => {
    formularioEditar.hidden = true;
});

// ACTUALIZAR INVENTARIO
btnActualizar.addEventListener("click", cargarInformacion);

// INICIAR
generarQRAcceso();
