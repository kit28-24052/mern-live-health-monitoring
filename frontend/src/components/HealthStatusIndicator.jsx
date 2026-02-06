import React, { useMemo } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { evaluateHealthStatus, calculateHealthScore, getStatusColors } from '../utils/healthAdvisory';

const HealthStatusIndicator = ({ data }) => {
    const { status, alerts } = useMemo(() => {
        if (!data) return { status: 'Normal', alerts: [] };
        return evaluateHealthStatus({
            heartRate: data.heartRate,
            oxygenLevel: data.oxygenLevel,
            temperature: data.temperature
        });
    }, [data]);

    const healthScore = useMemo(() => {
        if (!data) return 100;
        return calculateHealthScore({
            heartRate: data.heartRate,
            oxygenLevel: data.oxygenLevel,
            temperature: data.temperature
        });
    }, [data]);

    const statusColors = getStatusColors(status);
    const alertCount = alerts.length;
    const criticalCount = alerts.filter(a => a.severity === 'critical').length;
    const warningCount = alerts.filter(a => a.severity === 'warning').length;

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0, y: -20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, scale: 0.95 },
        visible: { opacity: 1, scale: 1 }
    };

    const pulseVariants = {
        pulse: {
            boxShadow: [
                `0 0 0 0 rgba(239, 68, 68, 0.7)`,
                `0 0 0 10px rgba(239, 68, 68, 0)`
            ]
        }
    };

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
        >
            {/* Main Status Card */}
            <motion.div
                variants={itemVariants}
                className={`glass-panel p-8 rounded-2xl border-2 transition-all duration-300 ${statusColors.bgColor} ${statusColors.borderColor}`}
            >
                <div className="flex items-center justify-between mb-6">
                    {/* Status Info */}
                    <div className="flex-1">
                        <div className="flex items-center gap-4 mb-4">
                            {status === 'Critical' ? (
                                <motion.div
                                    variants={pulseVariants}
                                    animate="pulse"
                                    className="p-4 bg-red-500 rounded-full shadow-lg"
                                >
                                    <AlertTriangle size={32} className="text-white" />
                                </motion.div>
                            ) : status === 'Warning' ? (
                                <div className="p-4 bg-amber-500 rounded-full shadow-lg">
                                    <AlertCircle size={32} className="text-white" />
                                </div>
                            ) : (
                                <div className="p-4 bg-emerald-500 rounded-full shadow-lg">
                                    <CheckCircle size={32} className="text-white" />
                                </div>
                            )}
                            <div>
                                <h2 className={`text-3xl font-black ${statusColors.textColor}`}>
                                    {status}
                                </h2>
                                <p className={`text-sm ${statusColors.textColor} opacity-75 font-medium`}>
                                    Health Status
                                </p>
                            </div>
                        </div>

                        {/* Status Message */}
                        <p className={`text-sm leading-relaxed ${statusColors.textColor}`}>
                            {status === 'Normal' && (
                                '✅ All vital signs are within healthy ranges. Continue monitoring and maintain your health routines.'
                            )}
                            {status === 'Warning' && (
                                `⚠️ One or more metrics need attention. Review the recommendations and consider adjusting your lifestyle. ${alertCount} alert(s) detected.`
                            )}
                            {status === 'Critical' && (
                                `🚨 Critical alert! Multiple metrics indicate potential health concerns. Please consult a healthcare professional immediately. ${criticalCount} critical alert(s).`
                            )}
                        </p>
                    </div>

                    {/* Health Score */}
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 100, delay: 0.3 }}
                        className={`flex flex-col items-center justify-center p-6 rounded-2xl ${statusColors.bgColor}`}
                    >
                        <div className="relative w-24 h-24 flex items-center justify-center">
                            <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                <circle
                                    cx="50"
                                    cy="50"
                                    r="45"
                                    fill="none"
                                    stroke="rgba(0,0,0,0.1)"
                                    strokeWidth="4"
                                />
                                <motion.circle
                                    cx="50"
                                    cy="50"
                                    r="45"
                                    fill="none"
                                    stroke={
                                        status === 'Critical' ? '#ef4444' :
                                        status === 'Warning' ? '#f59e0b' :
                                        '#10b981'
                                    }
                                    strokeWidth="4"
                                    strokeDasharray="282.7"
                                    initial={{ strokeDashoffset: 282.7 }}
                                    animate={{ strokeDashoffset: 282.7 - (healthScore / 100) * 282.7 }}
                                    transition={{ duration: 1.5, ease: 'easeInOut' }}
                                    strokeLinecap="round"
                                />
                            </svg>
                            <span className={`text-3xl font-black ${statusColors.textColor}`}>
                                {healthScore}
                            </span>
                        </div>
                        <p className={`text-xs font-bold ${statusColors.textColor} mt-2 text-center`}>
                            Health Score
                        </p>
                    </motion.div>
                </div>

                {/* Metrics Summary */}
                {data && (
                    <div className="pt-6 border-t border-current border-opacity-20 grid grid-cols-3 gap-4">
                        <motion.div
                            variants={itemVariants}
                            className={`p-4 rounded-xl text-center ${statusColors.bgColor}`}
                        >
                            <p className={`text-2xl font-bold ${statusColors.textColor}`}>
                                {data.heartRate}
                            </p>
                            <p className={`text-xs font-semibold ${statusColors.textColor} opacity-75 mt-1`}>
                                Heart Rate (BPM)
                            </p>
                            <p className={`text-xs ${statusColors.textColor} opacity-60 mt-1`}>
                                {data.heartRate < 60 ? '↓ Low' : data.heartRate > 100 ? '↑ High' : '✓ Normal'}
                            </p>
                        </motion.div>
                        <motion.div
                            variants={itemVariants}
                            className={`p-4 rounded-xl text-center ${statusColors.bgColor}`}
                        >
                            <p className={`text-2xl font-bold ${statusColors.textColor}`}>
                                {data.oxygenLevel}%
                            </p>
                            <p className={`text-xs font-semibold ${statusColors.textColor} opacity-75 mt-1`}>
                                Oxygen Level
                            </p>
                            <p className={`text-xs ${statusColors.textColor} opacity-60 mt-1`}>
                                {data.oxygenLevel < 95 ? '↓ Low' : '✓ Normal'}
                            </p>
                        </motion.div>
                        <motion.div
                            variants={itemVariants}
                            className={`p-4 rounded-xl text-center ${statusColors.bgColor}`}
                        >
                            <p className={`text-2xl font-bold ${statusColors.textColor}`}>
                                {data.temperature}°C
                            </p>
                            <p className={`text-xs font-semibold ${statusColors.textColor} opacity-75 mt-1`}>
                                Temperature
                            </p>
                            <p className={`text-xs ${statusColors.textColor} opacity-60 mt-1`}>
                                {data.temperature < 36.5 ? '↓ Low' : data.temperature > 37.5 ? '↑ High' : '✓ Normal'}
                            </p>
                        </motion.div>
                    </div>
                )}
            </motion.div>

            {/* Alert Summary (if any) */}
            {alertCount > 0 && (
                <motion.div
                    variants={itemVariants}
                    className={`glass-panel p-4 rounded-xl border-2 bg-gradient-to-r ${
                        criticalCount > 0
                            ? 'from-red-50 to-rose-50 border-red-200/60'
                            : 'from-amber-50 to-orange-50 border-amber-200/60'
                    }`}
                >
                    <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg flex-shrink-0 ${
                            criticalCount > 0
                                ? 'bg-red-100'
                                : 'bg-amber-100'
                        }`}>
                            {criticalCount > 0 ? (
                                <AlertTriangle size={20} className="text-red-600" />
                            ) : (
                                <AlertCircle size={20} className="text-amber-600" />
                            )}
                        </div>
                        <div className="flex-1">
                            <p className={`font-bold ${
                                criticalCount > 0
                                    ? 'text-red-900'
                                    : 'text-amber-900'
                            }`}>
                                {alertCount} Health Alert{alertCount !== 1 ? 's' : ''} Detected
                            </p>
                            <p className={`text-sm mt-1 ${
                                criticalCount > 0
                                    ? 'text-red-800'
                                    : 'text-amber-800'
                            }`}>
                                {criticalCount > 0 && `${criticalCount} critical • `}
                                {warningCount > 0 && `${warningCount} warning`}
                            </p>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Quick Tips Based on Status */}
            <motion.div
                variants={itemVariants}
                className="glass-panel p-4 bg-blue-50 border-blue-200/60 rounded-xl"
            >
                <div className="flex gap-3">
                    <div className="text-2xl">💡</div>
                    <div>
                        <p className="font-bold text-blue-900 mb-2">Quick Tip</p>
                        <p className="text-sm text-blue-800">
                            {status === 'Normal' && (
                                'Maintain your current healthy habits. Stay hydrated, exercise regularly, and get adequate sleep.'
                            )}
                            {status === 'Warning' && (
                                'Take proactive steps: check your stress levels, ensure proper hydration, and consider light exercise. Review the detailed recommendations section below.'
                            )}
                            {status === 'Critical' && (
                                'This requires immediate attention. Consult a healthcare professional and consider limiting physical activities until cleared.'
                            )}
                        </p>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default HealthStatusIndicator;
