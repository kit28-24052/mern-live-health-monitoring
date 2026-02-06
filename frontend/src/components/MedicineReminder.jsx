import React, { useState, useEffect } from 'react';
import { Pill, Plus, Trash2, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MedicineReminder = () => {
    const [reminders, setReminders] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        medicineName: '',
        dosage: '',
        frequency: 'once-daily',
        times: ['08:00'],
        notes: '',
        isActive: true
    });

    // Load reminders from localStorage on mount
    useEffect(() => {
        const savedReminders = localStorage.getItem('medicineReminders');
        if (savedReminders) {
            try {
                setReminders(JSON.parse(savedReminders));
            } catch (error) {
                console.error('Error loading reminders:', error);
            }
        }
    }, []);

    // Save reminders to localStorage whenever they change
    useEffect(() => {
        localStorage.setItem('medicineReminders', JSON.stringify(reminders));
    }, [reminders]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleTimeChange = (index, value) => {
        const newTimes = [...formData.times];
        newTimes[index] = value;
        setFormData(prev => ({
            ...prev,
            times: newTimes
        }));
    };

    const addTimeSlot = () => {
        setFormData(prev => ({
            ...prev,
            times: [...prev.times, '12:00']
        }));
    };

    const removeTimeSlot = (index) => {
        if (formData.times.length > 1) {
            setFormData(prev => ({
                ...prev,
                times: prev.times.filter((_, i) => i !== index)
            }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (!formData.medicineName.trim()) {
            alert('Please enter medicine name');
            return;
        }

        const newReminder = {
            id: Date.now(),
            ...formData,
            createdAt: new Date().toISOString(),
            lastTaken: null
        };

        setReminders(prev => [...prev, newReminder]);
        setFormData({
            medicineName: '',
            dosage: '',
            frequency: 'once-daily',
            times: ['08:00'],
            notes: '',
            isActive: true
        });
        setShowForm(false);
    };

    const deleteReminder = (id) => {
        setReminders(prev => prev.filter(reminder => reminder.id !== id));
    };

    const toggleReminder = (id) => {
        setReminders(prev =>
            prev.map(reminder =>
                reminder.id === id
                    ? { ...reminder, isActive: !reminder.isActive }
                    : reminder
            )
        );
    };

    const markAsTaken = (id) => {
        setReminders(prev =>
            prev.map(reminder =>
                reminder.id === id
                    ? { ...reminder, lastTaken: new Date().toISOString() }
                    : reminder
            )
        );
    };

    const getNextDueTime = (times) => {
        const now = new Date();
        const currentHour = now.getHours().toString().padStart(2, '0');
        const currentMinute = now.getMinutes().toString().padStart(2, '0');
        const currentTime = `${currentHour}:${currentMinute}`;

        const upcomingTimes = times.filter(time => time > currentTime);
        return upcomingTimes.length > 0 ? upcomingTimes[0] : times[0];
    };

    const frequencyLabels = {
        'once-daily': 'Once daily',
        'twice-daily': 'Twice daily',
        'thrice-daily': 'Three times daily',
        'every-6-hours': 'Every 6 hours',
        'every-8-hours': 'Every 8 hours',
        'every-12-hours': 'Every 12 hours',
        'as-needed': 'As needed'
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between"
            >
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-gradient-to-br from-rose-500 to-pink-500 rounded-xl shadow-lg">
                        <Pill size={28} className="text-white" />
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Medicine Reminders</h2>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                    <Plus size={20} />
                    Add Reminder
                </motion.button>
            </motion.div>

            {/* Form */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="glass-panel p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200/60"
                    >
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Add New Medicine Reminder</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Medicine Name */}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Medicine Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="medicineName"
                                        value={formData.medicineName}
                                        onChange={handleInputChange}
                                        placeholder="e.g., Aspirin, Vitamin D"
                                        className="w-full px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                                    />
                                </div>

                                {/* Dosage */}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Dosage
                                    </label>
                                    <input
                                        type="text"
                                        name="dosage"
                                        value={formData.dosage}
                                        onChange={handleInputChange}
                                        placeholder="e.g., 500mg, 2 tablets"
                                        className="w-full px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                                    />
                                </div>
                            </div>

                            {/* Frequency */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Frequency
                                </label>
                                <select
                                    name="frequency"
                                    value={formData.frequency}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                                >
                                    {Object.entries(frequencyLabels).map(([key, label]) => (
                                        <option key={key} value={key}>{label}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Time Slots */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-3">
                                    Reminder Times
                                </label>
                                <div className="space-y-2">
                                    {formData.times.map((time, index) => (
                                        <div key={index} className="flex gap-2">
                                            <input
                                                type="time"
                                                value={time}
                                                onChange={(e) => handleTimeChange(index, e.target.value)}
                                                className="flex-1 px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                                            />
                                            {formData.times.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeTimeSlot(index)}
                                                    className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    onClick={addTimeSlot}
                                    className="mt-2 px-4 py-2 text-sm bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-semibold"
                                >
                                    + Add Another Time
                                </button>
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Notes (Optional)
                                </label>
                                <textarea
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Take with food, avoid milk"
                                    rows="3"
                                    className="w-full px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                                />
                            </div>

                            {/* Form Actions */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                                >
                                    Save Reminder
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-300 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Reminders List */}
            <div className="space-y-4">
                {reminders.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="glass-panel p-8 text-center bg-slate-50 border-slate-200/60"
                    >
                        <div className="p-4 bg-slate-100 rounded-full w-fit mx-auto mb-4">
                            <Pill size={32} className="text-slate-400" />
                        </div>
                        <p className="text-slate-600 font-medium">No medicine reminders yet</p>
                        <p className="text-slate-500 text-sm mt-1">Add your first reminder to get started</p>
                    </motion.div>
                ) : (
                    <AnimatePresence>
                        {reminders.map((reminder, index) => (
                            <motion.div
                                key={reminder.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -100 }}
                                transition={{ delay: index * 0.05 }}
                                className={`glass-panel p-6 border-2 transition-all ${
                                    reminder.isActive
                                        ? 'bg-gradient-to-r from-rose-50 to-pink-50 border-rose-200/60'
                                        : 'bg-gradient-to-r from-slate-50 to-slate-100 border-slate-200/60 opacity-60'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    {/* Medicine Info */}
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className={`p-3 rounded-lg ${
                                                reminder.isActive
                                                    ? 'bg-rose-100'
                                                    : 'bg-slate-200'
                                            }`}>
                                                <Pill size={20} className={
                                                    reminder.isActive
                                                        ? 'text-rose-600'
                                                        : 'text-slate-600'
                                                } />
                                            </div>
                                            <div>
                                                <h4 className={`text-lg font-bold ${
                                                    reminder.isActive
                                                        ? 'text-slate-900'
                                                        : 'text-slate-600'
                                                }`}>
                                                    {reminder.medicineName}
                                                </h4>
                                                <p className={`text-sm ${
                                                    reminder.isActive
                                                        ? 'text-slate-600'
                                                        : 'text-slate-500'
                                                }`}>
                                                    {reminder.dosage && `${reminder.dosage} • `}
                                                    {frequencyLabels[reminder.frequency]}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Times and Notes */}
                                        <div className="space-y-2 ml-11">
                                            <div className="flex items-center gap-2 text-sm text-slate-700">
                                                <Clock size={16} />
                                                <span className="font-semibold">Times:</span>
                                                <span>{reminder.times.join(', ')}</span>
                                            </div>
                                            {reminder.notes && (
                                                <p className="text-sm text-slate-600 italic">
                                                    📝 {reminder.notes}
                                                </p>
                                            )}
                                            {reminder.lastTaken && (
                                                <div className="flex items-center gap-2 text-sm text-emerald-700">
                                                    <CheckCircle2 size={16} />
                                                    Last taken: {new Date(reminder.lastTaken).toLocaleTimeString()}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-col gap-2 flex-shrink-0">
                                        <motion.button
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => markAsTaken(reminder.id)}
                                            disabled={!reminder.isActive}
                                            className="px-3 py-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-sm"
                                        >
                                            ✓ Taken
                                        </motion.button>
                                        <motion.button
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => toggleReminder(reminder.id)}
                                            className={`px-3 py-2 rounded-lg transition-colors font-semibold text-sm ${
                                                reminder.isActive
                                                    ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                                                    : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                            }`}
                                        >
                                            {reminder.isActive ? 'Pause' : 'Resume'}
                                        </motion.button>
                                        <motion.button
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => deleteReminder(reminder.id)}
                                            className="px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors font-semibold text-sm"
                                        >
                                            <Trash2 size={16} />
                                        </motion.button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </div>

            {/* Disclaimer */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-panel p-4 bg-amber-50 border-amber-200/60 flex gap-3"
            >
                <AlertCircle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800">
                    <strong>Note:</strong> This is a reminder tool for organizational purposes only. Consult your healthcare provider about medication schedules and dosages.
                </p>
            </motion.div>
        </div>
    );
};

export default MedicineReminder;
