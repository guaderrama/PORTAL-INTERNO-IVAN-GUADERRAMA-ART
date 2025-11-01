import React, { useState } from 'react';

// Componentes de íconos definidos localmente para simplicidad y sin dependencias externas
const ChevronDownIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${className}`} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const DocumentTextIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

const CollectionIcon: React.FC<{className?: string}> = ({ className }) => (
     <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
);

const ClockIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);


interface SidebarProps {
  setView: (view: string) => void;
  currentView: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ setView, currentView }) => {
  const [openSection, setOpenSection] = useState<string>('rh');

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? '' : section);
  };
  
  const NavLink: React.FC<{ view: string; label: string; }> = ({ view, label }) => (
    <li className="mt-1">
      <a
        href="#"
        onClick={(e) => { e.preventDefault(); setView(view); }}
        className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150 ${
          currentView === view
            ? 'bg-amber-800 text-white'
            : 'text-amber-100 hover:bg-amber-900/50 hover:text-white'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current mr-3"></span>
        <span>{label}</span>
      </a>
    </li>
  );
  
  const Section: React.FC<{ sectionKey: string; title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ sectionKey, title, icon, children }) => {
     const isOpen = openSection === sectionKey;
     return (
        <div>
            <button
                onClick={() => toggleSection(sectionKey)}
                className="w-full group flex items-center px-2 py-2 text-left text-base font-medium rounded-md text-amber-100 hover:bg-amber-900/50 hover:text-white focus:outline-none transition-colors duration-150"
            >
                {icon}
                <span className="ml-3 flex-1">{title}</span>
                <ChevronDownIcon className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="mt-1 space-y-1 pl-5 animate-fade-in-down">
                    {children}
                </div>
            )}
        </div>
     );
  };


  return (
    <div className="flex-shrink-0 w-64 bg-[#4A3728] text-white flex flex-col shadow-2xl z-10">
      <div className="flex items-center justify-center h-16 flex-shrink-0 px-4 border-b border-amber-900/50">
        <h1 className="font-serif text-2xl text-amber-50">Portal Interno</h1>
      </div>
      <div className="flex-1 flex flex-col overflow-y-auto">
        <nav className="flex-1 px-2 py-4 space-y-4">
          <Section sectionKey="rh" title="Recursos Humanos" icon={<CollectionIcon />}>
             <NavLink
                view="rh/permission-generator"
                label="Permiso Laboral"
              />
              <NavLink
                view="rh/vacation-slip"
                label="Papeleta de vacaciones"
              />
              <NavLink
                view="rh/loan-request"
                label="Solicitud de Préstamo"
              />
          </Section>
          <Section sectionKey="requisitions" title="Requisiciones" icon={<DocumentTextIcon />}>
              <li className="mt-1">
                <a
                  href="#"
                  onClick={(e) => { e.preventDefault(); setView('requisitions'); }}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150 ${
                    currentView === 'requisitions'
                      ? 'bg-amber-800 text-white'
                      : 'text-amber-100 hover:bg-amber-900/50 hover:text-white'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current mr-3"></span>
                  <span>Próximamente...</span>
                </a>
              </li>
          </Section>
          <Section sectionKey="checador" title="Checador" icon={<ClockIcon />}>
            <NavLink
              view="checador"
              label="Registro de Asistencia"
            />
          </Section>
        </nav>
      </div>
    </div>
  );
};