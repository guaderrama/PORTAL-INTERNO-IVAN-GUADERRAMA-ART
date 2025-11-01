import React from 'react';
import { CurrentTime } from './CurrentTime';

interface HeaderProps {
    onAdminClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onAdminClick }) => {
    return (
        <header className="flex justify-between items-start mb-8 border-b pb-4 border-slate-300/80">
            <div>
                <h1 className="font-serif text-4xl font-bold text-slate-900">Registro de Asistencia</h1>
                <p className="mt-2 text-lg text-slate-700">IVAN GUADERRAMA ART</p>
                 <button 
                    onClick={onAdminClick} 
                    className="mt-2 text-xs font-semibold text-white bg-slate-700 hover:bg-slate-800 px-3 py-1 rounded-full shadow transition-colors"
                 >
                    Modo Administrador
                 </button>
            </div>
            <CurrentTime />
        </header>
    );
};
