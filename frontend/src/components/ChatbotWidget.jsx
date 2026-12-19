import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../utils/api";

const MENSAJE_BIENVENIDA = {
    remitente: "bot",
    contenido: "¡Hola! Soy el asistente virtual de JHM Tech Solutions 🤖. ¿En qué puedo ayudarte hoy?",
};

const PREGUNTAS_FRECUENTES = [
    {
        id: "productos",
        pregunta: "¿Qué productos ofrecen?",
        respuesta: "En nuestro catálogo puedes consultar los productos tecnológicos disponibles, sus características y precios publicados. La oferta puede actualizarse, así que revisa el catálogo para ver las opciones vigentes.",
        enlace: "Ver productos",
        ruta: "/productos",
    },
    {
        id: "servicios",
        pregunta: "¿Qué servicios ofrecen?",
        respuesta: "Ofrecemos desarrollo de software y diseño web, soluciones cloud, datos y analítica, ciberseguridad, automatización e inteligencia artificial.",
        enlace: "Ver servicios",
        ruta: "/servicios",
    },
    {
        id: "asesorias",
        pregunta: "¿Ofrecen asesorías y consultorías?",
        respuesta: "Sí. Analizamos las necesidades y objetivos de tu organización para recomendar alternativas tecnológicas. También te acompañamos en decisiones de arquitectura, infraestructura y transformación digital.",
        enlace: "Solicitar asesoría",
        ruta: "/contacto",
    },
    {
        id: "precios",
        pregunta: "¿Cuánto cuestan sus productos y servicios?",
        respuesta: "Los productos muestran sus precios publicados. El valor de un servicio o proyecto depende de su alcance, complejidad, módulos, tecnologías, integraciones y tiempos de entrega; puedes solicitar una cotización personalizada.",
        enlace: "Solicitar cotización",
        ruta: "/contacto",
    },
    {
        id: "horarios",
        pregunta: "¿Cuál es el horario de atención?",
        respuesta: "Atendemos de lunes a viernes, de 8:00 a. m. a 6:00 p. m.",
        enlace: "Ir a contacto",
        ruta: "/contacto",
    },
    {
        id: "proyectos",
        pregunta: "¿Pueden ayudarme con mi proyecto?",
        respuesta: "Sí. Acompañamos cada proyecto desde el diagnóstico hasta la implementación y evolución de la solución. Cuéntanos tu idea, objetivos y necesidades para orientarte.",
        enlace: "Cuéntanos tu proyecto",
        ruta: "/contacto",
    },
];

/**
 * Chatbot flotante para atención al cliente. Funciona tanto para
 * visitantes anónimos como para usuarios autenticados (el backend
 * asocia la conversación al usuario cuando hay sesión activa).
 */
const ChatbotWidget = ({ separarWhatsApp = false }) => {
    const [abierto, setAbierto] = useState(false);
    const [mensajes, setMensajes] = useState([MENSAJE_BIENVENIDA]);
    const [texto, setTexto] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [conversacionId, setConversacionId] = useState(null);
    const [preguntaFrecuenteActiva, setPreguntaFrecuenteActiva] = useState(null);
    const finRef = useRef(null);
    const posicionBoton = separarWhatsApp
        ? "bottom-[calc(0.75rem+env(safe-area-inset-bottom))] right-16 sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] sm:right-24"
        : "bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-6";
    const dimensionesBoton = separarWhatsApp
        ? "h-11 w-11 text-xl sm:h-14 sm:w-14 sm:text-2xl"
        : "h-14 w-14 text-2xl";
    const posicionPanel = separarWhatsApp
        ? "bottom-[calc(5rem+env(safe-area-inset-bottom))] sm:bottom-[calc(6rem+env(safe-area-inset-bottom))]"
        : "bottom-[calc(6rem+env(safe-area-inset-bottom))]";

    useEffect(() => {
        if (abierto && mensajes.length > 1) {
            finRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [mensajes, abierto]);

    const enviarMensaje = async (e) => {
        e.preventDefault();
        const contenido = texto.trim();
        if (!contenido || enviando) return;

        setMensajes((prev) => [...prev, { remitente: "usuario", contenido }]);
        setTexto("");
        setEnviando(true);

        try {
            const data = await apiFetch("/chatbot/mensaje", {
                method: "POST",
                auth: true,
                body: { mensaje: contenido, conversacion_id: conversacionId },
            });
            setConversacionId(data.conversacion_id);
            setMensajes((prev) => [...prev, { remitente: "bot", contenido: data.respuesta }]);
        } catch (err) {
            setMensajes((prev) => [
                ...prev,
                { remitente: "bot", contenido: "Lo siento, tuve un problema para responder. Intenta de nuevo en un momento." },
            ]);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <>
            {/* Botón flotante */}
            <button
                type="button"
                onClick={() => setAbierto((actual) => !actual)}
                aria-label={abierto ? "Cerrar chat de ayuda" : "Abrir chat de ayuda"}
                aria-expanded={abierto}
                className={`fixed ${posicionBoton} z-[10000] flex ${dimensionesBoton} items-center justify-center rounded-full bg-blue-600 text-white shadow-2xl shadow-blue-600/40 ring-2 ring-white transition hover:scale-105 hover:bg-blue-500`}
            >
                {abierto ? "×" : "🤖"}
            </button>

            {abierto && (
                <div
                    role="dialog"
                    aria-label="Chat de JHM Tech Solutions"
                    className={`chatbot-window fixed ${separarWhatsApp ? "chatbot-window-public" : ""} ${posicionPanel} left-[5vw] right-[5vw] z-[10000] flex h-[28rem] min-h-0 w-auto max-w-none flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl sm:left-auto sm:right-6 sm:w-[22rem] sm:max-w-[90vw]`}
                >
                    <div className="flex items-center gap-3 bg-gradient-to-r from-gray-950 via-gray-900 to-blue-950 px-4 py-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/20 text-lg">🤖</span>
                        <div>
                            <p className="text-sm font-bold text-white">Asistente JHM Tech</p>
                            <p className="text-xs text-gray-400">Normalmente responde al instante</p>
                        </div>
                    </div>

                    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-gray-50 px-4 py-4">
                        {mensajes.map((m, idx) => (
                            <div key={idx} className={`flex ${m.remitente === "usuario" ? "justify-end" : "justify-start"}`}>
                                <div
                                    className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                                        m.remitente === "usuario"
                                            ? "bg-blue-600 text-white"
                                            : "border border-gray-200 bg-white text-gray-700"
                                    }`}
                                >
                                    {m.contenido}
                                </div>
                            </div>
                        ))}
                        {enviando && (
                            <div className="flex justify-start">
                                <div className="rounded-2xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-400">
                                    Escribiendo...
                                </div>
                            </div>
                        )}
                        <div ref={finRef} />
                        <section aria-label="Preguntas frecuentes" className="rounded-xl border border-blue-100 bg-white p-3">
                            <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">
                                Preguntas frecuentes
                            </h2>
                            <div className="divide-y divide-gray-100">
                                {PREGUNTAS_FRECUENTES.map((item) => {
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
                    </div>

                    <form onSubmit={enviarMensaje} className="flex items-center gap-2 border-t border-gray-200 bg-white p-3">
                        <input
                            type="text"
                            value={texto}
                            onChange={(e) => setTexto(e.target.value)}
                            placeholder="Escribe tu mensaje..."
                            className="flex-1 rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
                        />
                        <button
                            type="submit"
                            disabled={enviando || !texto.trim()}
                            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-50"
                        >
                            Enviar
                        </button>
                    </form>
                </div>
            )}
        </>
    );
};

export default ChatbotWidget;
