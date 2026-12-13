/* ============================================================
   Formulario de contacto de Gabs Web Developer
   Guarda nombre, contacto, tipo y mensaje en Supabase (tabla "mensajes").
   La clave "publishable" es pública por diseño: la seguridad la da
   la regla de la tabla (solo se permite INSERTAR, no leer).
   NUNCA pongas aquí la llave secreta.
   ============================================================ */

const SUPABASE_URL = "https://kbsnybzcwbnnapxkrlhe.supabase.co";
const SUPABASE_KEY = "sb_publishable_4iQdSAb_WyANI46_vUzRKQ_lIz5G_Dh";
const WHATSAPP_NUMERO = "529661241427";

async function guardarMensaje(datos) {
  const respuesta = await fetch(SUPABASE_URL + "/rest/v1/mensajes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_KEY,
      "Authorization": "Bearer " + SUPABASE_KEY,
      "Prefer": "return=minimal"
    },
    body: JSON.stringify(datos)
  });
  return respuesta.ok;
}

const formulario = document.getElementById("form-contacto");

if (formulario) {
  const estado = document.getElementById("estado");
  const boton = formulario.querySelector("button[type='submit']");

  function mostrar(mensaje, tipo) {
    estado.textContent = mensaje;
    estado.className = "estado" + (tipo ? " estado--" + tipo : "");
  }

  // Si algo falla, ofrecemos enviar el mismo mensaje por WhatsApp
  function ofrecerWhatsApp(datos) {
    const texto = "Hola Gabs, soy " + datos.nombre + ". Necesito: " + datos.tipo + ". " +
                  datos.mensaje + " (Contacto: " + datos.contacto + ")";
    const enlace = document.createElement("a");
    enlace.href = "https://wa.me/" + WHATSAPP_NUMERO + "?text=" + encodeURIComponent(texto);
    enlace.target = "_blank";
    enlace.rel = "noopener";
    enlace.textContent = "Enviar el mismo mensaje por WhatsApp";

    mostrar("No se pudo guardar el mensaje. ", "error");
    estado.appendChild(enlace);
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const datos = {
      nombre: formulario.nombre.value.trim(),
      contacto: formulario.contacto.value.trim(),
      tipo: formulario.tipo.value,
      mensaje: formulario.mensaje.value.trim()
    };

    if (!datos.nombre) { mostrar("Escribe tu nombre.", "error"); formulario.nombre.focus(); return; }
    if (!datos.contacto) { mostrar("Déjame un WhatsApp o correo para responderte.", "error"); formulario.contacto.focus(); return; }
    if (!datos.mensaje) { mostrar("Cuéntame brevemente qué necesitas.", "error"); formulario.mensaje.focus(); return; }

    boton.disabled = true;
    mostrar("Enviando…", "");

    try {
      const guardado = await guardarMensaje(datos);
      if (guardado) {
        formulario.reset();
        mostrar("Gracias, " + datos.nombre + ". Recibí tu mensaje y te respondo pronto.", "ok");
      } else {
        ofrecerWhatsApp(datos);
      }
    } catch (error) {
      ofrecerWhatsApp(datos);
    } finally {
      boton.disabled = false;
    }
  });
}
