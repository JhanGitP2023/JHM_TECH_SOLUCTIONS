import React, { useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import DashboardPanel from "../../components/panels/DashboardPanel";
import UsuariosPanel from "../../components/panels/UsuariosPanel";
import ProductosPanel from "../../components/panels/ProductosPanel";
import ServiciosPanel from "../../components/panels/ServiciosPanel";
import VentasPanel from "../../components/panels/VentasPanel";
import FacturasPanel from "../../components/panels/FacturasPanel";
import PqrPanel from "../../components/panels/PqrPanel";
import ReportesPanel from "../../components/panels/ReportesPanel";
import PerfilPanel from "../../components/panels/PerfilPanel";
import { useAuth } from "../../context/AuthContext";

const TABS = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "perfil", icon: "👤", label: "Mi perfil" },
    { id: "usuarios", icon: "👥", label: "Usuarios" },
    { id: "productos", icon: "📦", label: "Productos" },
    { id: "servicios", icon: "🛠️", label: "Servicios" },
    { id: "ventas", icon: "💰", label: "Ventas" },
    { id: "facturacion", icon: "🧾", label: "Facturas" },
    { id: "pqr", icon: "📝", label: "PQR" },
    { id: "reportes", icon: "📈", label: "Reportes" },
];

const ENTIDADES_REPORTES_ADMIN = ["usuarios", "empleados", "productos", "servicios", "ventas", "facturas"];

const AdminDashboard = () => {
    const { usuario } = useAuth();
    const [tabActiva, setTabActiva] = useState("dashboard");

    return (
        <DashboardLayout
            titulo="Panel de Administrador"
            subtitulo={`Bienvenido, ${usuario?.nombres || ""}`}
            tabs={TABS}
            tabActiva={tabActiva}
            onCambiarTab={setTabActiva}
        >
            {tabActiva === "dashboard" && <DashboardPanel esAdmin />}
            {tabActiva === "perfil" && <PerfilPanel />}
            {tabActiva === "usuarios" && <UsuariosPanel />}
            {tabActiva === "productos" && <ProductosPanel puedeEliminar />}
            {tabActiva === "servicios" && <ServiciosPanel puedeEliminar />}
            {tabActiva === "ventas" && <VentasPanel />}
            {tabActiva === "facturacion" && <FacturasPanel puedeCrear={false} />}
            {tabActiva === "pqr" && <PqrPanel />}
            {tabActiva === "reportes" && <ReportesPanel entidadesPermitidas={ENTIDADES_REPORTES_ADMIN} />}
        </DashboardLayout>
    );
};

export default AdminDashboard;
