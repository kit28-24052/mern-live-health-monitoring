import React, { useMemo } from 'react';
import { AlertCircle, CheckCircle, AlertTriangle, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const HealthInsights = ({ data, profile }) => {
    const insights = useMemo(() => {
        const alerts = [];

        // BMI Logic
        if (profile?.bmi) {
            const bmi = profile.bmi;
            if (bmi > 25) {
                alerts.push({
                    type: 'warning',
                    title: 'BMI Alert: Overweight',
                    message: `Your BMI is ${bmi}, which is considered overweight.`,
                    action: 'Try to incorporate 30 mins of cardio daily and reduce sugar intake.',
                    icon: AlertTriangle // Using existing icon
                });
                alerts.push({
                    type: 'info',
                    title: 'Dietary Recommendation',
                    message: 'To manage weight, focus on a balanced diet.',
                    action: 'Eat more leafy greens, lean proteins, and avoid processed foods.',
                    icon: Zap
                });
            } else if (bmi < 18.5) {
                alerts.push({
                    type: 'warning',
                    title: 'BMI Alert: Underweight',
                    message: `Your BMI is ${bmi}, which is considered underweight.`,
                    action: 'Ensure you are eating enough nutrient-rich foods.',
                    icon: AlertCircle
                });
            }
        }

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
                action: 'If you experience dizziness, contact your healthcare provider.',
                icon: AlertCircle
            });
        }

        // Blood Pressure Logic
        const { systolic, diastolic } = data.bloodPressure;
        if (systolic > 140 || diastolic > 90) {
            alerts.push({
                type: 'critical',
                title: 'High Blood Pressure Alert',
                message: `Your BP reading is ${systolic}/${diastolic} mmHg, indicating stage 2 hypertension.`,
                action: 'Take your prescribed medication immediately and rest.',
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

        return alerts;
    }, [data, profile]);

    if (insights.length === 0) {
        return (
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
                    <h3 className="text-2xl font-bold text-emerald-900 mb-2">All Systems Healthy</h3>
                    <p className="text-emerald-700/90 text-base max-w-md mx-auto leading-relaxed">
                        Your vital signs are within normal ranges. Keep up the great work maintaining your health!
                    </p>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
        >
            <h3 className="text-xl font-bold text-slate-800 mb-5 flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                    <AlertCircle size={20} className="text-blue-600" />
                </div>
                Health Alerts & Recommendations
            </h3>

            {insights.map((alert, index) => {
                const AlertIcon = alert.icon;
                const bgClass = alert.type === 'critical'
                    ? 'from-red-50 to-rose-50 border-red-200/60'
                    : alert.type === 'warning'
                        ? 'from-amber-50 to-orange-50 border-amber-200/60'
                        : 'from-blue-50 to-cyan-50 border-blue-200/60';

                const textColor = alert.type === 'critical'
                    ? 'text-red-900'
                    : alert.type === 'warning'
                        ? 'text-amber-900'
                        : 'text-blue-900';

                const iconBg = alert.type === 'critical'
                    ? 'bg-red-100 text-red-600'
                    : alert.type === 'warning'
                        ? 'bg-amber-100 text-amber-600'
                        : 'bg-blue-100 text-blue-600';

                return (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`glass-panel p-6 flex gap-4 bg-gradient-to-br ${bgClass}`}
                    >
                        <div className={`p-3 rounded-xl flex-shrink-0 ${iconBg} h-fit mt-0.5`}>
                            <AlertIcon size={20} />
                        </div>

                        <div className="flex-1">
                            <h4 className={`text-lg font-bold mb-1 ${textColor}`}>{alert.title}</h4>
                            <p className={`${textColor} opacity-80 mb-3 text-sm leading-relaxed`}>{alert.message}</p>

                            <div className="p-3.5 bg-white/70 rounded-lg border border-white/50 backdrop-blur-sm text-sm">
                                <span className="font-bold text-slate-700">💡 Suggestion: </span>
                                <span className="text-slate-600">{alert.action}</span>
                            </div>
                        </div>
                    </motion.div>
                );
            })}
        </motion.div>
    );
};

export default HealthInsights;
