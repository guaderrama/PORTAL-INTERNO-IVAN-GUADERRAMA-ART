import React, { useState, useCallback } from 'react';
import type { PermissionRequest } from '../types';
import { PermissionType, Reason, Compensation } from '../types';
import { PERMISSION_TYPE_OPTIONS, REASON_OPTIONS, COMPENSATION_OPTIONS } from '../constants';

interface PermissionFormProps {
  onSubmit: (data: PermissionRequest) => void;
  isGenerating: boolean;
}

// FIX: Correctly type the memoized InputField component.
const InputField: React.FC<{ label: string; id: string; type?: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; required?: boolean; readOnly?: boolean }> = React.memo(({ label, id, type = 'text', value, onChange, required = true, readOnly = false }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-700">{label}</label>
        <input
            type={type}
            id={id}
            name={id}
            value={value}
            onChange={onChange}
            required={required}
            readOnly={readOnly}
            className="mt-1 block w-full px-3 py-2 bg-white/40 border border-slate-300 rounded-md shadow-sm text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent sm:text-sm read-only:bg-slate-100/50 read-only:cursor-not-allowed"
        />
    </div>
));

// FIX: Correctly type the memoized SelectField component.
const SelectField: React.FC<{ label: string; id: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: string[] }> = React.memo(({ label, id, value, onChange, options }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-700">{label}</label>
        <select
            id={id}
            name={id}
            value={value}
            onChange={onChange}
            required
            className="mt-1 block w-full pl-3 pr-10 py-2 text-slate-900 bg-white/40 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent sm:text-sm rounded-md"
        >
            <option value="" disabled>Seleccione una opción</option>
            {options.map(option => <option key={option} value={option}>{option}</option>)}
        </select>
    </div>
));


