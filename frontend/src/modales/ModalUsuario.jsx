import React, { useState } from "react";
import Input from "../components/Input";
import Label from "../components/Label";
import Boton from "../components/Boton";
import SubidorImagen from "../components/SubidorImagen";
import { apiFetch } from "../utils/api";
import { REGLAS_PASSWORD_TEXTO, validarPassword } from "../utils/validators";

const LIMITES = {
    nombres: { min: 2, max: 30 },
    apellidos: { min: 2, max: 30 },
    numero_documento: { min: 5, max: 12 },
    direccion: { min: 6, max: 40 },
    telefono: { min: 10, max: 15 },
    email: { min: 5, max: 40 },
    password: { min: 8, max: 50 },
};

const OPCIONALES = ["direccion", "telefono"];

const ModalUsuario = ({ roles, onClose, onCreado }) => {
    const rolInicial = roles.find((rol) => rol.nombre === "cliente") || roles[0];
    const [formData, setFormData] = useState({
        nombres: "",
        apellidos: "",
        tipo_documento: "CC",
        numero_documento: "",
        direccion: "",
        telefono: "",
        email: "",
        password: "",
        id_rol: rolInicial ? String(rolInicial.id_rol) : "",
        foto: null,
    });
    const [errors, setErrors] = useState({});
    const [errorGeneral, setErrorGeneral] = useState("");
    const [loading, setLoading] = useState(false);

    const validateField = (name, value, data = formData) => {
        const text = typeof value === "string" ? value.trim() : value;
        const optional = OPCIONALES.includes(name);

        if (optional && !text) return "";
        if (!text) return "Este campo es obligatorio.";

        const limit = LIMITES[name];
        if (limit && text.length < limit.min) return `Mínimo ${limit.min} caracteres.`;
        if (limit && text.length > limit.max) return `Máximo ${limit.max} caracteres.`;

        if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) {
            return "Ingresa un correo electrónico válido.";
        }
        if (name === "password") {
            return validarPassword(text).mensaje;
        }
        if (name === "id_rol" && !roles.some((rol) => String(rol.id_rol) === String(data.id_rol))) {
            return "Selecciona un rol válido.";
        }
        return "";
    };

    const handleChange = (evento) => {
        const { name, value } = evento.target;
        const esNumerico = ["numero_documento", "telefono"].includes(name);
        if (esNumerico && !/^\d*$/.test(value)) return;
        const newValue = name === "email"
            ? value.toLowerCase()
            : esNumerico
                ? value.slice(0, LIMITES[name].max)
                : value;
        const updated = { ...formData, [name]: newValue };
        setFormData(updated);
        setErrors((previous) => ({
            ...previous,
            [name]: validateField(name, newValue, updated),
        }));
        setErrorGeneral("");
    };

    const validarTodo = () => {
        const newErrors = {};
        Object.entries(formData).forEach(([name, value]) => {
            if (name === "foto") return;
            const error = validateField(name, value, formData);
            if (error) newErrors[name] = error;
        });
        return newErrors;
    };

    const handleSubmit = async (evento) => {
        evento.preventDefault();
        const newErrors = validarTodo();
        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

        const payload = {
            nombres: formData.nombres.trim(),
            apellidos: formData.apellidos.trim(),
            tipo_documento: formData.tipo_documento,
            numero_documento: formData.numero_documento.trim(),
            direccion: formData.direccion.trim() || null,
            telefono: formData.telefono.trim() || null,
            email: formData.email.trim(),
            password: formData.password,
            id_rol: Number(formData.id_rol),
            foto: formData.foto,
        };

        try {
            setLoading(true);
            const nuevoUsuario = await apiFetch("/usuarios/admin", {
                method: "POST",
                body: payload,
            });
            onCreado?.(nuevoUsuario);
            onClose();
        } catch (error) {
            setErrorGeneral(error.message || "No fue posible registrar el usuario.");
        } finally {
            setLoading(false);
        }
    };

    const renderFeedback = (name) => {
        const limite = LIMITES[name];
        return (
            <div className="mt-1 flex min-h-4 items-start justify-between gap-2">
                {errors[name]
                    ? <p className="text-xs font-medium text-red-600" role="alert">{errors[name]}</p>
                    : <span />}
                {limite && (
                    <span className="shrink-0 text-xs text-gray-400" aria-live="polite">
                        {String(formData[name] || "").length}/{limite.max} caracteres
                    </span>
                )}
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 px-4 py-4 backdrop-blur-sm">
            <div className="relative flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-gray-950 via-gray-900 to-blue-900 px-6 py-4">
                    <div>
                        <h2 className="text-xl font-bold text-white">Crear nuevo usuario</h2>
                        <p className="mt-0.5 text-sm text-gray-300">Completa los datos de la cuenta</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Cerrar formulario"
                        className="flex h-9 w-9 items-center justify-center rounded-full text-2xl text-gray-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
                    >
                        ×
                    </button>
                </div>

                <div className="overflow-y-auto px-6 py-5">
                    {errorGeneral && (
                        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
                            ⚠️ {errorGeneral}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} noValidate className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <Input
                                    label="Nombres"
                                    name="nombres"
                                    value={formData.nombres}
                                    onChange={handleChange}
                                    required
                                    minLength={LIMITES.nombres.min}
                                    maxLength={LIMITES.nombres.max}
                                />
                                {renderFeedback("nombres")}
                            </div>
                            <div>
                                <Input
                                    label="Apellidos"
                                    name="apellidos"
                                    value={formData.apellidos}
                                    onChange={handleChange}
                                    required
                                    minLength={LIMITES.apellidos.min}
                                    maxLength={LIMITES.apellidos.max}
                                />
                                {renderFeedback("apellidos")}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <Label htmlFor="tipo_documento" required>Tipo de documento</Label>
                                <select
                                    id="tipo_documento"
                                    name="tipo_documento"
                                    value={formData.tipo_documento}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition hover:border-gray-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                                >
                                    <option value="CC">Cédula de ciudadanía</option>
                                    <option value="CE">Cédula de extranjería</option>
                                    <option value="TI">Tarjeta de identidad</option>
                                    <option value="PASAPORTE">Pasaporte</option>
                                    <option value="NIT">NIT</option>
                                </select>
                            </div>
                            <div>
                                <Input
                                    label="Número de documento"
                                    type="number"
                                    name="numero_documento"
                                    value={formData.numero_documento}
                                    onChange={handleChange}
                                    required
                                    minLength={LIMITES.numero_documento.min}
                                    maxLength={LIMITES.numero_documento.max}
                                />
                                {renderFeedback("numero_documento")}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <Label htmlFor="id_rol" required>Rol</Label>
                                <select
                                    id="id_rol"
                                    name="id_rol"
                                    value={formData.id_rol}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition hover:border-gray-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                                >
                                    {roles.map((rol) => (
                                        <option key={rol.id_rol} value={rol.id_rol}>{rol.nombre}</option>
                                    ))}
                                </select>
                                {renderFeedback("id_rol")}
                            </div>
                            <div>
                                <Input
                                    label="Correo electrónico"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    minLength={LIMITES.email.min}
                                    maxLength={LIMITES.email.max}
                                />
                                {renderFeedback("email")}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <Input
                                    label="Teléfono (opcional)"
                                    type="number"
                                    name="telefono"
                                    value={formData.telefono}
                                    onChange={handleChange}
                                    minLength={LIMITES.telefono.min}
                                    maxLength={LIMITES.telefono.max}
                                />
                                {renderFeedback("telefono")}
                            </div>
                            <div>
                                <Input
                                    label="Dirección (opcional)"
                                    name="direccion"
                                    value={formData.direccion}
                                    onChange={handleChange}
                                    minLength={LIMITES.direccion.min}
                                    maxLength={LIMITES.direccion.max}
                                />
                                {renderFeedback("direccion")}
                            </div>
                        </div>

                        <div>
                            <Input
                                label="Contraseña inicial"
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                minLength={LIMITES.password.min}
                                maxLength={LIMITES.password.max}
                            />
                            <p className="mt-1 text-xs text-gray-500">{REGLAS_PASSWORD_TEXTO}</p>
                            {renderFeedback("password")}
                        </div>

                        <SubidorImagen
                            valor={formData.foto}
                            onImagenSubida={(foto) => setFormData((actual) => ({ ...actual, foto }))}
                            label="Foto de perfil (opcional)"
                            endpoint="/uploads/perfil"
                        />

                        <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                            <Boton type="button" variant="secondary" onClick={onClose} disabled={loading}>
                                Cancelar
                            </Boton>
                            <Boton type="submit" variant="primary" disabled={loading}>
                                {loading ? "Creando..." : "Crear usuario"}
                            </Boton>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ModalUsuario;
