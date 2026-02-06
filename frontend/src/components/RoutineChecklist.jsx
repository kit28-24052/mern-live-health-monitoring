import React, { useState, useEffect } from 'react';
import { Pill, Droplets, Footprints, Moon, Sun, Check } from 'lucide-react';
import { motion } from 'framer-motion';

const RoutineChecklist = () => {
    const defaultTasks = [
        { id: 'meds_morning', text: 'Morning Medication', icon: Sun, color: 'text-yellow-500', bgColor: 'bg-yellow-50', time: '8:00 AM' },
        { id: 'water_target', text: 'Drink 2L Water', icon: Droplets, color: 'text-blue-500', bgColor: 'bg-blue-50', time: 'All Day' },
        { id: 'walk_daily', text: '30 min Walk', icon: Footprints, color: 'text-green-500', bgColor: 'bg-green-50', time: '5:00 PM' },
        { id: 'meds_night', text: 'Evening Medication', icon: Moon, color: 'text-indigo-500', bgColor: 'bg-indigo-50', time: '9:00 PM' }
    ];

    const [checkedItems, setCheckedItems] = useState({});

    // Load from local storage and check date reset
    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem('routine_checklist') || '{}');
        const savedDate = localStorage.getItem('routine_date');
        const today = new Date().toDateString();

        if (savedDate !== today) {
            // Reset if new day
            setCheckedItems({});
            localStorage.setItem('routine_date', today);
        } else {
            setCheckedItems(saved);
        }
    }, []);

    const toggleCheck = (id) => {
        const newChecked = { ...checkedItems, [id]: !checkedItems[id] };
        setCheckedItems(newChecked);
        localStorage.setItem('routine_checklist', JSON.stringify(newChecked));
    };

    const progress = Object.values(checkedItems).filter(Boolean).length;
    const total = defaultTasks.length;
    const percentage = Math.round((progress / total) * 100);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full"
        >
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-3">
                    <div className="p-2.5 bg-purple-100 rounded-lg">
                        <Pill className="text-purple-600" size={24} />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900">Daily Tasks & Medications</h3>
                </div>
                <p className="text-slate-500 text-sm">Complete these tasks daily to maintain your health</p>
            </div>

            {/* Progress Section */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mb-8 p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200/50"
            >
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <p className="text-slate-600 font-semibold text-sm">Today's Progress</p>
                        <p className="text-3xl font-black text-slate-900 mt-1">{progress}/{total} tasks</p>
                    </div>
                    <div className="text-right">
                        <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                            {percentage}%
                        </p>
                    </div>
                </div>

                <div className="h-3 bg-white rounded-full overflow-hidden shadow-sm">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-lg shadow-purple-500/40"
                    ></motion.div>
                </div>

                {percentage === 100 && (
                    <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mt-4 text-sm font-bold text-purple-700"
                    >
                        🎉 Excellent! All tasks completed for today!
                    </motion.p>
                )}
            </motion.div>

            {/* Tasks List */}
            <div className="space-y-4">
                {defaultTasks.map((task, index) => {
                    const IconComponent = task.icon;
                    const isChecked = checkedItems[task.id];

                    return (
                        <motion.div
                            key={task.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            onClick={() => toggleCheck(task.id)}
                            whileHover={{ scale: 1.02, y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            className={`p-5 rounded-xl border-2 transition-all cursor-pointer group ${
                                isChecked
                                    ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300 shadow-md'
                                    : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-md'
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4 flex-1">
                                    {/* Icon */}
                                    <motion.div
                                        initial={{ scale: 1 }}
                                        whileHover={{ scale: 1.1, rotate: 5 }}
                                        className={`p-3.5 rounded-lg transition-all ${
                                            isChecked ? 'bg-green-100' : task.bgColor
                                        }`}
                                    >
                                        <IconComponent
                                            size={22}
                                            className={isChecked ? 'text-green-600' : task.color}
                                        />
                                    </motion.div>

                                    {/* Task Info */}
                                    <div className="flex-1">
                                        <h4 className={`font-bold text-base transition-all ${
                                            isChecked
                                                ? 'text-green-700 line-through opacity-70'
                                                : 'text-slate-900'
                                        }`}>
                                            {task.text}
                                        </h4>
                                        <span className="text-xs font-semibold text-slate-500 mt-1 block">
                                            ⏰ {task.time}
                                        </span>
                                    </div>
                                </div>

                                {/* Checkbox */}
                                <motion.div
                                    initial={{ scale: 0.8 }}
                                    animate={{ scale: 1 }}
                                    className={`flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                                        isChecked
                                            ? 'bg-green-500 border-green-500 shadow-lg shadow-green-500/30'
                                            : 'border-slate-300 group-hover:border-slate-400'
                                    }`}
                                >
                                    {isChecked && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: 'spring', stiffness: 200 }}
                                        >
                                            <Check size={18} className="text-white" strokeWidth={3} />
                                        </motion.div>
                                    )}
                                </motion.div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Motivational Footer */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-8 p-5 bg-blue-50 rounded-xl border border-blue-200/50 text-center"
            >
                <p className="text-sm font-semibold text-blue-900">
                    💪 Consistency is key to good health. Keep up your routine every day!
                </p>
            </motion.div>
        </motion.div>
    );
};

export default RoutineChecklist;
