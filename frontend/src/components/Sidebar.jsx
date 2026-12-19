import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Sidebar = ({
  tabs,
  tabActiva,
  onCambiarTab,
  abierto,
  onCerrar,
  colapsado,
  onToggleColapsar,
}) => {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/iniciar-sesion", { replace: true });
  };

  return (
    <>
      {/* Overlay para móvil */}
      {abierto && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onCerrar}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-blue-900 bg-gradient-to-b from-blue-950 via-blue-900 to-slate-950 transition-all duration-300 lg:fixed lg:translate-x-0 ${
          abierto ? "translate-x-0" : "-translate-x-full"
        } ${colapsado ? "w-72 lg:w-20" : "w-72"}`}
      >
        {/* CABECERA: LOGO + BOTÓN COLAPSAR */}
        <div
          className={`flex items-center border-b border-blue-800 py-5 ${
            colapsado ? "justify-between px-6 lg:justify-center lg:px-2" : "justify-between px-6"
          }`}
        >
          <Link to="/" className={`flex items-center transition hover:scale-[1.02] ${colapsado ? "lg:hidden" : ""}`}>
              <img
                src="/logoblanco-remo.png"
                alt="JHM Tech Solutions"
                className="h-12 w-auto object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
          </Link>

          {/* Botón colapsar (solo visible en escritorio lg) */}
          <button
            type="button"
            onClick={onToggleColapsar}
            title={colapsado ? "Expandir menú" : "Colapsar menú"}
            aria-label={colapsado ? "Expandir menú" : "Colapsar menú"}
            aria-expanded={!colapsado}
            className="hidden rounded-lg p-2 text-blue-100 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-300 lg:flex"
          >
            <svg
              xmlns="http://w3.org"
              className={`h-5 w-5 transition-transform duration-300 ${
                colapsado ? "rotate-180" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
              />
            </svg>
          </button>
        </div>

        {/* NAVEGACIÓN */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              title={colapsado ? tab.label : undefined}
              aria-current={tabActiva === tab.id ? "page" : undefined}
              onClick={() => {
                onCambiarTab(tab.id);
                onCerrar?.();
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold transition duration-200 ${
                colapsado ? "lg:justify-center" : ""
              } ${
                tabActiva === tab.id
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "text-blue-100 hover:bg-white/10 hover:text-white"
              }`}
            >
              {/* Si cada tab tiene propiedad `icon`, la muestra; si no, usa la inicial */}
              {tab.icon ? (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-lg">
                  {tab.icon}
                </span>
              ) : (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sm uppercase text-blue-100">
                  {tab.label.trim().charAt(0)}
                </span>
              )}

              <span className={`truncate ${colapsado ? "lg:hidden" : ""}`}>{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* IR AL SITIO WEB */}
        <div className="border-t border-blue-800 px-3 py-4">
          <Link
            to="/"
            title={colapsado ? "Ir al sitio web" : undefined}
            className={`flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-bold text-blue-100 transition hover:bg-white/10 hover:text-white ${
              colapsado ? "lg:justify-center" : ""
            }`}
          >
            <svg
              xmlns="http://w3.org"
              className="h-5 w-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            <span className={colapsado ? "lg:hidden" : ""}>Ir al sitio web</span>
          </Link>
        </div>

        {/* USUARIO + CERRAR SESIÓN */}
        <div className="border-t border-blue-800 px-3 py-4">
            <div className={`mb-3 rounded-xl border border-white/10 bg-white/10 px-4 py-3 ${colapsado ? "lg:hidden" : ""}`}>
              <p className="truncate text-sm font-bold text-white">
                {usuario?.nombres} {usuario?.apellidos}
              </p>
              <p className="truncate text-xs text-blue-100/70">{usuario?.email}</p>
              <span className="mt-1 inline-block rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-100">
                {usuario?.rol}
              </span>
            </div>
            <div
              title={`${usuario?.nombres} ${usuario?.apellidos} (${usuario?.rol})`}
              className={`mx-auto mb-3 hidden h-10 w-10 items-center justify-center rounded-full bg-blue-400/20 text-sm font-bold uppercase text-blue-100 ${colapsado ? "lg:flex" : ""}`}
            >
              {usuario?.nombres?.charAt(0)}
            </div>

          <button
            type="button"
            onClick={handleLogout}
            title={colapsado ? "Cerrar sesión" : undefined}
            aria-label="Cerrar sesión"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-300 bg-red-50/80 px-3 py-3 text-sm font-bold text-red-600 transition hover:bg-red-600 hover:text-white"
          >
            <svg
              xmlns="http://w3.org"
              className="h-5 w-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            <span className={colapsado ? "lg:hidden" : ""}>Cerrar sesión</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
