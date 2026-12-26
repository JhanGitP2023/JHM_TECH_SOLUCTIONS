import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../utils/api";

const PREGUNTAS_FRECUENTES = [
    {
        id: "productos",
        pregunta: "¿Qué productos ofrecen?",
        respuesta: "En nuestro catálogo puedes consultar los productos tecnológicos disponibles, sus características y precios publicados. La oferta puede actualizarse, así que revisa el catálogo para ver las opciones vigentes.",
        enlace: "Ver productos",
        ruta: "/productos",
        palabrasClave: ["producto", "catalogo", "hardware", "disponible"],
        relacionadas: ["precios", "servicios"],
    },
    {
        id: "servicios",
        pregunta: "¿Qué servicios ofrecen?",
        respuesta: "Ofrecemos desarrollo de software y diseño web, soluciones cloud, datos y analítica, ciberseguridad, automatización e inteligencia artificial.",
        enlace: "Ver servicios",
        ruta: "/servicios",
        palabrasClave: ["servicio", "software", "web", "cloud", "ciberseguridad", "automatizacion"],
        relacionadas: ["asesorias", "proyectos"],
    },
    {
        id: "asesorias",
        pregunta: "¿Ofrecen asesorías y consultorías?",
        respuesta: "Sí. Analizamos las necesidades y objetivos de tu organización para recomendar alternativas tecnológicas. También te acompañamos en decisiones de arquitectura, infraestructura y transformación digital.",
        enlace: "Solicitar asesoría",
        ruta: "/contacto",
        palabrasClave: ["asesoria", "consultoria", "orientacion", "acompanamiento"],
        relacionadas: ["proyectos", "horarios"],
    },
    {
        id: "precios",
        pregunta: "¿Cuánto cuestan sus productos y servicios?",
        respuesta: "Los productos muestran sus precios publicados. El valor de un servicio o proyecto depende de su alcance, complejidad, módulos, tecnologías, integraciones y tiempos de entrega; puedes solicitar una cotización personalizada.",
        enlace: "Solicitar cotización",
        ruta: "/contacto",
        palabrasClave: ["precio", "costo", "cotizacion", "valor", "cuanto"],
        relacionadas: ["productos", "asesorias"],
    },
    {
        id: "horarios",
        pregunta: "¿Cuál es el horario de atención?",
        respuesta: "Atendemos de lunes a viernes, de 8:00 a. m. a 6:00 p. m.",
        enlace: "Ir a contacto",
        ruta: "/contacto",
        palabrasClave: ["horario", "hora", "atencion", "contacto", "llamar"],
        relacionadas: ["asesorias", "proyectos"],
    },
    {
        id: "proyectos",
        pregunta: "¿Pueden ayudarme con mi proyecto?",
        respuesta: "Sí. Acompañamos cada proyecto desde el diagnóstico hasta la implementación y evolución de la solución. Cuéntanos tu idea, objetivos y necesidades para orientarte.",
        enlace: "Cuéntanos tu proyecto",
        ruta: "/contacto",
        palabrasClave: ["proyecto", "idea", "necesidad", "desarrollar", "empresa"],
        relacionadas: ["servicios", "asesorias"],
    },
];

const normalizarTexto = (valor) =>
    valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const obtenerPreguntasSugeridas = (consulta, cantidad) => {
    const texto = normalizarTexto(consulta);
    const relevantes = PREGUNTAS_FRECUENTES.filter((item) =>
        item.palabrasClave.some((palabra) => texto.includes(palabra))
    );
    const idsRelacionados = relevantes.flatMap((item) => item.relacionadas);
    const preguntas = relevantes.length
        ? [...relevantes, ...PREGUNTAS_FRECUENTES.filter((item) => idsRelacionados.includes(item.id))]
        : PREGUNTAS_FRECUENTES.filter((item) => ["productos", "servicios", "proyectos"].includes(item.id));

    return [...new Map(preguntas.map((item) => [item.id, item])).values()].slice(0, cantidad);
};

