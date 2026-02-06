import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart } from 'lucide-react';
import RoutineChecklist from './RoutineChecklist';
import { motion } from 'framer-motion';

const DailyRoutine = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-5 md:p-8 text-slate-900 font-sans">
            {/* Header */}
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-10"
            >
                <div className="flex items-center gap-4 mb-6">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/')}
                        className="p-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 transition-all shadow-sm hover:shadow-md"
                    >
                        <ArrowLeft size={22} />
                    </motion.button>

                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2.5 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-lg">
                                <Heart size={24} className="text-white" />
                            </div>
                            <h1 className="text-3xl md:text-4xl font-black text-slate-900">
                                Daily Routine
                            </h1>
                        </div>
                        <p className="text-slate-500 font-medium text-sm md:text-base">Stay consistent with your health goals</p>
                    </div>
                </div>
            </motion.header>

            {/* Main Content */}
            <div className="max-w-3xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass-panel p-8 bg-white"
                >
                    <RoutineChecklist />
                </motion.div>
            </div>
        </div>
    );
};

export default DailyRoutine;
