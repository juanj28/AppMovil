//------------------------------------------------------------------------------------------------------------
//------------------------------------------[INICIO VARIABLES GLOBALES]------------------------------------------
//------------------------------------------------------------------------------------------------------------
const api = "https://babytracker.develotion.com";
const apiImg = "https://babytracker.develotion.com/imgs";
const ruteo = document.querySelector("#ruteo");
const menu = document.querySelector("#menu");
let latitudDispositivo = -34.9021940731675;
let longitudDispositivo = -56.18998083108995;

let hayUsuarioLogueado = false;
let plazas 
let map;
let categorias;


  // Obtener la fecha actual en el formato YYYY-MM-DD
  const today = new Date().toISOString().split('T')[0];
  // Establecer la fecha máxima en el ion-datetime
  document.getElementById('fechaHora').setAttribute('max', today);

//------------------------------------------------------------------------------------------------------------
//------------------------------------------[FIN VARIABLES GLOBALES]------------------------------------------
//------------------------------------------------------------------------------------------------------------

//------------------------------------------------------------------------------------------------------------
//------------------------------------------[INICIO FUNCIONES GLOBALES]------------------------------------------
//------------------------------------------------------------------------------------------------------------

// Funcion para cerrar el menu al hacer click en un boton
function cerrarMenu() {
    menu.close();
}

function ocultarElementos(id) {
    document.getElementById(id).style.display = "none";
}

function mostrarElementos(id, display) {
    document.getElementById(id).style.display = display;
}
// Funcion para ocultar secciones
function ocultarSeccion() {
    document.getElementById("home").style.display = "none";
    document.getElementById("login").style.display = "none";
    document.getElementById("registro").style.display = "none";
    document.getElementById("agregarEvento").style.display = "none";
    document.getElementById("mapa").style.display = "none";
}

function agregarEventosBotonesMenu() {
    // Configurar los eventos de los botones
    document.querySelector("#btnIniciarSesion").addEventListener("click", iniciarSesion);
    document.querySelector("#btnRegistrar").addEventListener("click", registrarUsuario);
    ruteo.addEventListener("ionRouteWillChange", mostrarPagina);
}

function ocultarVentanas() {
    let ventanas = document.querySelectorAll(".ion-page");
    for (let i = 1; i < ventanas.length; i++) {
        ventanas[i].style.display = "none";
    }
}
// Función para mostrar secciones
function mostrarPagina(evt) {
    ocultarSeccion();
    let rutaDestino = evt.detail.to;
    switch (rutaDestino) {
        case "/":
            mostrarElementos("home", "block");
            break;
        case "/Registro":
            cargarDepartamentos()
            cargarCiudades(this.value)
            mostrarElementos("registro", "block");
            break;
        case "/Login":
            mostrarElementos("login", "block");
            break;
        case "/AgregarEvento":
            mostrarElementos("agregarEvento", "block");
            obtenerCategoria()
            break;
        case "/Mapa":
            limpiarMapa();
            setTimeout(() => {
                dibujarMapa();
            }, 500);
            document.querySelector("#mapa").style.display = "block";
            break;
        case "/CerrarSesion":
            ocultarElementos("menuEvento");
            ocultarElementos("menuMapa");
            ocultarElementos("menuCerrarSesion");
            mostrarElementos("menuLogin", "inline");
            mostrarElementos("menuRegistro", "inline");
            localStorage.clear();
            ruteo.push("/");
            break;
    }
}

function mostrarMensaje(texto) {
    let toast = document.createElement("ion-toast");
    toast.duration = 2000;
    toast.message = texto;
    toast.position = "bottom";
    toast.present();
    document.body.appendChild(toast);
}

function limpiarCamposLogin() {
    document.querySelector("#txtUsuarioLogin").value = "";
    document.querySelector("#txtPasswordLogin").value = "";
}

function limpiarCamposRegistro() {
    document.getElementById("txtUsuarioRegistro").value = "";
    document.getElementById("txtPasswordRegistro").value = "";
    document.getElementById("slcDepartamentosRegistro").value = "";
    document.getElementById("slcCiudadRegistro").value = "";
}

function validarDatosLogin(nombre, password) {
    if (nombre.trim().length == 0) {
        throw new Error("El nombre es obligatorio");
    }
    if (password.trim().length == 0) {
        throw new Error("La password es obligatoria");
    }
}

function validarDatosRegistro(nombre, password, departamento, ciudad) {
    if (nombre.trim().length == 0) {
        throw new Error("El nombre es obligatorio");
    }
    if (password.trim().length == 0) {
        throw new Error("La password es obligatoria");
    }
    if (departamento == null || departamento == undefined) {
        throw new Error("El departamento es obligatorio");
    }
    if (ciudad == null || ciudad == undefined) {
        throw new Error("La ciudad es obligatorio");
    }
}
//------------------------------------------------------------------------------------------------------------
//------------------------------------------[FIN FUNCIONES GLOBALES]------------------------------------------
//------------------------------------------------------------------------------------------------------------

