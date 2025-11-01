import React, { useState, useEffect, useMemo } from 'react';
import type { LogEntry } from '../../types';
import { LogType } from '../../types';
import { EMPLOYEES } from '../../checadorConstants';
import { AdminLogTable } from './AdminLogTable';
import { IncidentsReport } from './IncidentsReport';
import { WorkedHoursSummary } from './WorkedHoursSummary';
import { DownloadIcon } from './icons/DownloadIcon';

interface AdminViewProps {
  onExit: () => void;
}

export const AdminView: React.FC<AdminViewProps> = ({ onExit }) => {
  const [allLogs, setAllLogs] = useState<LogEntry[]>([]);
  const [schedules, setSchedules] = useState<{ [key: string]: string }>({});
  const [owedHours, setOwedHours] = useState<{ [key: string]: number }>({});

  const today = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);

  useEffect(() => {
    // Cargar todos los registros
    const storedLogs = localStorage.getItem('all_employee_logs');
    if (storedLogs) {
      setAllLogs(JSON.parse(storedLogs));
    }

    // Cargar horarios
    const storedSchedules = localStorage.getItem('employee_schedules');
    if (storedSchedules) {
      setSchedules(JSON.parse(storedSchedules));
    } else {
        // Inicializar con horarios por defecto
        const defaultSchedules = EMPLOYEES.reduce((acc, emp) => {
            acc[emp.name] = emp.scheduleStartTime;
            return acc;
        }, {} as {[key: string]: string});
        setSchedules(defaultSchedules);
    }

    // Cargar horas pendientes
    const storedOwedHours = localStorage.getItem('employee_owed_hours');
    if (storedOwedHours) {
        setOwedHours(JSON.parse(storedOwedHours));
    }
  }, []);

  const filteredLogs = useMemo(() => {
    const start = new Date(startDate).setHours(0, 0, 0, 0);
    const end = new Date(endDate).setHours(23, 59, 59, 999);
    return allLogs.filter(log => log.timestamp >= start && log.timestamp <= end);
  }, [allLogs, startDate, endDate]);

  const handleDownloadLogs = () => {
    const sortedLogs = [...filteredLogs].sort((a, b) => a.timestamp - b.timestamp);
    const headers = ['Colaborador', 'Tipo', 'Fecha', 'Hora', 'Incidencia', 'Coordenadas'];

    const formatDate = (ts: number) => new Date(ts).toLocaleDateString('es-MX', { year: 'numeric', month: '2-digit', day: '2-digit' });
    const formatTime = (ts: number) => new Date(ts).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    const getIncident = (log: LogEntry): string => {
      if (log.type !== LogType.ENTRADA) return '';
      const scheduleTime = schedules[log.employeeName];
      if (!scheduleTime) return '';

      const logDate = new Date(log.timestamp);
      const [hours, minutes] = scheduleTime.split(':').map(Number);
      
      const scheduleDate = new Date(logDate);
      scheduleDate.setHours(hours, minutes, 0, 0);

      const toleranceDeadline = new Date(scheduleDate.getTime() + 10 * 60 * 1000);
      return logDate > toleranceDeadline ? 'Retardo' : '';
    };

    const csvRows = [headers.join(',')];
    sortedLogs.forEach(log => {
      const incident = getIncident(log);
      const coordinates = log.location ? `${log.location.lat.toFixed(4)}, ${log.location.lon.toFixed(4)}` : 'No disponible';
      
      const row = [
        `"${log.employeeName.replace(/"/g, '""')}"`,
        `"${log.type}"`,
        `"${formatDate(log.timestamp)}"`,
        `"${formatTime(log.timestamp)}"`,
        `"${incident}"`,
        `"${coordinates}"`
      ].join(',');
      csvRows.push(row);
    });

    const csvString = csvRows.join('\n');
    const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `registros_asistencia_${startDate}_a_${endDate}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleScheduleChange = (employeeName: string, time: string) => {
    setSchedules(prev => ({ ...prev, [employeeName]: time }));
  };
  
  const handleOwedHoursChange = (employeeName: string, hours: string) => {
    setOwedHours(prev => ({ ...prev, [employeeName]: parseFloat(hours) || 0 }));
  };

  const saveSchedules = () => {
    localStorage.setItem('employee_schedules', JSON.stringify(schedules));
    alert('Horarios guardados.');
  };

  const saveOwedHours = () => {
    localStorage.setItem('employee_owed_hours', JSON.stringify(owedHours));
    alert('Horas pendientes guardadas.');
  };
  
  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-serif text-3xl font-bold text-slate-900">Panel de Administración</h1>
        <button onClick={onExit} className="text-sm font-medium text-amber-600 hover:underline">Salir de Administración</button>
      </div>

      <div className="space-y-8">
        {/* Filtros y Logs */}
        <div className="p-6 bg-white/30 backdrop-blur-lg rounded-xl shadow-lg border border-white/20">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-slate-800">Registros de Asistencia</h2>
            <button
              onClick={handleDownloadLogs}
              disabled={filteredLogs.length === 0}
              className="inline-flex items-center px-3 py-1 border border-slate-300 text-sm font-medium rounded-md shadow-sm text-slate-700 bg-white/60 hover:bg-white/80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:bg-slate-100/50 disabled:cursor-not-allowed disabled:text-slate-400"
            >
              <DownloadIcon />
              <span className="ml-2">Descargar CSV</span>
            </button>
          </div>
          <div className="flex items-center space-x-4 mb-4">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-slate-700">Desde</label>
              <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white/40 border border-slate-300 rounded-md shadow-sm"/>
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-slate-700">Hasta</label>
              <input type="date" id="endDate" value={endDate} onChange={e => setEndDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white/40 border border-slate-300 rounded-md shadow-sm"/>
            </div>
          </div>
          <AdminLogTable logs={filteredLogs} schedules={schedules} />
        </div>

        {/* Reportes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="p-6 bg-white/30 backdrop-blur-lg rounded-xl shadow-lg border border-white/20">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Resumen de Horas Trabajadas</h2>
            <WorkedHoursSummary logs={filteredLogs} />
          </div>
          <div className="p-6 bg-white/30 backdrop-blur-lg rounded-xl shadow-lg border border-white/20">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Reporte de Incidencias</h2>
            <IncidentsReport logs={filteredLogs} schedules={schedules} />
          </div>
        </div>

        {/* Gestión */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <div className="p-6 bg-white/30 backdrop-blur-lg rounded-xl shadow-lg border border-white/20">
                <h2 className="text-xl font-bold text-slate-800 mb-4">Gestión de Horarios</h2>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                    {EMPLOYEES.map(emp => (
                        <div key={emp.name} className="flex items-center justify-between">
                            <label htmlFor={`schedule-${emp.name}`} className="text-sm text-slate-800">{emp.name}</label>
                            <input type="time" id={`schedule-${emp.name}`} value={schedules[emp.name] || emp.scheduleStartTime} onChange={e => handleScheduleChange(emp.name, e.target.value)} className="px-2 py-1 bg-white/40 border border-slate-300 rounded-md shadow-sm"/>
                        </div>
                    ))}
                </div>
                <button onClick={saveSchedules} className="mt-4 w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700">Guardar Horarios</button>
            </div>
            <div className="p-6 bg-white/30 backdrop-blur-lg rounded-xl shadow-lg border border-white/20">
                <h2 className="text-xl font-bold text-slate-800 mb-4">Gestión de Horas Pendientes</h2>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                    {EMPLOYEES.map(emp => (
                        <div key={emp.name} className="flex items-center justify-between">
                            <label htmlFor={`owed-${emp.name}`} className="text-sm text-slate-800">{emp.name}</label>
                            <input type="number" step="0.5" id={`owed-${emp.name}`} value={owedHours[emp.name] || 0} onChange={e => handleOwedHoursChange(emp.name, e.target.value)} className="w-24 px-2 py-1 bg-white/40 border border-slate-300 rounded-md shadow-sm"/>
                        </div>
                    ))}
                </div>
                <button onClick={saveOwedHours} className="mt-4 w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700">Guardar Horas Pendientes</button>
            </div>
        </div>
      </div>
    </div>
  );
};