import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

const SitePreferencesContext = createContext(null);

const translations = {
    en: {
        "Inicio": "Home",
        "¿Quiénes Somos?": "About Us",
        "Contacto": "Contact",
        "Servicios": "Services",
        "Productos": "Products",
        "Iniciar Sesión": "Sign In",
        "Mi panel": "My dashboard",
        "Cerrar sesión": "Sign out",
        "Abrir menú": "Open menu",
        "Cerrar menú": "Close menu",
        "Ir al sitio web": "Go to website",
        "Empresa": "Company",
        "Síguenos en nuestras redes": "Follow us on social media",
        "Ubicación": "Location",
        "Horario de atención": "Business hours",
        "Todos los derechos reservados": "All rights reserved",
        "Soluciones tecnológicas para tu negocio": "Technology solutions for your business",
        "Soluciones tecnológicas para impulsar la transformación digital": "Technology solutions to drive digital transformation",
        "Tecnología, innovación y soluciones digitales para empresas": "Technology, innovation and digital solutions for businesses",
        "Soluciones tecnológicas para tu negocio.": "Technology solutions for your business.",
        "Desarrollo de Software": "Software Development",
        "Diseño Web": "Web Design",
        "Consultoría TI": "IT Consulting",
        "Asesoría Tecnológica": "Technology Consulting",
        "Transformación Digital": "Digital Transformation",
        "Ciberseguridad": "Cybersecurity",
        "Medellín, Antioquia, Colombia": "Medellín, Antioquia, Colombia",
        "Cambiar a modo oscuro": "Switch to dark mode",
        "Cambiar a modo claro": "Switch to light mode",
        "Cambiar a inglés": "Switch to English",
        "Cambiar a español": "Switch to Spanish",
        "Español": "Spanish",
        "Inglés": "English",
        "Modo oscuro": "Dark mode",
        "Modo claro": "Light mode",
        "Idioma": "Language",
        "Tecnología para impulsar tu negocio": "Technology to boost your business",
        "tecnológicas": "technology",
        "para tu negocio": "for your business",
        "transformamos ideas y necesidades empresariales en soluciones": "we transform ideas and business needs into",
        "tecnológicas innovadoras, eficientes y escalables.": "innovative, efficient and scalable technology solutions.",
        "Solicitar asesoría": "Request consulting",
        "Ver servicios": "View services",
        "Soluciones": "Solutions",
        "Orientación": "Support",
        "Disponibilidad": "Availability",
        "Servicios tecnológicos": "Technology services",
        "Soluciones para cada necesidad": "Solutions for every need",
        "Desarrollamos soluciones tecnológicas pensadas para las necesidades reales de tu organización.": "We develop technology solutions designed for your organization's real needs.",
        "Conocer servicio": "Learn about service",
        "Asesorías y consultorías": "Consulting services",
        "Te acompañamos en cada decisión tecnológica": "We support you in every technology decision",
        "Analizamos tus necesidades y proponemos alternativas tecnológicas alineadas con los objetivos de tu organización.": "We analyze your needs and propose technology alternatives aligned with your organization's goals.",
        "Tecnologías": "Technologies",
        "Algunas de las herramientas que utilizamos": "Some of the tools we use",
        "¿Tienes un proyecto en mente?": "Have a project in mind?",
        "Conversemos sobre tu idea y encontremos juntos una solución tecnológica.": "Let's discuss your idea and find a technology solution together.",
        "Diseñamos y desarrollamos aplicaciones web modernas, escalables y adaptadas a las necesidades de cada negocio.": "We design and develop modern, scalable web applications tailored to each business.",
        "Creamos sitios web profesionales, responsivos y optimizados para ofrecer una excelente experiencia de usuario.": "We create professional, responsive, optimized websites that deliver an excellent user experience.",
        "Implementamos soluciones en la nube para mejorar la disponibilidad, seguridad y escalabilidad de tus aplicaciones.": "We implement cloud solutions to improve the availability, security and scalability of your applications.",
        "Convertimos los datos de tu organización en información útil para apoyar la toma de decisiones estratégicas.": "We turn your organization's data into useful information for strategic decisions.",
        "Evaluamos y fortalecemos la seguridad de sistemas, aplicaciones e infraestructura tecnológica.": "We assess and strengthen the security of systems, applications and technology infrastructure.",
        "Integramos automatización e inteligencia artificial para optimizar procesos y aumentar la productividad.": "We integrate automation and artificial intelligence to optimize processes and increase productivity.",
        "Te ayudamos a identificar las tecnologías adecuadas para resolver las necesidades de tu empresa.": "We help you identify the right technologies to solve your company's needs.",
        "Diseñamos estrategias para modernizar procesos empresariales mediante herramientas digitales.": "We design strategies to modernize business processes with digital tools.",
        "Analizamos y diseñamos arquitecturas robustas, escalables y preparadas para el crecimiento.": "We analyze and design robust, scalable architectures ready for growth.",
        "Evaluamos tu infraestructura tecnológica y proponemos soluciones alineadas con tus objetivos.": "We assess your technology infrastructure and propose solutions aligned with your goals.",
        "Soluciones tecnológicas diseñadas para tu proyecto": "Technology solutions designed for your project",
        "Explorar servicios": "Explore services",
        "Solicitar cotización": "Request a quote",
        "Soluciones a la medida": "Tailored solutions",
        "Acompañamiento": "Support",
        "Orientación a resultados": "Results-oriented",
        "Tecnologías emergentes": "Emerging technologies",
        "Innovación para el futuro": "Innovation for the future",
        "Catálogo de servicios": "Service catalog",
        "Encuentra la solución para tu proyecto": "Find the right solution for your project",
        "Cargando servicios...": "Loading services...",
        "Ver detalles": "View details",
        "Servicios personalizados": "Custom services",
        "¿No encuentras exactamente lo que necesitas?": "Can't find exactly what you need?",
        "Solicitar propuesta personalizada": "Request a custom proposal",
        "Productos y": "Products and",
        "soluciones tecnológicas": "technology solutions",
        "Nuestro portafolio": "Our portfolio",
        "Soluciones para diferentes necesidades": "Solutions for different needs",
        "Cargando productos...": "Loading products...",
        "Precio (IVA incluido)": "Price (VAT included)",
        "Ver más detalles": "View more details",
        "No todos los proyectos necesitan la misma solución": "Not every project needs the same solution",
        "¿Necesitas una solución personalizada?": "Need a custom solution?",
        "Conectemos para": "Let's connect to",
        "transformar tus ideas": "transform your ideas",
        "en soluciones.": "into solutions.",
        "Completa el formulario y nos pondremos en contacto contigo.": "Complete the form and we will contact you.",
        "Teléfono": "Phone",
        "Cuéntanos sobre tu proyecto": "Tell us about your project",
        "Describe brevemente tu necesidad...": "Briefly describe your needs...",
        "¿Listo para llevar tu proyecto al siguiente nivel?": "Ready to take your project to the next level?",
        "Ingresa a tu cuenta para continuar": "Sign in to your account to continue",
        "Correo electrónico": "Email",
        "Contraseña": "Password",
        "¿Olvidaste tu contraseña?": "Forgot your password?",
        "Recordar usuario": "Remember me",
        "Ingresando...": "Signing in...",
        "¿No tienes una cuenta?": "Don't have an account?",
        "Regístrate aquí": "Register here",
        "Ingresa tu correo electrónico.": "Enter your email address.",
        "Ingresa tu contraseña.": "Enter your password.",
        "No fue posible iniciar sesión.": "Unable to sign in.",
        "Todos": "All",
        "No fue posible cargar los servicios.": "Unable to load services.",
        "No fue posible cargar los productos.": "Unable to load products.",
        "Desarrollo de software": "Software development",
        "Diseño web": "Web design",
        "Transformación digital": "Digital transformation",
        "Otro": "Other",
        "Tecnología que": "Technology that",
        "transforma ideas": "transforms ideas",
        "en soluciones": "into solutions",
        "Hablemos de tu proyecto": "Let's talk about your project",
        "Conócenos": "About us",
        "¿Quiénes somos?": "About us",
        "Un aliado tecnológico para tu organización": "A technology partner for your organization",
        "Innovación": "Innovation",
        "Exploramos nuevas tecnologías para generar valor.": "We explore new technologies to create value.",
        "Resultados": "Results",
        "Orientamos nuestras soluciones hacia objetivos concretos.": "We align our solutions with concrete goals.",
        "Cercanía": "Close support",
        "Acompañamos al cliente durante todo el proceso.": "We support the client throughout the process.",
        "Diseñamos alternativas adaptadas a cada necesidad.": "We design alternatives tailored to each need.",
        "Nuestro propósito": "Our purpose",
        "Misión y visión": "Mission and vision",
        "Nuestra Misión": "Our Mission",
        "Nuestra Visión": "Our Vision",
        "Lo que nos representa": "What represents us",
        "Nuestros valores": "Our values",
        "Nuestro ecosistema": "Our ecosystem",
        "Aliados tecnológicos": "Technology partners",
        "Experiencias": "Experiences",
        "Clientes que confían en nuestro trabajo": "Clients who trust our work",
        "Proyectos y soluciones": "Projects and solutions",
        "Orientación al cliente": "Client-focused",
        "Compromiso y acompañamiento": "Commitment and support",
        "Hagamos crecer tu proyecto": "Let's grow your project",
        "Somos una empresa orientada a la asesoría, consultoría y desarrollo de soluciones tecnológicas para organizaciones que buscan innovar, optimizar sus procesos y avanzar en su transformación digital.": "We are a company focused on consulting, advisory and technology solution development for organizations that want to innovate, optimize their processes and advance their digital transformation.",
        "En": "In",
        "creemos que la tecnología debe ser una herramienta para solucionar problemas, mejorar procesos y crear nuevas oportunidades.": "we believe technology should be a tool for solving problems, improving processes and creating new opportunities.",
        "Nuestro enfoque combina conocimiento técnico, análisis de necesidades y acompañamiento para desarrollar soluciones alineadas con los objetivos de nuestros clientes.": "Our approach combines technical knowledge, needs analysis and support to develop solutions aligned with our clients' goals.",
        "Ofrecemos servicios relacionados con desarrollo de software, diseño web, asesoría tecnológica, consultoría TI, transformación digital y adopción de nuevas tecnologías.": "We offer software development, web design, technology consulting, IT consulting, digital transformation and emerging technology adoption services.",
        "Brindar asesoría, consultoría y soluciones tecnológicas innovadoras que permitan a nuestros clientes optimizar sus procesos, fortalecer sus capacidades digitales y aprovechar la tecnología como un instrumento para alcanzar sus objetivos empresariales.": "Provide advisory, consulting and innovative technology solutions that help clients optimize processes, strengthen digital capabilities and use technology to achieve business goals.",
        "Consolidarnos como un aliado estratégico en tecnología para empresas y emprendimientos, reconocidos por la calidad de nuestras soluciones, el acompañamiento a nuestros clientes y nuestra capacidad para incorporar innovación y nuevas tecnologías.": "Become a strategic technology partner for businesses and startups, recognized for solution quality, client support and the ability to incorporate innovation and emerging technologies.",
        "Buscamos nuevas formas de utilizar la tecnología para resolver problemas y generar oportunidades.": "We seek new ways to use technology to solve problems and create opportunities.",
        "Compromiso": "Commitment",
        "Trabajamos con responsabilidad y dedicación para cumplir los objetivos de cada proyecto.": "We work responsibly and dedicatedly to meet every project's goals.",
        "Confianza": "Trust",
        "Construimos relaciones profesionales basadas en transparencia, comunicación y respeto.": "We build professional relationships based on transparency, communication and respect.",
        "Eficiencia": "Efficiency",
        "Diseñamos soluciones orientadas a optimizar recursos, procesos y resultados.": "We design solutions focused on optimizing resources, processes and results.",
        "Organizaciones y equipos que hacen parte de nuestro entorno de colaboración e innovación.": "Organizations and teams that are part of our collaboration and innovation ecosystem.",
        "Cada proyecto representa una oportunidad para crear relaciones basadas en confianza, comunicación y resultados.": "Every project is an opportunity to build relationships based on trust, communication and results.",
        "Si tienes una idea, un proyecto o una necesidad tecnológica, estamos listos para escucharte y ayudarte a encontrar una solución.": "If you have an idea, project or technology need, we are ready to listen and help you find a solution.",
        "Soluciones tecnológicas": "Technology solutions",
        "diseñadas para tu proyecto": "designed for your project",
        "Ofrecemos servicios de consultoría, asesoría, desarrollo e innovación tecnológica para empresas, emprendimientos y profesionales.": "We offer consulting, advisory, development and technology innovation services for businesses, startups and professionals.",
        "Diseñamos soluciones adaptadas a las necesidades, objetivos y presupuesto de cada proyecto.": "We design solutions tailored to each project's needs, goals and budget.",
        "Acompañamos cada proyecto desde el diagnóstico hasta la implementación y evolución de la solución.": "We support every project from diagnosis through implementation and solution evolution.",
        "Buscamos que cada inversión tecnológica genere valor y contribuya al crecimiento de nuestros clientes.": "We ensure every technology investment creates value and contributes to our clients' growth.",
        "Incorporamos tecnologías emergentes para ayudar a las organizaciones a mejorar procesos, proteger información y desarrollar nuevas capacidades digitales.": "We incorporate emerging technologies to help organizations improve processes, protect information and develop new digital capabilities.",
        "Inteligencia Artificial": "Artificial Intelligence",
        "Automatización, asistentes inteligentes, análisis de información e integración de soluciones basadas en IA.": "Automation, intelligent assistants, information analysis and AI-powered solution integration.",
        "Ver servicios de IA": "View AI services",
        "Evaluación de riesgos, protección de información, buenas prácticas y fortalecimiento de la seguridad tecnológica.": "Risk assessment, information protection, best practices and stronger technology security.",
        "Ver servicios de seguridad": "View security services",
        "IoT, automatización, analítica de datos, inteligencia artificial y tecnologías para transformar procesos.": "IoT, automation, data analytics, artificial intelligence and technologies to transform processes.",
        "Ver servicios Industria 4.0": "View Industry 4.0 services",
        "Selecciona una categoría para consultar nuestros servicios de asesoría, consultoría, desarrollo e innovación.": "Select a category to explore our advisory, consulting, development and innovation services.",
        "Inversión orientativa (IVA incl.)": "Estimated investment (VAT incl.)",
        "Aún no hay servicios publicados. Vuelve pronto.": "No services have been published yet. Check back soon.",
        "No encontramos servicios en esta categoría.": "We couldn't find services in this category.",
        "No todos los proyectos pueden clasificarse dentro de un servicio estándar. En JHM Tech Solutions podemos diseñar una propuesta personalizada de acuerdo con los objetivos, presupuesto y características de tu organización.": "Not every project fits a standard service. At JHM Tech Solutions, we can design a custom proposal based on your organization's goals, budget and characteristics.",
        "Análisis de requerimientos": "Requirements analysis",
        "Definición del alcance": "Scope definition",
        "Estimación de tiempos": "Timeline estimation",
        "Estimación de recursos": "Resource estimation",
        "Propuesta económica": "Cost proposal",
        "Plan de trabajo": "Work plan",
        "Descubre soluciones tecnológicas diseñadas para apoyar la transformación digital, optimizar procesos y fortalecer la productividad de tu organización.": "Discover technology solutions designed to support digital transformation, optimize processes and strengthen your organization's productivity.",
        "Selecciona una categoría para conocer las soluciones disponibles y encuentra la alternativa que mejor se adapte a tu proyecto.": "Select a category to explore available solutions and find the best alternative for your project.",
        "Aún no hay productos publicados. Vuelve pronto.": "No products have been published yet. Check back soon.",
        "No encontramos productos en esta categoría.": "We couldn't find products in this category.",
        "En JHM Tech Solutions analizamos las necesidades de cada cliente para recomendar, adaptar o desarrollar una solución tecnológica acorde con sus objetivos.": "At JHM Tech Solutions, we analyze each client's needs to recommend, adapt or develop a technology solution aligned with their goals.",
        "01. Analizamos": "01. We analyze",
        "Identificamos los requerimientos, necesidades y objetivos del proyecto.": "We identify the project's requirements, needs and goals.",
        "02. Proponemos": "02. We propose",
        "Diseñamos una alternativa tecnológica que responda a las necesidades identificadas.": "We design a technology alternative that responds to the identified needs.",
        "03. Implementamos": "03. We implement",
        "Acompañamos la implementación y evolución de la solución tecnológica.": "We support the implementation and evolution of the technology solution.",
        "Cuéntanos sobre tu proyecto y nuestro equipo te ayudará a definir la mejor alternativa tecnológica.": "Tell us about your project and our team will help you define the best technology alternative.",
        "Cuéntanos sobre tu proyecto, necesidad o desafío tecnológico. Nuestro equipo está preparado para orientarte y encontrar una solución adecuada para tu organización.": "Tell us about your project, need or technology challenge. Our team is ready to guide you and find the right solution for your organization.",
        "Puedes comunicarte con nosotros a través de cualquiera de nuestros canales de atención.": "You can contact us through any of our support channels.",
        "Si tienes una idea, proyecto o necesitas orientación para seleccionar una solución tecnológica, escríbenos. Analizaremos tu necesidad y te ayudaremos a definir el camino más adecuado.": "If you have an idea or project, or need help choosing a technology solution, write to us. We will analyze your needs and help you define the best path.",
        "Atendemos proyectos presenciales y remotos.": "We support on-site and remote projects.",
        "Lunes a viernes, 8:00 a.m. - 6:00 p.m.": "Monday to Friday, 8:00 a.m. - 6:00 p.m.",
        "Respondemos tus solicitudes lo antes posible.": "We respond to requests as soon as possible.",
        "Lunes - Viernes": "Monday - Friday",
        "Asesoría tecnológica": "Technology consulting",
        "Desarrollo de aplicaciones web": "Web application development",
        "Diseño y arquitectura de software": "Software design and architecture",
        "Automatización de procesos": "Process automation",
        "JHM Tech Solutions tiene como punto de referencia la ciudad de Medellín, Antioquia, Colombia, y ofrece acompañamiento tecnológico tanto presencial como remoto.": "JHM Tech Solutions is based in Medellín, Antioquia, Colombia, and provides both on-site and remote technology support.",
        "Conversemos sobre tus necesidades y encontremos juntos una solución tecnológica.": "Let's discuss your needs and find a technology solution together.",
        "Ubicación JHM Tech Solutions": "JHM Tech Solutions location",
        "Información de contacto": "Contact information",
        "Estamos aquí para ayudarte": "We're here to help",
        "Hablemos de tecnología": "Let's talk technology",
        "Cuéntanos qué necesitas": "Tell us what you need",
        "Solicita una asesoría": "Request consulting",
        "Nombre completo": "Full name",
        "Ingresa tu nombre": "Enter your name",
        "¿En qué podemos ayudarte?": "How can we help?",
        "Selecciona un servicio": "Select a service",
        "Enviar solicitud": "Send request",
        "Nuestra ubicación": "Our location",
        "Estamos en Medellín": "We are in Medellín",
        "Dirección": "Address",
        "Correo": "Email",
        "Contactar por correo": "Contact by email",
        "Soluciones Cloud": "Cloud Solutions",
        "Datos y Analítica": "Data & Analytics",
        "Automatización e IA": "Automation & AI",
        "Arquitectura de Software": "Software Architecture",
    },
};

