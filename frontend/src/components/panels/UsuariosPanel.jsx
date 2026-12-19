import React, { useEffect, useState } from "react";
import Boton from "../Boton";
import SubidorImagen from "../SubidorImagen";
import { apiFetch } from "../../utils/api";
import ModalUsuario from "../../modales/ModalUsuario";
import { useAuth } from "../../context/AuthContext";

const ESTADOS = ["activo", "inactivo", "bloqueado"];

const UsuariosPanel = () => {
    const { usuario: usuarioActual } = useAuth();
    const [usuarios, setUsuarios] = useState([]);
    const [roles, setRoles] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [guardandoId, setGuardandoId] = useState(null);
    const [perfilEditado, setPerfilEditado] = useState(null);
    const [modalCrearAbierto, setModalCrearAbierto] = useState(false);

    const cargarDatos = async () => {
        try {
            setCargando(true);
            const [listaUsuarios, listaRoles] = await Promise.all([
                apiFetch("/usuarios/"),
                apiFetch("/usuarios/roles/lista"),
            ]);
            setUsuarios(listaUsuarios);
            setRoles(listaRoles);
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, []);

    const actualizarUsuario = async (id_usuario, cambios) => {
        setError("");
        setMensaje("");
        try {
            setGuardandoId(id_usuario);
            await apiFetch(`/usuarios/${id_usuario}`, { method: "PATCH", body: cambios });
            setMensaje("Usuario actualizado correctamente.");
            await cargarDatos();
        } catch (err) {
            setError(err.message);
        } finally {
            setGuardandoId(null);
        }
    };

    const abrirEdicionPerfil = (usuario) => {
        setPerfilEditado({
            id_usuario: usuario.id_usuario,
            nombres: usuario.nombres || "",
            apellidos: usuario.apellidos || "",
            telefono: usuario.telefono || "",
            direccion: usuario.direccion || "",
            foto: usuario.foto || null,
        });
        setError("");
        setMensaje("");
    };

    const cambiarCampoPerfil = (evento) => {
        setPerfilEditado((actual) => ({ ...actual, [evento.target.name]: evento.target.value }));
    };

    const guardarPerfilUsuario = async (evento) => {
        evento.preventDefault();
        setError("");
        setMensaje("");
        try {
            setGuardandoId(perfilEditado.id_usuario);
            const actualizado = await apiFetch(`/usuarios/${perfilEditado.id_usuario}`, {
                method: "PATCH",
                body: {
                    nombres: perfilEditado.nombres,
                    apellidos: perfilEditado.apellidos,
                    telefono: perfilEditado.telefono,
                    direccion: perfilEditado.direccion,
                    foto: perfilEditado.foto,
                },
            });
            setUsuarios((actuales) =>
                actuales.map((usuario) => usuario.id_usuario === actualizado.id_usuario ? actualizado : usuario)
            );
            setMensaje("Perfil actualizado correctamente.");
            setPerfilEditado(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setGuardandoId(null);
        }
    };

    const estadoBadge = (estado) => {
        const estilos = {
            activo: "bg-green-100 text-green-700",
            inactivo: "bg-gray-200 text-gray-600",
            bloqueado: "bg-red-100 text-red-700",
        };
        return (
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${estilos[estado] || "bg-gray-100 text-gray-600"}`}>
                {estado}
            </span>
        );
    };

    return (
        <div>
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-900">Usuarios</h2>
                    <p className="text-sm text-gray-500">
                        Asigna roles (admin, empleado, cliente) y controla el estado de cada cuenta.
                    </p>
                </div>
                <Boton
                    variant="primary"
                    className="w-fit"
                    disabled={cargando || roles.length === 0}
                    onClick={() => {
                        setError("");
                        setMensaje("");
                        setModalCrearAbierto(true);
                    }}
                >
                    + Nuevo usuario
                </Boton>
            </div>

            {mensaje && (
                <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                    ✅ {mensaje}
                </div>
            )}
            {error && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                    ⚠️ {error}
                </div>
            )}

            <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left font-bold text-gray-600">Nombre</th>
                            <th className="px-4 py-3 text-left font-bold text-gray-600">Correo</th>
                            <th className="px-4 py-3 text-left font-bold text-gray-600">Documento</th>
                            <th className="px-4 py-3 text-left font-bold text-gray-600">Rol</th>
                            <th className="px-4 py-3 text-left font-bold text-gray-600">Estado</th>
                            <th className="px-4 py-3 text-left font-bold text-gray-600">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {cargando && (
                            <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-500">Cargando usuarios...</td></tr>
                        )}
                        {!cargando && usuarios.length === 0 && (
                            <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-500">No hay usuarios registrados.</td></tr>
                        )}
                        {usuarios.map((u) => {
                            const esUsuarioActual = usuarioActual?.id_usuario === u.id_usuario;
                            return (
                                <tr key={u.id_usuario} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 font-semibold text-gray-800">
                                        {u.nombres} {u.apellidos}
                                        {esUsuarioActual && (
                                            <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                                                Tú
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">{u.email}</td>
                                    <td className="px-4 py-3 text-gray-600">{u.tipo_documento} {u.numero_documento}</td>
                                    <td className="px-4 py-3">
                                        <select
                                            value={u.id_rol}
                                            disabled={esUsuarioActual || guardandoId === u.id_usuario}
                                            onChange={(e) =>
                                                actualizarUsuario(u.id_usuario, { id_rol: Number(e.target.value) })
                                            }
                                            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 disabled:bg-gray-100"
                                        >
                                            {roles.map((rol) => (
                                                <option key={rol.id_rol} value={rol.id_rol}>{rol.nombre}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            {estadoBadge(u.estado)}
                                            <select
                                                value={u.estado}
                                                disabled={esUsuarioActual || guardandoId === u.id_usuario}
                                                onChange={(e) =>
                                                    actualizarUsuario(u.id_usuario, { estado: e.target.value })
                                                }
                                                className="rounded-lg border border-gray-300 px-2 py-1.5 text-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 disabled:bg-gray-100"
                                            >
                                                {ESTADOS.map((estado) => (
                                                    <option key={estado} value={estado}>{estado}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <button
                                            type="button"
                                            onClick={() => abrirEdicionPerfil(u)}
                                            disabled={guardandoId === u.id_usuario}
                                            className="whitespace-nowrap rounded-lg border border-blue-600 px-3 py-1.5 text-xs font-bold text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                                        >
                                            Editar perfil
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="mt-4">
                <Boton variant="secondary" className="w-fit" onClick={cargarDatos}>
                    Actualizar lista
                </Boton>
            </div>

            {perfilEditado && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="editar-perfil-usuario-titulo"
                        className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl"
                    >
                        <h3 id="editar-perfil-usuario-titulo" className="text-xl font-extrabold text-gray-900">
                            Editar perfil de usuario
                        </h3>
                        <p className="mb-5 mt-1 text-sm text-gray-500">
                            Actualiza los datos personales y la foto opcional del usuario.
                        </p>
                        <form onSubmit={guardarPerfilUsuario}>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <label className="text-sm font-bold text-gray-700">
                                    Nombres
                                    <input
                                        name="nombres"
                                        value={perfilEditado.nombres}
                                        onChange={cambiarCampoPerfil}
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
                                        value={perfilEditado.apellidos}
                                        onChange={cambiarCampoPerfil}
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
                                        value={perfilEditado.telefono}
                                        onChange={cambiarCampoPerfil}
                                        maxLength={30}
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal outline-none focus:border-blue-600"
                                    />
                                </label>
                                <label className="text-sm font-bold text-gray-700">
                                    Dirección
                                    <input
                                        name="direccion"
                                        value={perfilEditado.direccion}
                                        onChange={cambiarCampoPerfil}
                                        maxLength={200}
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal outline-none focus:border-blue-600"
                                    />
                                </label>
                            </div>
                            <div className="mt-5">
                                <SubidorImagen
                                    valor={perfilEditado.foto}
                                    onImagenSubida={(foto) => setPerfilEditado((actual) => ({ ...actual, foto }))}
                                    label="Foto de perfil (opcional)"
                                    endpoint="/uploads/perfil"
                                />
                            </div>
                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setPerfilEditado(null)}
                                    disabled={guardandoId === perfilEditado.id_usuario}
                                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={guardandoId === perfilEditado.id_usuario}
                                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {guardandoId === perfilEditado.id_usuario ? "Guardando..." : "Guardar cambios"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {modalCrearAbierto && (
                <ModalUsuario
                    roles={roles}
                    onClose={() => setModalCrearAbierto(false)}
                    onCreado={(nuevoUsuario) => {
                        setUsuarios((actuales) => [nuevoUsuario, ...actuales]);
                        setMensaje("Usuario registrado correctamente.");
                    }}
                />
            )}
        </div>
    );
};

export default UsuariosPanel;
