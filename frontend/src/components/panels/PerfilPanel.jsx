import React, { useEffect, useState } from "react";
import SubidorImagen from "../SubidorImagen";
import { useAuth } from "../../context/AuthContext";
import { apiFetch, resolverUrlArchivo } from "../../utils/api";

const ETIQUETAS_ROL = {
    admin: "Administrador",
    empleado: "Empleado",
    cliente: "Cliente",
};

const PerfilPanel = () => {
    const { usuario, actualizarUsuario } = useAuth();
    const [perfil, setPerfil] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [editando, setEditando] = useState(false);
    const [formulario, setFormulario] = useState({});

    useEffect(() => {
        let activo = true;
        apiFetch("/usuarios/me")
            .then((data) => {
                if (activo) setPerfil(data);
            })
            .catch((err) => {
                if (activo) setError(err.message);
            })
            .finally(() => {
                if (activo) setCargando(false);
            });
        return () => {
            activo = false;
        };
    }, []);

    const iniciarEdicion = () => {
        setFormulario({
            nombres: perfil.nombres || "",
            apellidos: perfil.apellidos || "",
            telefono: perfil.telefono || "",
            direccion: perfil.direccion || "",
            foto: perfil.foto || null,
        });
        setError("");
        setMensaje("");
        setEditando(true);
    };

    const cambiarCampo = (evento) => {
        setFormulario((actual) => ({ ...actual, [evento.target.name]: evento.target.value }));
    };

    const guardarPerfil = async (evento) => {
        evento.preventDefault();
        setError("");
        setMensaje("");
        try {
            setGuardando(true);
            const actualizado = await apiFetch("/usuarios/me", {
                method: "PATCH",
                body: formulario,
            });
            setPerfil(actualizado);
            actualizarUsuario({
                nombres: actualizado.nombres,
                apellidos: actualizado.apellidos,
                foto: actualizado.foto,
            });
            setEditando(false);
            setMensaje("Tu perfil se actualizó correctamente.");
        } catch (err) {
            setError(err.message);
        } finally {
            setGuardando(false);
        }
    };

    if (cargando) {
        return <p className="text-gray-500" role="status">Cargando perfil...</p>;
    }

    if (!perfil) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
                ⚠️ {error || "No se encontró información del perfil."}
            </div>
        );
    }

    const nombres = [perfil.nombres, perfil.apellidos].filter(Boolean);
    const iniciales = nombres.map((nombre) => nombre.charAt(0)).join("").slice(0, 2).toUpperCase() || "U";
    const rol = perfil.rol?.nombre || usuario?.rol;
    const fechaRegistro = perfil.fecha_registro
        ? new Date(perfil.fecha_registro).toLocaleDateString("es-CO", {
            year: "numeric",
            month: "long",
            day: "numeric",
        })
        : "No disponible";
    const fotoUrl = resolverUrlArchivo(perfil.foto);

    return (
        <section>
            <div className="mb-6">
                <h2 className="text-2xl font-extrabold text-gray-900">Mi perfil</h2>
                <p className="mt-1 text-sm text-gray-500">Consulta y actualiza tu información personal.</p>
            </div>

            {mensaje && (
                <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700" role="status">
                    ✅ {mensaje}
                </div>
            )}
            {error && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
                    ⚠️ {error}
                </div>
            )}

            <div className="max-w-3xl rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-5 flex items-center gap-4 border-b border-gray-100 pb-5">
                    {fotoUrl ? (
                        <img src={fotoUrl} alt={`Foto de ${nombres.join(" ")}`} className="h-14 w-14 shrink-0 rounded-full object-cover" />
                    ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-extrabold text-blue-700">
                            {iniciales}
                        </div>
                    )}
                    <div className="min-w-0">
                        <h3 className="truncate text-lg font-bold text-gray-900">{nombres.join(" ") || "Usuario"}</h3>
                        <p className="truncate text-sm text-gray-500">{perfil.email}</p>
                    </div>
                </div>

                {editando ? (
                    <form onSubmit={guardarPerfil}>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className="text-sm font-bold text-gray-700">
                                Nombres
                                <input
                                    name="nombres"
                                    value={formulario.nombres}
                                    onChange={cambiarCampo}
                                    required
                                    minLength={2}
                                    maxLength={100}
                                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal outline-none focus:border-blue-600"
                                />
                            </label>
                            <label className="text-sm font-bold text-gray-700">
                                Apellidos
                                <input
                                    name="apellidos"
                                    value={formulario.apellidos}
                                    onChange={cambiarCampo}
                                    required
                                    minLength={2}
                                    maxLength={100}
                                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal outline-none focus:border-blue-600"
                                />
                            </label>
                            <label className="text-sm font-bold text-gray-700">
                                Teléfono
                                <input
                                    name="telefono"
                                    value={formulario.telefono}
                                    onChange={cambiarCampo}
                                    maxLength={30}
                                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal outline-none focus:border-blue-600"
                                />
                            </label>
                            <label className="text-sm font-bold text-gray-700">
                                Dirección
                                <input
                                    name="direccion"
                                    value={formulario.direccion}
                                    onChange={cambiarCampo}
                                    maxLength={200}
                                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal outline-none focus:border-blue-600"
                                />
                            </label>
                        </div>
                        <div className="mt-5">
                            <SubidorImagen
                                valor={formulario.foto}
                                onImagenSubida={(foto) => setFormulario((actual) => ({ ...actual, foto }))}
                                label="Foto de perfil (opcional)"
                                endpoint="/uploads/perfil"
                            />
                        </div>
                        <div className="mt-6 flex flex-wrap justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setEditando(false)}
                                disabled={guardando}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={guardando}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {guardando ? "Guardando..." : "Guardar cambios"}
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                        <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                            <div className="border-b border-gray-100 py-3">
                                <dt className="text-xs font-bold uppercase tracking-wide text-gray-500">Documento</dt>
                                <dd className="mt-1 text-sm text-gray-800">
                                    {[perfil.tipo_documento, perfil.numero_documento].filter(Boolean).join(" ") || "No registrado"}
                                </dd>
                            </div>
                            <div className="border-b border-gray-100 py-3">
                                <dt className="text-xs font-bold uppercase tracking-wide text-gray-500">Teléfono</dt>
                                <dd className="mt-1 text-sm text-gray-800">{perfil.telefono || "No registrado"}</dd>
                            </div>
                            <div className="border-b border-gray-100 py-3">
                                <dt className="text-xs font-bold uppercase tracking-wide text-gray-500">Dirección</dt>
                                <dd className="mt-1 text-sm text-gray-800">{perfil.direccion || "No registrada"}</dd>
                            </div>
                            <div className="border-b border-gray-100 py-3">
                                <dt className="text-xs font-bold uppercase tracking-wide text-gray-500">Rol</dt>
                                <dd className="mt-1 text-sm capitalize text-gray-800">
                                    {ETIQUETAS_ROL[rol] || rol || "No disponible"}
                                </dd>
                            </div>
                            <div className="py-3">
                                <dt className="text-xs font-bold uppercase tracking-wide text-gray-500">Estado de la cuenta</dt>
                                <dd className="mt-1 text-sm capitalize text-gray-800">{perfil.estado || "No disponible"}</dd>
                            </div>
                            <div className="py-3">
                                <dt className="text-xs font-bold uppercase tracking-wide text-gray-500">Fecha de registro</dt>
                                <dd className="mt-1 text-sm capitalize text-gray-800">{fechaRegistro}</dd>
                            </div>
                        </dl>
                        <div className="mt-5 flex justify-end">
                            <button
                                type="button"
                                onClick={iniciarEdicion}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
                            >
                                Editar perfil
                            </button>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
};

export default PerfilPanel;