//------------------------------------------------------------------------------------------------------------
//------------------------------------------[FUNCIONES API]---------------------------------------------------
//------------------------------------------------------------------------------------------------------------

// Funcion para cargar Departamentos en la pagina de Registro
//[GET Departamentos]
function cargarDepartamentos() {
    fetch(api + '/departamentos.php')
        .then(function (response) {
            if (response.ok) {
                return response.json();
            }
            return Promise.reject("Error en la comunicacion");
        })
        .then(function (datos) {
            const departamentos = datos.departamentos;
            for (let i = 0; i < departamentos.length; i++) {
                const elDepartamento = departamentos[i];
                document.querySelector("#slcDepartamentosRegistro").innerHTML +=
                    `<ion-select-option value="${elDepartamento.id}">${elDepartamento.nombre}</ion-select-option>`;
                //<option value="${elDepartamento.id}">${elDepartamento.nombre}</option>
            }
        })
        .catch(function (error) {
            console.error("Error al cargar los departamentos");
        })
}

// Funcion para cargar Ciudades en la pagina de Registro
//[GET Ciudades]
function cargarCiudades(departamentoID) {
    fetch(api + `/ciudades.php?idDepartamento=${departamentoID}`)
        .then(function (response) {
            if (response.ok) {
                return response.json();
            }
            return Promise.reject("Error en la comunicacion");
        })
        .then(function (datos) {
            const ciudades = datos.ciudades;
            // Limpiar las opciones anteriores de ciudades
            document.querySelector("#slcCiudadRegistro").innerHTML = "";
            for (let j = 0; j < ciudades.length; j++) {
                const laCiudad = ciudades[j];
                document.querySelector("#slcCiudadRegistro").innerHTML +=
                    `<ion-select-option value="${laCiudad.id}">${laCiudad.nombre}</ion-select-option>`;
            }
        })
        .catch(function (error) {
            console.error("Error al cargar las ciudades");
        })
}

//[GET Categorias]
function obtenerCategoria() {

    let token = localStorage.getItem("token");
    let idUsuario = localStorage.getItem("idUsuarioLog");

    fetch(api + `/categorias.php`, {

        headers: {
            "Content-type": "application/json",
            "apikey": token,
            "iduser": idUsuario
        }

    })
        .then(function (response) {
            return response.json();
        }).then(function (datos) {
            categorias = datos.categorias
            // limpiar las opciones
            document.querySelector("#slcCategorias").innerHTML = ""
            for (let i = 0; i < categorias.length; i++) {
                const laCategoria = categorias[i];
                document.querySelector("#slcCategorias").innerHTML +=
                    `<ion-select-option value="${laCategoria.id}">${laCategoria.tipo}</ion-select-option>`;
            }
        })
}

