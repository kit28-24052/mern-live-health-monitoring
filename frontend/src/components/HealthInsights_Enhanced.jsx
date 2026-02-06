import React, { useMemo } from 'react';
import { AlertCircle, CheckCircle, AlertTriangle, Zap, Apple, Activity, Droplet, Wind } from 'lucide-react';
import { motion } from 'framer-motion';
import { evaluateHealthStatus, getHealthRecommendations, getStatusColors, getStatusEmoji } from '../utils/healthAdvisory';

const HealthInsights = ({ data }) => {
    // Evaluate health status
    const { status, alerts } = useMemo(() => {
        if (!data) return { status: 'Normal', alerts: [] };
        return evaluateHealthStatus({
            heartRate: data.heartRate,
            oxygenLevel: data.oxygenLevel,
            temperature: data.temperature
        });
    }, [data]);

    // Get personalized recommendations
    const recommendations = useMemo(() => {
        if (!data) return { exercise: [], lifestyle: [], diet: [] };
        return getHealthRecommendations({
            heartRate: data.heartRate,
            oxygenLevel: data.oxygenLevel,
            temperature: data.temperature
        });
    }, [data]);

    const statusColors = getStatusColors(status);
    const statusEmoji = getStatusEmoji(status);

    // Health alerts
    const insights = useMemo(() => {
        const alerts = [];
        if (!data) return alerts;

        // Heart Rate Logic
        if (data.heartRate > 100) {
            alerts.push({
                type: 'warning',
                title: 'Elevated Heart Rate',
                message: 'Your heart rate is above 100 BPM. This may indicate stress or physical activity.',
                action: 'Take deep breaths and relax for a few minutes.',
                icon: Zap
            });
        } else if (data.heartRate < 50) {
            alerts.push({
                type: 'info',
                title: 'Low Heart Rate',
                message: 'Your resting heart rate is lower than average.',
                action: 'If you experience dizziness, consult your healthcare provider.',
                icon: AlertCircle
            });
        }

        // Blood Pressure Logic
        const { systolic, diastolic } = data.bloodPressure || { systolic: 0, diastolic: 0 };
        if (systolic > 140 || diastolic > 90) {
            alerts.push({
                type: 'critical',
                title: 'High Blood Pressure Alert',
                message: `Your BP reading is ${systolic}/${diastolic} mmHg.`,
                action: 'Monitor readings and consult healthcare provider if persistent.',
                icon: AlertTriangle
            });
        }

        // Oxygen Logic
        if (data.oxygenLevel < 95) {
            alerts.push({
                type: 'warning',
                title: 'Low Oxygen Saturation',
                message: `Oxygen level is ${data.oxygenLevel}%. Healthy levels are above 95%.`,
                action: 'Ensure proper ventilation and check your breathing.',
                icon: AlertCircle
            });
        }

        // Temperature Logic
        if (data.temperature > 37.5 || data.temperature < 36.5) {
            alerts.push({
                type: 'warning',
                title: 'Abnormal Temperature',
                message: `Your temperature is ${data.temperature}°C.`,
                action: 'Monitor temperature changes and stay hydrated.',
                icon: AlertTriangle
            });
        }

        return alerts;
    }, [data]);

    return (
        <div className="space-y-6">
            {/* Health Status Banner */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`glass-panel p-8 rounded-2xl border-2 transition-all duration-300 ${statusColors.bgColor} ${statusColors.borderColor}`}
            >
                <div className="flex items-start justify-between gap-6">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                            <span className="text-4xl">{statusEmoji}</span>
                            <div>
                                <h3 className={`text-3xl font-bold ${statusColors.textColor}`}>
                                    Health Status: {status}
                                </h3>
                                <p className={`text-sm ${statusColors.textColor} opacity-75 mt-1`}>
                                    {status === 'Normal' && 'All vital signs are within healthy ranges. Keep it up!'}
                                    {status === 'Warning' && 'One or more metrics are slightly elevated. Monitor closely.'}
                                    {status === 'Critical' && 'Multiple metrics need immediate attention. Please consult a healthcare professional.'}
                                </p>
                            </div>
                        </div>

                        {/* Current Metrics Overview */}
                        {data && (
                            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-current border-opacity-20">
                                <div className="text-center">
                                    <p className={`text-2xl font-bold ${statusColors.textColor}`}>{data.heartRate}</p>
                                    <p className={`text-xs ${statusColors.textColor} opacity-75`}>Heart Rate (BPM)</p>
                                </div>
                                <div className="text-center">
                                    <p className={`text-2xl font-bold ${statusColors.textColor}`}>{data.oxygenLevel}%</p>
                                    <p className={`text-xs ${statusColors.textColor} opacity-75`}>Oxygen Level</p>
                                </div>
                                <div className="text-center">
                                    <p className={`text-2xl font-bold ${statusColors.textColor}`}>{data.temperature}°C</p>
                                    <p className={`text-xs ${statusColors.textColor} opacity-75`}>Temperature</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Disclaimer */}
                <div className="mt-6 pt-4 border-t border-current border-opacity-20 flex items-start gap-2">
                    <AlertCircle size={16} className={`${statusColors.textColor} flex-shrink-0 mt-1`} />
                    <p className={`text-xs ${statusColors.textColor} opacity-75`}>
                        <strong>Important:</strong> This system provides advisory insights only and does not replace professional medical advice. Always consult a healthcare professional for medical concerns.
                    </p>
                </div>
            </motion.div>

            {/* Active Alerts (if any) */}
            {insights.length > 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-4"
                >
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                        <div className="p-2 bg-red-100 rounded-lg">
                            <AlertTriangle size={20} className="text-red-600" />
                        </div>
                        Active Health Alerts
                    </h3>

                    {insights.map((alert, index) => {
                        const AlertIcon = alert.icon;
                        const bgClass = alert.type === 'critical'
                            ? 'from-red-50 to-rose-50 border-red-200/60'
                            : alert.type === 'warning'
                                ? 'from-amber-50 to-orange-50 border-amber-200/60'
                                : 'from-blue-50 to-cyan-50 border-blue-200/60';

                        return (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className={`glass-panel p-6 bg-gradient-to-r ${bgClass} border-l-4 ${alert.type === 'critical' ? 'border-red-500' : alert.type === 'warning' ? 'border-amber-500' : 'border-blue-500'}`}
                            >
                                <div className="flex gap-4">
                                    <div className={`p-3 rounded-lg ${alert.type === 'critical' ? 'bg-red-100' : alert.type === 'warning' ? 'bg-amber-100' : 'bg-blue-100'} flex-shrink-0`}>
                                        <AlertIcon size={20} className={alert.type === 'critical' ? 'text-red-600' : alert.type === 'warning' ? 'text-amber-600' : 'text-blue-600'} />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-slate-900 mb-1">{alert.title}</h4>
                                        <p className="text-sm text-slate-700 mb-2">{alert.message}</p>
                                        <p className={`text-xs font-semibold ${alert.type === 'critical' ? 'text-red-700' : alert.type === 'warning' ? 'text-amber-700' : 'text-blue-700'}`}>
                                            💡 {alert.action}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </motion.div>
            )}

            {/* Health Recommendations Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="space-y-4"
            >
                <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                        <CheckCircle size={24} className="text-green-600" />
                    </div>
                    Personalized Health Recommendations
                </h3>

                {/* Exercise Section */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass-panel p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-indigo-200/60"
                >
                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-blue-100 rounded-lg flex-shrink-0">
                            <Activity size={24} className="text-blue-600" />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-lg font-bold text-blue-900 mb-3">💪 Exercise Suggestions</h4>
                            <ul className="space-y-2">
                                {recommendations.exercise.map((rec, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-blue-800">
                                        <span className="text-blue-600 font-bold mt-1">•</span>
                                        <span>{rec}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </motion.div>

                {/* Lifestyle Section */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="glass-panel p-6 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200/60"
                >
                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-purple-100 rounded-lg flex-shrink-0">
                            <Wind size={24} className="text-purple-600" />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-lg font-bold text-purple-900 mb-3">🌿 Lifestyle Guidance</h4>
                            <ul className="space-y-2">
                                {recommendations.lifestyle.map((rec, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-purple-800">
                                        <span className="text-purple-600 font-bold mt-1">•</span>
                                        <span>{rec}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </motion.div>

                {/* Dietary Section */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="glass-panel p-6 bg-gradient-to-br from-orange-50 to-red-50 border-orange-200/60"
                >
                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-orange-100 rounded-lg flex-shrink-0">
                            <Apple size={24} className="text-orange-600" />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-lg font-bold text-orange-900 mb-3">🍎 Dietary Recommendations</h4>
                            <ul className="space-y-2">
                                {recommendations.diet.map((rec, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-orange-800">
                                        <span className="text-orange-600 font-bold mt-1">•</span>
                                        <span>{rec}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </motion.div>

                {/* Disclaimer Footer */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="glass-panel p-4 bg-slate-50 border-slate-200/60"
                >
                    <p className="text-xs text-slate-600 leading-relaxed">
                        <strong className="block mb-2">📌 Disclaimer:</strong>
                        {recommendations.disclaimer}
                        <br /><br />
                        <strong>When to seek immediate help:</strong>
                        <br />• Chest pain or pressure
                        <br />• Difficulty breathing
                        <br />• Loss of consciousness
                        <br />• Any medical emergency
                        <br /><br />
                        <strong>Contact emergency services immediately if you experience any of the above symptoms.</strong>
                    </p>
                </motion.div>
            </motion.div>

            {/* No Alerts State */}
            {insights.length === 0 && status === 'Normal' && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-panel p-8 bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200/50 flex flex-col items-center justify-center text-center gap-4"
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="p-4 bg-emerald-100 text-emerald-600 rounded-full ring-4 ring-emerald-50 shadow-lg"
                    >
                        <CheckCircle size={36} strokeWidth={1.5} />
                    </motion.div>
                    <div>
                        <h3 className="text-2xl font-bold text-emerald-900 mb-2">Excellent Health Status!</h3>
                        <p className="text-emerald-700/90 text-base max-w-md mx-auto leading-relaxed">
                            All your vital signs are within normal ranges. Continue following the recommendations above to maintain your health!
                        </p>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default HealthInsights;