const getInitialTheme = () => {
    const stored = localStorage.getItem("jhm_theme");
    if (stored === "dark" || stored === "light") return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const getInitialLanguage = () => {
    const stored = localStorage.getItem("jhm_language");
    return stored === "en" ? "en" : "es";
};

export const SitePreferencesProvider = ({ children }) => {
    const [theme, setTheme] = useState(getInitialTheme);
    const [language, setLanguage] = useState(getInitialLanguage);

    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark");
        document.documentElement.dataset.theme = theme;
        document.documentElement.style.colorScheme = theme;
        localStorage.setItem("jhm_theme", theme);
    }, [theme]);

    useEffect(() => {
        document.documentElement.lang = language;
        localStorage.setItem("jhm_language", language);
    }, [language]);

    const t = useCallback(
        (text) => language === "en" ? (translations.en[text] ?? text) : text,
        [language]
    );

    const value = useMemo(() => ({
        theme,
        language,
        toggleTheme: () => setTheme((current) => current === "dark" ? "light" : "dark"),
        toggleLanguage: () => setLanguage((current) => current === "es" ? "en" : "es"),
        t,
    }), [theme, language, t]);

    return (
        <SitePreferencesContext.Provider value={value}>
            {children}
        </SitePreferencesContext.Provider>
    );
};

