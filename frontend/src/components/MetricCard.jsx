import React from 'react';
import { motion } from 'framer-motion';

const MetricCard = ({ title, value, unit, icon: Icon, color, bgColor = 'bg-slate-50', onClick, isSelected }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={onClick ? { scale: 1.03, y: -4 } : { scale: 1.02 }}
            whileTap={onClick ? { scale: 0.98 } : {}}
            onClick={onClick}
            className={`glass-panel p-7 bg-card cursor-pointer group transition-all duration-300 border-light ${isSelected
                    ? 'ring-2 ring-offset-2 ring-blue-500 shadow-lg shadow-blue-500/20'
                    : 'hover:shadow-lg'
                } ${onClick ? 'cursor-pointer' : ''}`}
        >
            {/* Background gradient accent */}
            <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-5 transition-opacity duration-300"
                style={{ background: color }}></div>

            <div className="relative z-10">
                <div className="flex justify-between items-start mb-5">
                    <span className="text-sm font-bold text-secondary uppercase tracking-wider letter-spacing">{title}</span>
                    <motion.div
                        whileHover={{ rotate: 5, scale: 1.1 }}
                        className={`p-3.5 rounded-xl transition-all duration-300 shadow-sm ${bgColor}`}
                        style={{ color: color }}
                    >
                        <Icon size={24} strokeWidth={1.5} />
                    </motion.div>
                </div>

                <div className="flex items-baseline gap-2 mb-5">
                    <span className="text-4xl font-black text-primary leading-none">{value}</span>
                    <span className="text-base font-semibold text-secondary">{unit}</span>
                </div>

                <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-emerald-50 dark:bg-emerald-900/30 w-fit text-emerald-700 dark:text-emerald-400">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-subtle"></div>
                    <span className="text-xs font-bold">Normal</span>
                </div>
            </div>
        </motion.div>
    );
};

export default MetricCard;
