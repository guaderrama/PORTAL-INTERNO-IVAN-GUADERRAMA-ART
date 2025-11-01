import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { PermissionGeneratorPage } from './components/PermissionGeneratorPage';
import { RequisitionsPage } from './components/RequisitionsPage';
import { VacationSlipPage } from './components/VacationSlipPage';
import { LoanRequestPage } from './components/LoanRequestPage';
import { ChecadorPage } from './components/checador/ChecadorPage';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('rh/permission-generator');

  const renderView = () => {
    // Enrutamiento simple basado en el string de la vista
    const [mainView] = currentView.split('/');
    
    switch (mainView) {
      case 'rh':
        if (currentView === 'rh/permission-generator') {
            return <PermissionGeneratorPage />;
        }
        if (currentView === 'rh/vacation-slip') {
            return <VacationSlipPage />;
        }
        if (currentView === 'rh/loan-request') {
            return <LoanRequestPage />;
        }
        // Futuras vistas de RH podrían ir aquí
        return <div className="p-8 text-center"><p>Seleccione una herramienta de Recursos Humanos.</p></div>;
      case 'requisitions':
         // Por ahora, solo hay una vista posible en requisiciones
        return <RequisitionsPage />;
      case 'checador':
        return <ChecadorPage />;
      default:
        // Vista por defecto si ninguna coincide
        return <PermissionGeneratorPage />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      <Sidebar setView={setCurrentView} currentView={currentView} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
           {/* El fondo degradado se aplica desde el body, así que se verá aquí */}
           {renderView()}
        </main>
      </div>
    </div>
  );
};

export default App;