export const useSitePreferences = () => {
    const context = useContext(SitePreferencesContext);
    if (!context) {
        throw new Error("useSitePreferences debe usarse dentro de SitePreferencesProvider.");
    }
    return context;
};

export const SitePreferencesControls = ({ compact = false }) => {
    const { theme, language, toggleTheme, toggleLanguage, t } = useSitePreferences();
    const dark = theme === "dark";

    return (
        <div className={`flex items-center gap-2 ${compact ? "" : "ml-2"}`}>
            <button
                type="button"
                onClick={toggleLanguage}
                className="flex h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 text-xs font-bold text-gray-700 transition hover:border-blue-500 hover:text-blue-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                aria-label={language === "es" ? t("Cambiar a inglés") : t("Cambiar a español")}
                title={language === "es" ? t("Cambiar a inglés") : t("Cambiar a español")}
            >
                <span aria-hidden="true">🌐</span>
                <span>{language === "es" ? "ES" : "EN"}</span>
            </button>
            <button
                type="button"
                onClick={toggleTheme}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 transition hover:border-blue-500 hover:text-blue-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                aria-label={dark ? t("Cambiar a modo claro") : t("Cambiar a modo oscuro")}
                title={dark ? t("Cambiar a modo claro") : t("Cambiar a modo oscuro")}
            >
                <span aria-hidden="true">{dark ? "☀️" : "🌙"}</span>
            </button>
        </div>
    );
};
