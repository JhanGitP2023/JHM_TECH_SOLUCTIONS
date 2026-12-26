import React, { useCallback, useEffect, useRef, useState } from "react";
import "./TechnologyCarousel.css";

const TECHNOLOGIES = [
  { name: "React", description: "Interfaces web reutilizables y dinámicas.", logo: "https://cdn.simpleicons.org/react/61DAFB", color: "#61DAFB", fallback: "⚛" },
  { name: "Vite", description: "Entorno rápido para desarrollo frontend.", logo: "https://cdn.simpleicons.org/vite/646CFF", color: "#646CFF", fallback: "V" },
  { name: "Node.js", description: "JavaScript para servicios y aplicaciones.", logo: "https://cdn.simpleicons.org/nodedotjs/5FA04E", color: "#5FA04E", fallback: "N" },
  { name: "JavaScript", description: "Lenguaje esencial para aplicaciones web.", logo: "https://cdn.simpleicons.org/javascript/F7DF1E", color: "#F7DF1E", fallback: "JS" },
  { name: "MySQL", description: "Base de datos relacional de alto uso.", logo: "https://cdn.simpleicons.org/mysql/4479A1", color: "#4479A1", fallback: "SQL" },
  { name: "MongoDB", description: "Base de datos flexible basada en documentos.", logo: "https://cdn.simpleicons.org/mongodb/47A248", color: "#47A248", fallback: "DB" },
  { name: "Docker", description: "Contenedores para desplegar aplicaciones.", logo: "https://cdn.simpleicons.org/docker/2496ED", color: "#2496ED", fallback: "D" },
  { name: "Git", description: "Control de versiones para proyectos.", logo: "https://cdn.simpleicons.org/git/F05032", color: "#F05032", fallback: "Git" },
  { name: "GitHub", description: "Colaboración y alojamiento de código.", logo: "https://cdn.simpleicons.org/github/FFFFFF", color: "#FFFFFF", fallback: "GH" },
  { name: "APIs REST", description: "Comunicación sencilla entre sistemas.", logo: "https://cdn.simpleicons.org/fastapi/009688", color: "#009688", fallback: "API" },
  { name: "Cloud", description: "Infraestructura escalable en la nube.", logo: "https://cdn.simpleicons.org/cloudinary/3448C5", color: "#8CA1FF", fallback: "☁" },
  { name: "IA", description: "Soluciones inteligentes para automatizar.", logo: "https://cdn.simpleicons.org/openai/FFFFFF", color: "#FFFFFF", fallback: "AI" },
  { name: "Tailwind CSS", description: "Estilos rápidos con clases utilitarias.", logo: "https://cdn.simpleicons.org/tailwindcss/06B6D4", color: "#06B6D4", fallback: "TW" },
  { name: "TypeScript", description: "JavaScript con tipado más seguro.", logo: "https://cdn.simpleicons.org/typescript/3178C6", color: "#3178C6", fallback: "TS" },
  { name: "Express.js", description: "Framework ligero para APIs con Node.js.", logo: "https://cdn.simpleicons.org/express/FFFFFF", color: "#FFFFFF", fallback: "Ex" },
  { name: "Bootstrap", description: "Componentes responsive para interfaces.", logo: "https://cdn.simpleicons.org/bootstrap/7952B3", color: "#7952B3", fallback: "Bs" },
  { name: "Sass", description: "CSS avanzado con variables y módulos.", logo: "https://cdn.simpleicons.org/sass/CC6699", color: "#CC6699", fallback: "S" },
  { name: "PHP", description: "Lenguaje para aplicaciones web dinámicas.", logo: "https://cdn.simpleicons.org/php/777BB4", color: "#777BB4", fallback: "PHP" },
  { name: "Laravel", description: "Framework PHP para aplicaciones robustas.", logo: "https://cdn.simpleicons.org/laravel/FF2D20", color: "#FF2D20", fallback: "L" },
  { name: "Java", description: "Lenguaje sólido para sistemas empresariales.", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg", color: "#007396", fallback: "J" },
  { name: "Spring", description: "Framework Java para servicios escalables.", logo: "https://cdn.simpleicons.org/spring/6DB33F", color: "#6DB33F", fallback: "Sp" },
  { name: "C#", description: "Lenguaje para soluciones .NET modernas.", logo: "https://cdn.simpleicons.org/csharp/239120", color: "#239120", fallback: "C#" },
  { name: "Python", description: "Lenguaje versátil para datos y backend.", logo: "https://cdn.simpleicons.org/python/3776AB", color: "#3776AB", fallback: "Py" },
  { name: "FastAPI", description: "APIs Python rápidas y documentadas.", logo: "https://cdn.simpleicons.org/fastapi/009688", color: "#009688", fallback: "FA" },
  { name: "Postman", description: "Prueba y documentación de APIs.", logo: "https://cdn.simpleicons.org/postman/FF6C37", color: "#FF6C37", fallback: "PM" },
  { name: "PostgreSQL", description: "Base de datos relacional avanzada.", logo: "https://cdn.simpleicons.org/postgresql/4169E1", color: "#4169E1", fallback: "PSQL" },
  { name: "Redis", description: "Cache en memoria para alto rendimiento.", logo: "https://cdn.simpleicons.org/redis/DC382D", color: "#DC382D", fallback: "R" },
  { name: "Linux", description: "Sistema operativo estable para servidores.", logo: "https://cdn.simpleicons.org/linux/FCC624", color: "#FCC624", fallback: "L" },
  { name: "Ubuntu", description: "Distribución Linux para infraestructura.", logo: "https://cdn.simpleicons.org/ubuntu/E95420", color: "#E95420", fallback: "U" },
  { name: "Nginx", description: "Servidor web y proxy de alto rendimiento.", logo: "https://cdn.simpleicons.org/nginx/009639", color: "#009639", fallback: "N" },
  { name: "AWS", description: "Servicios cloud para aplicaciones globales.", logo: "https://cdn.simpleicons.org/amazonaws/FF9900", color: "#FF9900", fallback: "AWS" },
  { name: "Microsoft Azure", description: "Plataforma cloud para soluciones empresariales.", logo: "https://cdn.simpleicons.org/microsoftazure/0078D4", color: "#0078D4", fallback: "AZ" },
  { name: "Google Cloud", description: "Servicios cloud de Google para datos.", logo: "https://cdn.simpleicons.org/googlecloud/4285F4", color: "#4285F4", fallback: "GC" }
];
const STEP = 176; // Ancho de tarjeta + gap

const TechnologyCard = ({ technology }) => {
  const [logoUnavailable, setLogoUnavailable] = useState(false);

  return (
    <li className="tech-carousel__item flex h-44 w-36 shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-gray-900/80 px-3 text-center transition duration-300 hover:-translate-y-1 hover:border-blue-400/70 hover:bg-gray-800">
      <div className="flex h-11 w-11 items-center justify-center">
        {logoUnavailable ? (
          <span className="text-xl font-extrabold" style={{ color: technology.color }}>
            {technology.fallback}
          </span>
        ) : (
          <img
            src={technology.logo}
            alt=""
            className="h-full w-full object-contain"
            draggable="false"
            onError={() => setLogoUnavailable(true)}
          />
        )}
      </div>
      <span className="whitespace-nowrap text-sm font-semibold text-gray-200">
        {technology.name}
      </span>
      <span className="text-[11px] leading-4 text-gray-400">
        {technology.description}
      </span>
    </li>
  );
};

const TechnologyGroup = ({ duplicate = false }) => (
  <ul className="tech-carousel__group flex shrink-0 gap-4 pr-4" aria-hidden={duplicate}>
    {TECHNOLOGIES.map((technology) => (
      <TechnologyCard key={`${duplicate ? "dup-" : ""}${technology.name}`} technology={technology} />
    ))}
  </ul>
);

const TechnologyCarousel = () => {
  const viewportRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);

  const moveCarousel = useCallback((direction) => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const group = viewport.querySelector(".tech-carousel__group");
    const groupWidth = group?.getBoundingClientRect().width ?? 0;

    if (!groupWidth) {
      viewport.scrollBy({ left: direction * STEP, behavior: "smooth" });
      return;
    }

    if (direction > 0) {
      // Si llegamos al final del primer grupo, reiniciamos sin salto visual
      if (viewport.scrollLeft >= groupWidth) {
        viewport.scrollLeft -= groupWidth;
      }
      viewport.scrollBy({ left: STEP, behavior: "smooth" });
    } else {
      // Si estamos al inicio, saltamos al final del primer grupo antes de retroceder
      if (viewport.scrollLeft <= 0) {
        viewport.scrollLeft += groupWidth;
      }
      viewport.scrollBy({ left: -STEP, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    if (isPaused) return undefined;

    const timer = window.setInterval(() => {
      moveCarousel(1);
    }, 2500);

    return () => window.clearInterval(timer);
  }, [isPaused, moveCarousel]);

  const handleCarouselKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveCarousel(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveCarousel(1);
    }
  };

  return (
    <div
      className="tech-carousel relative flex items-center gap-3"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onKeyDown={handleCarouselKeyDown}
    >
      {/* Flecha izquierda */}
      <button
        type="button"
        className="tech-carousel__control z-10 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-gray-900/90 text-white shadow-lg transition hover:border-blue-400 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
        aria-label="Tecnologías anteriores"
        onClick={() => moveCarousel(-1)}
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Contenedor scrollable */}
      <div
        ref={viewportRef}
        className="tech-carousel__viewport w-full overflow-x-auto"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        <div className="tech-carousel__track flex w-max" style={{ animation: "none" }}>
          <TechnologyGroup />
 
        </div>
      </div>

      {/* Flecha derecha */}
      <button
        type="button"
        className="tech-carousel__control z-10 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-gray-900/90 text-white shadow-lg transition hover:border-blue-400 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
        aria-label="Siguientes tecnologías"
        onClick={() => moveCarousel(1)}
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <style>{`.tech-carousel__viewport::-webkit-scrollbar { display: none; }`}</style>
      <ul className="sr-only">
        {TECHNOLOGIES.map((technology) => (
          <li key={technology.name}>{technology.name}</li>
        ))}
      </ul>
    </div>
  );
};

export default TechnologyCarousel;