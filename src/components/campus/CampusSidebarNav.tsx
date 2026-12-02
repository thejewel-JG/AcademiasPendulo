import React, { useState } from 'react';
import { useCampus } from '../../context/CampusContext';
import {
  LayoutDashboard,
  BookOpen,
  HelpCircle,
  FileText,
  Bell,
  User,
  LogOut,
  Shield,
  GraduationCap,
  Users,
  FolderTree,
  Menu,
  X,
  ExternalLink,
  Mail,
  Sun,
  Moon,
  ChevronDown,
  ClipboardList,
  DollarSign,
  MessageSquare,
  KeyRound,
} from 'lucide-react';

import { CampusView, UserRole } from '../../types/campus';

export const CampusSidebarNav: React.FC = () => {
  const { currentUser, currentView, navigateTo, logout, campusTheme, toggleCampusTheme, updateUserProfile } = useCampus();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  if (!currentUser) return null;

  const role = currentUser.role;

  // Role switching handler for multi-role users
  const handleSwitchRole = async (targetRole: UserRole, defaultView: CampusView) => {
    updateUserProfile(currentUser.id, { role: targetRole });
    try {
      await fetch('/api/auth/select-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: targetRole === 'ADMINISTRACION' ? 'ADMINISTRADOR' : targetRole })
      });
    } catch (e) {
      console.warn('Role select fetch warning:', e);
    }
    navigateTo(defaultView);
  };

  // Student Nav Items (Section 10)
  const studentNavItems = [
    { view: 'dashboard' as CampusView, label: 'Inicio', icon: LayoutDashboard },
    { view: 'cursos' as CampusView, label: 'Mis Cursos', icon: BookOpen },
    { view: 'mis-matriculas' as CampusView, label: 'Mis Matrículas', icon: FileText },
    { view: 'mis-pagos' as CampusView, label: 'Mis Pagos', icon: DollarSign },
    { view: 'dudas' as CampusView, label: 'Mensajes', icon: MessageSquare },
    { view: 'perfil' as CampusView, label: 'Mi Perfil', icon: User },
    { view: 'seguridad' as CampusView, label: 'Seguridad', icon: KeyRound },
  ];

  // Teacher Nav Items
  const teacherNavItems = [
    { view: 'profesor-dashboard' as CampusView, label: 'Panel Profesor', icon: GraduationCap },
    { view: 'profesor-alumnos' as CampusView, label: 'Mis Alumnos', icon: Users },
    { view: 'profesor-asistencia' as CampusView, label: 'Pase de Lista', icon: ClipboardList },
    { view: 'cursos' as CampusView, label: 'Cursos Asignados', icon: BookOpen },
    { view: 'dudas' as CampusView, label: 'Consultas Alumnos', icon: HelpCircle },
    { view: 'avisos' as CampusView, label: 'Avisos del Curso', icon: Bell },
    { view: 'perfil' as CampusView, label: 'Mi Perfil', icon: User },
  ];

  // Admin Nav Items
  const adminNavItems = [
    { view: 'admin-panel' as CampusView, label: 'Panel Global Admin', icon: Shield },
    { view: 'admin-campanas' as CampusView, label: 'Campañas y promociones', icon: ClipboardList, badge: 'Apertura 0€', highlight: true },
    { view: 'admin-catalogo' as CampusView, label: 'Gestión Cursos y Precios', icon: DollarSign, badge: '33 Cursos', highlight: true },
    { view: 'admin-whatsapp' as CampusView, label: 'Configuración → WhatsApp', icon: MessageSquare, badge: 'WhatsApp', highlight: true },
    { view: 'admin-solicitudes' as CampusView, label: 'Solicitudes y Leads', icon: FileText },
    { view: 'admin-usuarios' as CampusView, label: 'Usuarios e Invitaciones', icon: Users },
    { view: 'admin-correo' as CampusView, label: 'Bandeja de Correo', icon: Mail },
    { view: 'dudas' as CampusView, label: 'Supervisión Dudas', icon: HelpCircle },
    { view: 'secretaria' as CampusView, label: 'Gestión Secretaría', icon: FileText },
    { view: 'avisos' as CampusView, label: 'Gestión Avisos', icon: Bell },
    { view: 'perfil' as CampusView, label: 'Mi Perfil', icon: User },
  ];

  const navItems = role === 'ADMINISTRACION' ? adminNavItems : role === 'PROFESOR' ? teacherNavItems : studentNavItems;

  const handleItemClick = (view: CampusView) => {
    navigateTo(view);
    setMobileDrawerOpen(false);
  };

  return (
    <>
      {/* Mobile Header Top Bar */}
      <div className="lg:hidden bg-zinc-950 border-b border-zinc-800 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
            className="p-2 text-zinc-300 hover:text-white hover:bg-zinc-900 rounded-lg border border-zinc-800"
            aria-label="Abrir menú campus"
          >
            {mobileDrawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div>
            <div className="text-sm font-extrabold text-white tracking-wider font-heading">CAMPUS VIRTUAL</div>
            <div className="text-[10px] text-zinc-400">PÉNDULO • {currentUser.nombre}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleCampusTheme}
            className="p-2 text-amber-400 hover:bg-zinc-900 rounded-lg border border-zinc-800 transition-colors"
            title={campusTheme === 'dark' ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
          >
            {campusTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          </button>

          <button
            onClick={logout}
            className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-900 rounded-lg border border-zinc-800 transition-colors"
            title="Cerrar sesión"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-zinc-950 border-r border-zinc-800 shrink-0 min-h-screen sticky top-0 h-screen">
        {/* Brand Top Header */}
        <div className="p-5 border-b border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-600/10 border border-red-500/30 flex items-center justify-center">
              <Shield className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <div className="text-xs font-black tracking-widest text-white uppercase font-heading">
                CAMPUS VIRTUAL
              </div>
              <div className="text-[11px] text-zinc-400 font-medium">Academias Péndulo</div>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleCampusTheme}
            className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-400 hover:scale-105 transition-all shadow"
            title={campusTheme === 'dark' ? 'Cambiar a Modo Día' : 'Cambiar a Modo Noche'}
          >
            {campusTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          </button>
        </div>

        {/* User Card & Multi-Role Selector */}
        <div className="p-4 mx-3 my-3 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-red-400 shrink-0">
              {currentUser.nombre.charAt(0)}
              {currentUser.apellidos.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-white truncate">
                {currentUser.nombre} {currentUser.apellidos}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-[10px] uppercase tracking-wider font-semibold text-red-400">
                  {currentUser.role}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Role Mode Switcher Buttons */}
          <div className="pt-2 border-t border-zinc-800/80 flex items-center gap-1">
            <button
              onClick={() => handleSwitchRole('ADMINISTRACION', 'admin-panel')}
              className={`flex-1 py-1 px-1.5 text-[9px] font-bold rounded-lg uppercase tracking-wider transition-all ${
                role === 'ADMINISTRACION'
                  ? 'bg-red-600 text-white shadow'
                  : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
              title="Ver Panel de Administración"
            >
              Admin
            </button>
            <button
              onClick={() => handleSwitchRole('PROFESOR', 'profesor-dashboard')}
              className={`flex-1 py-1 px-1.5 text-[9px] font-bold rounded-lg uppercase tracking-wider transition-all ${
                role === 'PROFESOR'
                  ? 'bg-red-600 text-white shadow'
                  : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
              title="Ver Panel de Profesor"
            >
              Profesor
            </button>
            <button
              onClick={() => handleSwitchRole('ALUMNO', 'dashboard')}
              className={`flex-1 py-1 px-1.5 text-[9px] font-bold rounded-lg uppercase tracking-wider transition-all ${
                role === 'ALUMNO'
                  ? 'bg-red-600 text-white shadow'
                  : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
              title="Ver Panel de Alumno"
            >
              Alumno
            </button>
          </div>
        </div>

        {/* Main Navigation Links */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto py-2">
          {navItems.map((item: any) => {
            const IconComponent = item.icon;
            const isActive = currentView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => handleItemClick(item.view)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-red-600 text-white shadow-lg shadow-red-950/40 border border-red-500/30'
                    : item.highlight
                    ? 'text-emerald-400 hover:text-white bg-emerald-950/30 hover:bg-emerald-900/40 border border-emerald-800/50'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <IconComponent className={`w-4 h-4 ${isActive ? 'text-white' : item.highlight ? 'text-emerald-400' : 'text-zinc-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                    isActive ? 'bg-white text-red-600' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-3 border-t border-zinc-800/80 space-y-1">
          <button
            onClick={toggleCampusTheme}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white bg-zinc-900/60 hover:bg-zinc-850 border border-zinc-800 transition-colors"
          >
            <span className="flex items-center gap-2">
              {campusTheme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span>Modo Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-400" />
                  <span>Modo Oscuro</span>
                </>
              )}
            </span>
            <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-zinc-800 font-extrabold text-zinc-400">
              {campusTheme === 'dark' ? 'Oscuro' : 'Claro'}
            </span>
          </button>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              window.location.hash = '';
              window.history.pushState(null, '', '/');
              window.dispatchEvent(new Event('popstate'));
            }}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5" />
              Web Comercial
            </span>
          </a>

          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative w-4/5 max-w-xs bg-zinc-950 border-r border-zinc-800 h-full flex flex-col z-10 p-4">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-red-500" />
                <span className="font-extrabold text-sm text-white font-heading">CAMPUS VIRTUAL</span>
              </div>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 p-3 bg-zinc-900 rounded-xl border border-zinc-800 space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-zinc-800 text-red-400 flex items-center justify-center font-bold text-xs">
                  {currentUser.nombre.charAt(0)}
                </div>
                <div>
                  <div className="text-xs font-bold text-white">{currentUser.nombre}</div>
                  <div className="text-[10px] text-zinc-400 uppercase">{currentUser.role}</div>
                </div>
              </div>

              {/* Mobile Role Switch Buttons */}
              <div className="pt-2 border-t border-zinc-800 flex items-center gap-1">
                <button
                  onClick={() => { handleSwitchRole('ADMINISTRACION', 'admin-panel'); setMobileDrawerOpen(false); }}
                  className="flex-1 py-1 text-[9px] font-bold rounded bg-zinc-800 text-white uppercase"
                >
                  Admin
                </button>
                <button
                  onClick={() => { handleSwitchRole('PROFESOR', 'profesor-dashboard'); setMobileDrawerOpen(false); }}
                  className="flex-1 py-1 text-[9px] font-bold rounded bg-zinc-800 text-white uppercase"
                >
                  Profesor
                </button>
                <button
                  onClick={() => { handleSwitchRole('ALUMNO', 'dashboard'); setMobileDrawerOpen(false); }}
                  className="flex-1 py-1 text-[9px] font-bold rounded bg-zinc-800 text-white uppercase"
                >
                  Alumno
                </button>
              </div>
            </div>

            <nav className="flex-1 space-y-1">
              {navItems.map((item: any) => {
                const IconComponent = item.icon;
                const isActive = currentView === item.view;
                return (
                  <button
                    key={item.view}
                    onClick={() => handleItemClick(item.view)}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-red-600 text-white font-bold'
                        : item.highlight
                        ? 'text-emerald-400 bg-emerald-950/40 border border-emerald-800/50'
                        : 'text-zinc-300 hover:bg-zinc-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <IconComponent className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-zinc-800 space-y-2">
              <button
                onClick={logout}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-red-400 bg-red-950/20 border border-red-900/40"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