//[POST Eventos]
function cargarEventos() {






    let idUsuario = localStorage.getItem("idUsuarioLog");
    let token = localStorage.getItem("token");
    fetch(api + `/eventos.php`, {
        method: "Post",
        headers: {
            "Content-type": "application/json",
            "apikey": token,
            "iduser": idUsuario
        },
        body: JSON.stringify(objetoEvento)
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (datos) {




        })
}

//[GET Eventos]
function obtenerEventos(idUsuarioEvento) {
    let token = localStorage.getItem("token");
    fetch(api + `/eventos.php?idUsuario=${idUsuarioEvento}`, {
        method: "Get",
        headers: {
            "Content-type": "application/json",
            "apikey": token,
            "iduser": idUsuarioEvento
        },
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (datos) {

        })

}

//[GET Plazas]
function obtenerPlazas() {

    let token = localStorage.getItem("token");
    let idUsuario = localStorage.getItem("idUsuarioLog");

    fetch(api + `/plazas.php`, {
        headers: {
            "Content-type": "application/json",
            "apikey": token,
            "iduser": idUsuario
        }
    })
    .then(function (response) {
        return response.json();
    })
    .then(function (datos){
      plazas = datos.plazas;
      
    })
}

//------------------------------------------------------------------------------------------------------------
//------------------------------------------[FIN FUNCIONES API]-----------------------------------------------
//------------------------------------------------------------------------------------------------------------

window.onload = function () {
    ocultarVentanas();
    agregarEventosBotonesMenu();
    if (localStorage.getItem("token") != null && localStorage.getItem("token") != "" || localStorage.getItem("idUsuarioLog") != null && localStorage.getItem("idUsuarioLog") != "") {
        ocultarElementos("menuLogin");
        ocultarElementos("menuRegistro");
        mostrarElementos("menuEvento", "inline")
        mostrarElementos("menuMapa", "inline")
        mostrarElementos("menuCerrarSesion", "inline");
        obtenerPlazas();
    } else {
        ocultarElementos("menuEvento");
        ocultarElementos("menuMapa");
        ocultarElementos("menuCerrarSesion");
    }

    // Cargar Departamentos y Ciudades en el Registro
    cargarDepartamentos()
    document.querySelector("#slcDepartamentosRegistro").addEventListener('ionChange', function (event) {
        let departamentoID = event.detail.value;
        cargarCiudades(departamentoID);
    });
}

// Función para iniciar sesión
function iniciarSesion() {
    try {
        let nombreUsuario = document.getElementById("txtUsuarioLogin").value;
        let password = document.getElementById("txtPasswordLogin").value;

        // Validar los campos
        validarDatosLogin(nombreUsuario, password);

        let usuarioAloguearse = {
            "usuario": nombreUsuario,
            "password": password
        }

        fetch(api + "/login.php", {
            method: "Post",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(usuarioAloguearse)
        })
            .then(function (response) {
                return response.json();
            })
            .then(function (data) {
                if (data.codigo == 200) {
                    mostrarMensaje("Inicio de Sesion exitoso");
                    hayUsuarioLogueado = true;
                    localStorage.setItem("token", data.apiKey);
                    localStorage.setItem("idUsuarioLog", data.id);
                    ocultarElementos("menuLogin");
                    ocultarElementos("menuRegistro");
                    mostrarElementos("menuEvento", "inline");
                    mostrarElementos("menuMapa", "inline");
                    mostrarElementos("menuCerrarSesion", "inline");
                    ruteo.push("/");
                    limpiarCamposLogin();
                    obtenerPlazas();
                } else {
                    mostrarMensaje(data.mensaje);
                }
            })
    } catch (mensaje) {
        mostrarMensaje(mensaje.message || "Error en la comunicación");
    }
}

// Función para registrar un nuevo usuario
function registrarUsuario() {
    try {
        let nombre = document.getElementById("txtUsuarioRegistro").value;
        let password = document.getElementById("txtPasswordRegistro").value;
        let departamento = document.getElementById("slcDepartamentosRegistro").value;
        let ciudad = document.getElementById("slcCiudadRegistro").value;

        // Validar los campos
        validarDatosRegistro(nombre, password, departamento, ciudad)
        let nuevoUsuarioRegistrado = {
            "usuario": nombre,
            "password": password,
            "idDepartamento": departamento,
            "idCiudad": ciudad
        }

        fetch(api + `/usuarios.php`, {
            method: "Post",
            headers: {
                "Content-type": "application/json",
            },
            body: JSON.stringify(nuevoUsuarioRegistrado)
        })
            .then(function (response) {
                if (response.ok) {
                    return response.json();
                }
                return Promise.reject("Error en la comunicacion");
            })
            .then(function (datos) {
                if (datos.codigo == 200) {
                    document.querySelector("#formRegistro").reset();
                    mostrarMensaje("Registro exitoso");
                    limpiarCamposRegistro();
                } else {
                    mostrarMensaje(datos.mensaje)
                }
            })
            .catch(function (error) {
                console.error("Error en la comunicacion");
            })
    } catch (Error) {
        mostrarMensaje(Error.message || "Error en la comunicacion");
    }




}

// Función para cerrar sesión
function cerrarSesion() {
    document.getElementById("btnCerrarSesion").style.display = "none";
    document.getElementById("btnInicio").style.display = "block";
    document.getElementById("btnIngreso").style.display = "block";
    document.getElementById("btnRegistro").style.display = "block";
    mostrarSeccion("login");
}

// Muestra el mapa
function dibujarMapa() {
    let accesible = "";
    let mascotas = "";
    if(map){
        map.remove();
    }
    map = L.map('map').setView([latitudDispositivo, longitudDispositivo], 13);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    L.marker([latitudDispositivo, longitudDispositivo]).addTo(map).bindPopup("Mi ubicación");
    for (let i = 0; i < plazas.length; i++) {
    let laPlaza = plazas[i];
    
    if(laPlaza.accesible == 0){
        accesible = "No Accesible"
    }else if(laPlaza.accesible == 1){
        accesible = "Si Accesible"
    }

    if(laPlaza.accesible == 0){
        mascotas = "No se aceptan mascotas"
    }else if(laPlaza.accesible == 1){
        mascotas = "Se aceptan mascotas"
    }

    L.marker([laPlaza.latitud, laPlaza.longitud])
    .addTo(map)
    .bindPopup(`<p>${accesible}</p> <p>${mascotas}</p>`)
   }
}

// Limpia el mapa
function limpiarMapa() {
    if (map) {
        map.remove();
        map = null;  // Opcional: limpiar la referencia para evitar posibles errores.
    }
}