const chatbotFetch = async (path, body, token) => {
    const response = await fetch(`${API_URL}${path}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
    });
    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json") ? await response.json() : null;

    if (!response.ok) {
        const error = new Error(data?.detail || "No fue posible comunicarse con el servidor.");
        error.status = response.status;
        throw error;
    }

    return data;
};

/**
 * Chatbot flotante para atención al cliente, con verificación de identidad
 * antes de iniciar una conversación.
 */
const ChatbotWidget = ({ separarWhatsApp = false }) => {
    const [abierto, setAbierto] = useState(false);
    const [menuAbierto, setMenuAbierto] = useState(false);
    const [mensajes, setMensajes] = useState([]);
    const [texto, setTexto] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [conversacionId, setConversacionId] = useState(null);
    const [datosIdentidad, setDatosIdentidad] = useState({
        numero_documento: "",
    });
    const [password, setPassword] = useState("");
    const [pasoVerificacion, setPasoVerificacion] = useState("cedula");
    const [tokenChatbot, setTokenChatbot] = useState(null);
    const [usuarioVerificado, setUsuarioVerificado] = useState(null);
    const [verificandoIdentidad, setVerificandoIdentidad] = useState(false);
    const [errorIdentidad, setErrorIdentidad] = useState("");
    const [preguntaFrecuenteActiva, setPreguntaFrecuenteActiva] = useState(null);
    const [preguntasSugeridas, setPreguntasSugeridas] = useState([]);
    const [turnosChat, setTurnosChat] = useState(0);
    const finRef = useRef(null);
    const posicionBoton = separarWhatsApp
        ? "bottom-[calc(0.75rem+env(safe-area-inset-bottom))] right-3 sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] sm:right-6"
        : "bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-6";
    const dimensionesBoton = separarWhatsApp
        ? "h-11 w-11 text-xl sm:h-14 sm:w-14 sm:text-2xl"
        : "h-14 w-14 text-2xl";
    const posicionPanel = separarWhatsApp
        ? "bottom-[calc(5rem+env(safe-area-inset-bottom))] sm:bottom-[calc(6rem+env(safe-area-inset-bottom))]"
        : "bottom-[calc(6rem+env(safe-area-inset-bottom))]";
    const posicionMenu = separarWhatsApp
        ? "bottom-[calc(5rem+env(safe-area-inset-bottom))] right-3 sm:bottom-[calc(6rem+env(safe-area-inset-bottom))] sm:right-6"
        : "";

    const alternarBotonPrincipal = () => {
        if (abierto) {
            setAbierto(false);
            return;
        }

        if (separarWhatsApp) {
            setMenuAbierto((actual) => !actual);
            return;
        }

        setAbierto(true);
    };

    useEffect(() => {
        if (abierto && mensajes.length > 1) {
            finRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [mensajes, abierto]);

    const continuarConCedula = (e) => {
        e.preventDefault();
        setErrorIdentidad("");
        setPassword("");
        setPasoVerificacion("contrasena");
    };

    const verificarCuenta = async (e) => {
        e.preventDefault();
        if (verificandoIdentidad) return;

        setVerificandoIdentidad(true);
        setErrorIdentidad("");
        try {
            const data = await chatbotFetch("/chatbot/verificar-cuenta", {
                ...datosIdentidad,
                password,
            });
            if (!data.verificado) {
                setErrorIdentidad(data.mensaje);
                return;
            }
            setTokenChatbot(data.token);
            setUsuarioVerificado(data.usuario);
            setPreguntasSugeridas(obtenerPreguntasSugeridas("", 2));
            setMensajes([
                {
                    remitente: "bot",
                    contenido: `Identidad validada: ${data.usuario.nombres} ${data.usuario.apellidos} (${data.usuario.email}).`,
                },
                {
                    remitente: "bot",
                    contenido: `¡Hola, ${data.usuario.nombres}! Soy el asistente virtual de JHM Tech Solutions 🤖. ¿En qué puedo ayudarte hoy?`,
                },
            ]);
        } catch (error) {
            setErrorIdentidad(error.message || "No fue posible validar la cuenta.");
        } finally {
            setVerificandoIdentidad(false);
        }
    };

    const enviarMensaje = async (e) => {
        e.preventDefault();
        const contenido = texto.trim();
        if (!contenido || enviando || !tokenChatbot) return;

        setMensajes((prev) => [...prev, { remitente: "usuario", contenido }]);
        setTexto("");
        setPreguntaFrecuenteActiva(null);
        setPreguntasSugeridas(
            obtenerPreguntasSugeridas(contenido, Math.min(4, 2 + turnosChat))
        );
        setTurnosChat((actual) => actual + 1);
        setEnviando(true);

        try {
            const data = await chatbotFetch(
                "/chatbot/mensaje",
                { mensaje: contenido, conversacion_id: conversacionId },
                tokenChatbot
            );
            setConversacionId(data.conversacion_id);
            setMensajes((prev) => [...prev, { remitente: "bot", contenido: data.respuesta }]);
        } catch (error) {
            if (error.status === 401) {
                setTokenChatbot(null);
                setUsuarioVerificado(null);
                setConversacionId(null);
                setPasoVerificacion("cedula");
                setPassword("");
                setMensajes([]);
                setErrorIdentidad("Tu verificación venció. Valida tus datos nuevamente para continuar.");
            }
            setMensajes((prev) => [
                ...prev,
                {
                    remitente: "bot",
                    contenido: error.status === 401
                        ? "Tu sesión de chat expiró. Vuelve a verificar tu identidad para continuar."
                        : "Lo siento, tuve un problema para responder. Intenta de nuevo en un momento.",
                },
            ]);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <>
            {separarWhatsApp && menuAbierto && (
                <div
                    id="menu-contacto-flotante"
                    className={`fixed ${posicionMenu} z-[10000] flex flex-col items-end gap-3`}
                    aria-label="Opciones de contacto"
                >
                    <button
                        type="button"
                        onClick={() => {
                            setMenuAbierto(false);
                            setAbierto(true);
                        }}
                        className="flex h-12 items-center gap-2 rounded-full bg-blue-600 px-4 text-sm font-bold text-white shadow-xl shadow-blue-600/30 ring-2 ring-white transition hover:scale-105 hover:bg-blue-500"
                    >
                        <span aria-hidden="true" className="text-xl">🤖</span>
                        Chatbot
                    </button>
                    <a
                        href="https://wa.me/573000000000"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setMenuAbierto(false)}
                        aria-label="Contactar por WhatsApp"
                        className="flex h-12 items-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-bold text-white shadow-xl shadow-green-500/30 ring-2 ring-white transition hover:scale-105 hover:bg-[#20bd5a]"
                    >
                        <svg viewBox="0 0 32 32" className="h-6 w-6 fill-white" aria-hidden="true">
                            <path d="M19.11 17.27c-.27-.14-1.58-.78-1.83-.87-.25-.09-.43-.14-.61.14-.18.27-.7.87-.86 1.05-.16.18-.32.2-.59.07-.27-.14-1.14-.42-2.17-1.34-.8-.71-1.34-1.58-1.5-1.85-.16-.27-.02-.42.12-.56.12-.12.27-.32.41-.48.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.14-.61-1.47-.84-2.01-.22-.53-.45-.46-.61-.47h-.52c-.18 0-.48.07-.73.34-.25.27-.96.94-.96 2.3s.98 2.67 1.12 2.85c.14.18 1.93 2.95 4.68 4.14.65.28 1.16.45 1.56.57.66.21 1.26.18 1.73.11.53-.08 1.58-.65 1.8-1.28.23-.63.23-1.17.16-1.28-.07-.11-.25-.18-.52-.32z" />
                            <path d="M16.01 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.26.59 4.46 1.72 6.4L3.1 28.8l6.57-1.72a12.75 12.75 0 0 0 6.34 1.68h.01c7.06 0 12.8-5.73 12.8-12.8S23.08 3.2 16.01 3.2zm0 23.45h-.01a10.63 10.63 0 0 1-5.42-1.49l-.39-.23-3.9 1.02 1.04-3.8-.25-.4a10.61 10.61 0 1 1 8.93 4.9zm7.35-7.96c-.4-.2-2.35-1.16-2.71-1.29-.36-.13-.63-.2-.89.2-.26.39-1.02 1.29-1.25 1.55-.23.26-.46.3-.85.1-.4-.2-1.68-.62-3.2-1.98-1.18-1.05-1.98-2.34-2.21-2.73-.23-.4-.02-.61.18-.81.18-.18.4-.46.59-.69.2-.23.26-.4.39-.66.13-.26.07-.49-.03-.69-.1-.2-.89-2.15-1.22-2.94-.32-.77-.65-.67-.89-.68h-.76c-.26 0-.69.1-1.05.49-.36.39-1.38 1.35-1.38 3.29s1.42 3.82 1.61 4.08c.2.26 2.79 4.26 6.76 5.98.95.41 1.69.65 2.26.83.95.3 1.82.26 2.5.16.76-.11 2.35-.96 2.68-1.88.33-.92.33-1.71.23-1.88-.1-.16-.36-.26-.76-.46z" />
                        </svg>
                        WhatsApp
                    </a>
                </div>
            )}

            <button
                type="button"
                onClick={alternarBotonPrincipal}
                aria-label={
                    abierto
                        ? "Cerrar chat de ayuda"
                        : separarWhatsApp
                            ? menuAbierto
                                ? "Cerrar menú de contacto"
                                : "Abrir menú de contacto"
                            : "Abrir chat de ayuda"
                }
                aria-expanded={separarWhatsApp ? menuAbierto : abierto}
                aria-controls={separarWhatsApp ? "menu-contacto-flotante" : undefined}
                className={`fixed ${posicionBoton} z-[10000] flex ${dimensionesBoton} items-center justify-center rounded-full bg-blue-600 text-white shadow-2xl shadow-blue-600/40 ring-2 ring-white transition hover:scale-105 hover:bg-blue-500`}
            >
                {abierto || menuAbierto ? "×" : "🤖"}
            </button>

            {abierto && (
                <div
                    role="dialog"
                    aria-label="Chat de JHM Tech Solutions"
                    className={`chatbot-window fixed ${separarWhatsApp ? "chatbot-window-public" : ""} ${posicionPanel} left-[4vw] right-[4vw] z-[10000] flex h-[34rem] max-h-[calc(100dvh-7rem)] min-h-0 w-auto max-w-none flex-col overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-2xl shadow-gray-950/25 sm:left-auto sm:right-6 sm:w-[25rem] sm:max-w-[90vw]`}
                >
                    <div className="flex items-center gap-3 bg-gradient-to-r from-gray-950 via-gray-900 to-blue-950 px-4 py-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-500/20 text-xl ring-1 ring-blue-300/20">🤖</span>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-white">Asistente JHM Tech</p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-300">
                                <span className={`h-1.5 w-1.5 rounded-full ${usuarioVerificado ? "bg-emerald-400" : "bg-amber-400"}`} />
                                {usuarioVerificado ? "Identidad verificada" : "Verifica tu identidad para iniciar"}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setAbierto(false)}
                            aria-label="Cerrar chat"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-gray-300 transition hover:bg-white/10 hover:text-white"
                        >
                            ×
                        </button>
                    </div>

                    {!usuarioVerificado ? (
                        <div className="min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-blue-50/70 to-white px-4 py-5 sm:px-6">
                            <div className="mx-auto max-w-sm">
                                <div className="mb-5 text-center">
                                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-2xl">🔐</span>
                                    <h2 className="mt-3 text-lg font-extrabold text-gray-900">
                                        {pasoVerificacion === "cedula" ? "Inicia con tu cédula" : "Confirma tu cuenta"}
                                    </h2>
                                    <p className="mt-1 text-sm leading-5 text-gray-600">
                                        {pasoVerificacion === "cedula"
                                            ? "Ingresa tu número de identificación para continuar."
                                            : "Escribe la contraseña de tu cuenta para validar tu identidad."}
                                    </p>
                                </div>

                                {pasoVerificacion === "cedula" ? (
                                    <form onSubmit={continuarConCedula} className="space-y-3.5">
                                        <div>
                                            <label htmlFor="chat-documento" className="mb-1.5 block text-xs font-bold text-gray-700">Número de cédula</label>
                                            <input
                                                id="chat-documento"
                                                type="text"
                                                inputMode="numeric"
                                                autoComplete="off"
                                                value={datosIdentidad.numero_documento}
                                                onChange={(e) => setDatosIdentidad((prev) => ({
                                                    ...prev,
                                                    numero_documento: e.target.value.replace(/\D/g, "").slice(0, 30),
                                                }))}
                                                minLength={5}
                                                maxLength={30}
                                                pattern="[0-9]{5,30}"
                                                required
                                                placeholder="Ingresa tu cédula"
                                                className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
                                        >
                                            Continuar
                                            <span aria-hidden="true">→</span>
                                        </button>
                                    </form>
                                ) : (
                                    <form onSubmit={verificarCuenta} className="space-y-3.5">
                                        <div>
                                            <label htmlFor="chat-password" className="mb-1.5 block text-xs font-bold text-gray-700">Contraseña de tu cuenta</label>
                                            <input
                                                id="chat-password"
                                                type="password"
                                                autoComplete="current-password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                maxLength={72}
                                                required
                                                placeholder="Ingresa tu contraseña"
                                                className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                            />
                                        </div>
                                        {errorIdentidad && (
                                            <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                                                {errorIdentidad}
                                            </p>
                                        )}
                                        <button
                                            type="submit"
                                            disabled={verificandoIdentidad || !password}
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:cursor-wait disabled:opacity-60"
                                        >
                                            {verificandoIdentidad ? "Validando cuenta..." : "Validar e iniciar chat"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPasoVerificacion("cedula");
                                                setErrorIdentidad("");
                                                setPassword("");
                                            }}
                                            className="w-full py-1 text-xs font-semibold text-gray-500 transition hover:text-gray-800"
                                        >
                                            Cambiar número de cédula
                                        </button>
                                    </form>
                                )}

                                {errorIdentidad && pasoVerificacion === "cedula" && (
                                    <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                                        {errorIdentidad}
                                    </p>
                                )}

                                <div className="mt-4 border-t border-gray-200 pt-3 text-center text-xs text-gray-500">
                                    <p>¿No tienes cuenta o necesitas ayuda?</p>
                                    <div className="mt-1.5 flex justify-center gap-4">
                                        <Link to="/iniciar-sesion?registro=1" className="font-bold text-blue-700 hover:underline">
                                            Registrarme
                                        </Link>
                                        <Link to="/contacto" className="font-bold text-blue-700 hover:underline">
                                            Contactar a JHM
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-gray-50 px-4 py-4">
                                {mensajes.map((m, idx) => (
                                    <div key={idx} className={`flex ${m.remitente === "usuario" ? "justify-end" : "justify-start"}`}>
                                        <div
                                            className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-5 ${
                                                m.remitente === "usuario"
                                                    ? "rounded-br-md bg-blue-600 text-white shadow-sm"
                                                    : "rounded-bl-md border border-gray-200 bg-white text-gray-700 shadow-sm"
                                            }`}
                                        >
                                            {m.contenido}
                                        </div>
                                    </div>
                                ))}
                                {enviando && (
                                    <div className="flex justify-start">
                                        <div className="rounded-2xl rounded-bl-md border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-400">
                                            Escribiendo...
                                        </div>
                                    </div>
                                )}
                                {preguntasSugeridas.length > 0 && (
                                    <section aria-label="Sugerencias para continuar" className="rounded-2xl border border-blue-100 bg-white p-3 shadow-sm">
                                        <h2 className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-700">
                                            Preguntas para continuar
                                        </h2>
                                        <div className="divide-y divide-gray-100">
                                            {preguntasSugeridas.map((item) => {
                                                const activa = preguntaFrecuenteActiva === item.id;

                                                return (
                                                    <div key={item.id}>
                                                        <button
                                                            type="button"
                                                            onClick={() => setPreguntaFrecuenteActiva(activa ? null : item.id)}
                                                            aria-expanded={activa}
                                                            aria-controls={`respuesta-faq-${item.id}`}
                                                            className="flex w-full items-center justify-between gap-3 py-2 text-left text-xs font-semibold text-gray-700 transition hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                                                        >
                                                            {item.pregunta}
                                                            <span className="text-base text-blue-600" aria-hidden="true">{activa ? "−" : "+"}</span>
                                                        </button>
                                                        {activa && (
                                                            <div id={`respuesta-faq-${item.id}`} className="pb-3 text-xs leading-5 text-gray-600">
                                                                <p>{item.respuesta}</p>
                                                                <Link
                                                                    to={item.ruta}
                                                                    onClick={() => setAbierto(false)}
                                                                    className="mt-2 inline-flex font-semibold text-blue-700 hover:text-blue-900"
                                                                >
                                                                    {item.enlace} →
                                                                </Link>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </section>
                                )}
                                <div ref={finRef} />
                            </div>

                            <form onSubmit={enviarMensaje} className="flex items-center gap-2 border-t border-gray-200 bg-white p-3">
                                <input
                                    type="text"
                                    value={texto}
                                    onChange={(e) => setTexto(e.target.value)}
                                    placeholder="Escribe tu mensaje..."
                                    maxLength={1000}
                                    aria-label="Escribe tu mensaje"
                                    className="min-w-0 flex-1 rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                                />
                                <button
                                    type="submit"
                                    disabled={enviando || !texto.trim()}
                                    className="shrink-0 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-50"
                                >
                                    Enviar
                                </button>
                            </form>
                        </>
                    )}
                </div>
            )}
        </>
    );
};

export default ChatbotWidget;