export const PermissionForm: React.FC<PermissionFormProps> = ({ onSubmit, isGenerating }) => {
  const [formData, setFormData] = useState<PermissionRequest>({
    firstName: '',
    lastName: '',
    motherLastName: '',
    requestDate: new Date().toISOString().split('T')[0],
    permissionType: PermissionType.FULL_DAYS,
    reason: Reason.PERSONAL,
    compensation: Compensation.WITHOUT_PAY,
    daysCount: 0,
    dates: [],
    arrivalTime: '',
    departureTime: '',
    absenceStartTime: '',
    absenceEndTime: '',
    extraTimeDetails: '',
    additionalNotes: '',
  });

  const [dateToAdd, setDateToAdd] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const updateDates = useCallback((newDates: string[]) => {
    setFormData(prev => ({
        ...prev,
        dates: newDates,
        daysCount: newDates.length,
    }));
  }, []);

  const handleAddDate = useCallback(() => {
    const currentDates = formData.dates || [];
    if (dateToAdd && !currentDates.includes(dateToAdd)) {
        const newDates = [...currentDates, dateToAdd].sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
        updateDates(newDates);
        setDateToAdd('');
    }
  }, [dateToAdd, formData.dates, updateDates]);
  
  const handleAddPeriod = useCallback(() => {
    if (!startDate || !endDate) return;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start > end) {
      alert('La fecha de inicio no puede ser posterior a la fecha de fin.');
      return;
    }

    const newDatesInRange = [];
    const currentDate = new Date(start);
    
    currentDate.setHours(12, 0, 0, 0);
    end.setHours(12, 0, 0, 0);

    while (currentDate <= end) {
      newDatesInRange.push(currentDate.toISOString().slice(0, 10));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    const allDates = [...new Set([...(formData.dates || []), ...newDatesInRange])].sort(
      (a, b) => new Date(a).getTime() - new Date(b).getTime()
    );

    updateDates(allDates);
    setStartDate('');
    setEndDate('');
  }, [startDate, endDate, formData.dates, updateDates]);

  const handleRemoveDate = useCallback((dateToRemove: string) => {
    const currentDates = formData.dates || [];
    const newDates = currentDates.filter(d => d !== dateToRemove);
    updateDates(newDates);
  }, [formData.dates, updateDates]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);
  
  const handlePermissionTypeChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as PermissionType;
    if (value !== PermissionType.FULL_DAYS) {
        updateDates([]);
    }
    setFormData(prev => ({ ...prev, permissionType: value }));
  }, [updateDates]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(formData);
  };
  
  const renderPermissionDetails = () => {
    switch(formData.permissionType) {
        case PermissionType.FULL_DAYS:
            return (
                <>
                    <InputField label="Cantidad de días" id="daysCount" type="number" value={formData.daysCount || 0} onChange={() => {}} readOnly />
                    
                    <div className="mt-4 p-4 bg-black/5 border border-slate-300/50 rounded-lg space-y-4">
                        <h4 className="text-md font-medium text-slate-800">Seleccionar Fechas</h4>
                        
                        {/* Single Date */}
                        <div>
                            <label htmlFor="date-picker" className="block text-sm font-medium text-slate-700">Agregar fecha individual</label>
                            <div className="mt-1 flex rounded-md shadow-sm">
                                <input
                                    type="date"
                                    id="date-picker"
                                    value={dateToAdd}
                                    onChange={(e) => setDateToAdd(e.target.value)}
                                    className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-l-md bg-white/40 border border-slate-300 text-slate-900 focus:ring-amber-500 focus:border-amber-500 sm:text-sm"
                                />
                                <button
                                    type="button"
                                    onClick={handleAddDate}
                                    className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-slate-300 bg-white/50 text-slate-700 text-sm hover:bg-white/70"
                                >
                                    Agregar
                                </button>
                            </div>
                        </div>

                        {/* Date Range */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Agregar período de fechas</label>
                            <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <InputField label="Desde" id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required={false} />
                                <InputField label="Hasta" id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required={false} />
                            </div>
                            <button
                                type="button"
                                onClick={handleAddPeriod}
                                disabled={!startDate || !endDate}
                                className="mt-2 w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:from-amber-300 disabled:to-orange-300 disabled:cursor-not-allowed"
                            >
                                Agregar Período
                            </button>
                        </div>
                    </div>
                    
                    {formData.dates && formData.dates.length > 0 && (
                        <div className="mt-4">
                             <h4 className="text-sm font-medium text-slate-800">Fechas seleccionadas:</h4>
                             <div className="mt-2 flex flex-wrap gap-2">
                                {formData.dates.map(date => (
                                    <span key={date} className="inline-flex items-center py-1 px-2.5 rounded-full text-xs font-medium bg-white/60 text-slate-800">
                                        {new Date(date + 'T12:00:00').toLocaleDateString('es-MX', { year: 'numeric', month: '2-digit', day: '2-digit' })}
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveDate(date)}
                                            className="flex-shrink-0 ml-1.5 h-4 w-4 rounded-full inline-flex items-center justify-center text-slate-500 hover:bg-white/80 hover:text-slate-700 focus:outline-none focus:bg-amber-500 focus:text-white"
                                        >
                                            <span className="sr-only">Quitar fecha</span>
                                            <svg className="h-2 w-2" stroke="currentColor" fill="none" viewBox="0 0 8 8">
                                                <path strokeLinecap="round" strokeWidth="1.5" d="M1 1l6 6m0-6L1 7" />
                                            </svg>
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            );
        case PermissionType.LATE_ARRIVAL:
            return <InputField label="Hora de llegada" id="arrivalTime" type="time" value={formData.arrivalTime || ''} onChange={handleChange} />;
        case PermissionType.EARLY_DEPARTURE:
            return <InputField label="Hora de salida" id="departureTime" type="time" value={formData.departureTime || ''} onChange={handleChange} />;
        case PermissionType.PARTIAL_ABSENCE:
            return (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Desde (hora)" id="absenceStartTime" type="time" value={formData.absenceStartTime || ''} onChange={handleChange} />
                    <InputField label="Hasta (hora)" id="absenceEndTime" type="time" value={formData.absenceEndTime || ''} onChange={handleChange} />
                </div>
            );
        default:
            return null;
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="p-6 bg-white/30 backdrop-blur-lg rounded-xl shadow-lg border border-white/20 space-y-4">
        <h3 className="text-lg leading-6 font-medium text-slate-800">Datos del Colaborador</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InputField label="Nombre(s)" id="firstName" value={formData.firstName} onChange={handleChange} />
            <InputField label="Apellido Paterno" id="lastName" value={formData.lastName} onChange={handleChange} />
            <InputField label="Apellido Materno" id="motherLastName" value={formData.motherLastName} onChange={handleChange} />
        </div>
      </div>
      
      <div className="p-6 bg-white/30 backdrop-blur-lg rounded-xl shadow-lg border border-white/20 space-y-4">
        <h3 className="text-lg leading-6 font-medium text-slate-800">Detalles del Permiso</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Fecha de Solicitud" id="requestDate" type="date" value={formData.requestDate} onChange={handleChange} />
            <SelectField label="Tipo de Permiso" id="permissionType" value={formData.permissionType} onChange={handlePermissionTypeChange} options={PERMISSION_TYPE_OPTIONS} />
        </div>
        {renderPermissionDetails()}
        <SelectField label="Motivo del Permiso" id="reason" value={formData.reason} onChange={handleChange} options={REASON_OPTIONS} />
      </div>

      <div className="p-6 bg-white/30 backdrop-blur-lg rounded-xl shadow-lg border border-white/20 space-y-4">
        <h3 className="text-lg leading-6 font-medium text-slate-800">Forma de Compensación</h3>
        <SelectField label="Método de descuento/pago" id="compensation" value={formData.compensation} onChange={handleChange} options={COMPENSATION_OPTIONS} />
        {formData.compensation === Compensation.EXTRA_TIME && (
            <div>
                <label htmlFor="extraTimeDetails" className="block text-sm font-medium text-slate-700">Desglose de cómo se repondrá el tiempo</label>
                <textarea
                    id="extraTimeDetails"
                    name="extraTimeDetails"
                    rows={4}
                    value={formData.extraTimeDetails || ''}
                    onChange={handleChange}
                    required
                    className="mt-1 block w-full px-3 py-2 bg-white/40 border border-slate-300 rounded-md shadow-sm text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent sm:text-sm"
                    placeholder="Ej: Trabajaré 2 horas extra el Lunes 15 y 2 horas extra el Martes 16."
                />
            </div>
        )}
        <p className="text-xs text-slate-500">La forma de compensación está sujeta a aprobación por la Dirección General.</p>
      </div>

      <div className="p-6 bg-white/30 backdrop-blur-lg rounded-xl shadow-lg border border-white/20 space-y-4">
        <h3 className="text-lg leading-6 font-medium text-slate-800">Notas Adicionales (Opcional)</h3>
        <div>
            <label htmlFor="additionalNotes" className="sr-only">Notas Adicionales</label>
            <textarea
                id="additionalNotes"
                name="additionalNotes"
                rows={4}
                value={formData.additionalNotes || ''}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 bg-white/40 border border-slate-300 rounded-md shadow-sm text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent sm:text-sm"
                placeholder="Agregue cualquier información adicional relevante para su solicitud."
            />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isGenerating}
          className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:from-amber-400 disabled:to-orange-400 disabled:cursor-not-allowed"
        >
          {isGenerating ? 'Generando...' : 'Generar Vista Previa'}
        </button>
      </div>
    </form>
  );
};