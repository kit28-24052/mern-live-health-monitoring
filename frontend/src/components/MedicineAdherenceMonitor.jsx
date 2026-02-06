import React, { useState, useEffect } from 'react';
import { TrendingUp, AlertTriangle, CheckCircle, Activity, Pill, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { generateAdherenceReport, detectAllMissedMedicines } from '../utils/medicineAdherence';

/**
 * Medicine Adherence Monitor Component
 * Shows adherence metrics and missed medicine alerts
 */
const MedicineAdherenceMonitor = ({ data, reminders = [] }) => {
  const [adherenceData, setAdherenceData] = useState(null);
  const [missedMedicines, setMissedMedicines] = useState([]);
  const [expanded, setExpanded] = useState(false);

  // Update adherence data whenever reminders or metrics change
  useEffect(() => {
    const report = generateAdherenceReport(reminders);
    setAdherenceData(report);

    if (data) {
      const missed = detectAllMissedMedicines(data, reminders);
      setMissedMedicines(missed);
    }
  }, [reminders, data]);

  if (!adherenceData) {
    return null;
  }

  const adherencePercentage = adherenceData.adherenceRate;
  const adherenceColor = 
    adherencePercentage === 100 ? 'text-emerald-600' :
    adherencePercentage >= 80 ? 'text-green-600' :
    adherencePercentage >= 50 ? 'text-amber-600' :
    'text-red-600';

  const adherenceBgColor = 
    adherencePercentage === 100 ? 'bg-emerald-50' :
    adherencePercentage >= 80 ? 'bg-green-50' :
    adherencePercentage >= 50 ? 'bg-amber-50' :
    'bg-red-50';

  return (
    <div className="space-y-4">
      {/* Main Adherence Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`glass-panel p-6 rounded-xl border-2 transition-all cursor-pointer ${adherenceBgColor} border-current border-opacity-20 hover:shadow-lg`}
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between gap-4">
          {/* Left Side: Stats */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Activity size={24} className="text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Medicine Adherence Monitor</h3>
                <p className={`text-sm ${adherenceColor} font-semibold`}>
                  {adherenceData.message}
                </p>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="text-center p-2 bg-white bg-opacity-50 rounded-lg">
                <p className={`text-2xl font-bold ${adherenceColor}`}>
                  {adherencePercentage}%
                </p>
                <p className="text-xs font-semibold text-slate-600 mt-1">
                  Adherence Rate
                </p>
              </div>
              <div className="text-center p-2 bg-white bg-opacity-50 rounded-lg">
                <p className="text-2xl font-bold text-green-600">
                  {adherenceData.takenToday}
                </p>
                <p className="text-xs font-semibold text-slate-600 mt-1">
                  Taken Today
                </p>
              </div>
              <div className="text-center p-2 bg-white bg-opacity-50 rounded-lg">
                <p className="text-2xl font-bold text-amber-600">
                  {adherenceData.missedDoses.length}
                </p>
                <p className="text-xs font-semibold text-slate-600 mt-1">
                  Missed Doses
                </p>
              </div>
            </div>
          </div>

          {/* Right Side: Progress Circle */}
          <div className="flex flex-col items-center gap-2">
            <svg className="w-20 h-20" viewBox="0 0 100 100">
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
                  adherencePercentage === 100 ? '#059669' :
                  adherencePercentage >= 80 ? '#16a34a' :
                  adherencePercentage >= 50 ? '#f59e0b' :
                  '#dc2626'
                }
                strokeWidth="4"
                strokeDasharray="282.7"
                initial={{ strokeDashoffset: 282.7 }}
                animate={{ strokeDashoffset: 282.7 - (adherencePercentage / 100) * 282.7 }}
                transition={{ duration: 1, ease: 'easeInOut' }}
                strokeLinecap="round"
              />
            </svg>
            <p className="text-xs text-slate-600 font-semibold">Progress</p>
          </div>
        </div>
      </motion.div>

      {/* Missed Medicines Alert Section */}
      {missedMedicines.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-4 bg-red-50 border-2 border-red-200 rounded-xl"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle size={24} className="text-red-600 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="font-bold text-red-900 mb-2">
                ⚠️ Possible Missed Medications
              </h4>
              <div className="space-y-2">
                {missedMedicines.map((missed, idx) => (
                  <div key={idx} className="bg-white bg-opacity-70 p-3 rounded text-sm">
                    <p className="font-semibold text-red-800">
                      💊 {missed.medicine} ({missed.dosage})
                    </p>
                    <p className="text-red-700 text-xs mt-1">{missed.reason}</p>
                    <p className="text-red-600 font-semibold text-xs mt-2">
                      ✅ {missed.recommendation}
                    </p>
                    <p className="text-slate-600 text-xs mt-1">
                      Confidence: {missed.confidence}%
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Expanded Details */}
      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="glass-panel p-4 bg-slate-50 border-slate-200 rounded-xl space-y-4"
        >
          {/* Medicines List */}
          <div>
            <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Pill size={18} className="text-blue-600" />
              Active Medicines
            </h4>
            <div className="space-y-2">
              {reminders.filter(r => r.isActive).map(reminder => {
                const wasTakenToday = reminder.lastTaken && 
                  reminder.lastTaken.split('T')[0] === new Date().toISOString().split('T')[0];

                return (
                  <div key={reminder.id} className="flex items-start justify-between p-3 bg-white rounded-lg">
                    <div>
                      <p className="font-semibold text-slate-900">{reminder.medicineName}</p>
                      <p className="text-sm text-slate-600">{reminder.dosage} • {reminder.frequency}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Times: {reminder.times?.join(', ')}
                      </p>
                    </div>
                    <div className="text-right">
                      {wasTakenToday ? (
                        <div className="flex items-center gap-1 text-emerald-600">
                          <CheckCircle size={18} />
                          <span className="text-sm font-semibold">Taken</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-amber-600">
                          <AlertCircle size={18} />
                          <span className="text-sm font-semibold">Pending</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tips */}
          <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded text-sm text-blue-800">
            <p className="font-semibold mb-2">💡 Tips for Better Adherence</p>
            <ul className="space-y-1 text-xs">
              <li>✓ Set phone alarms for medicine times</li>
              <li>✓ Use a pill organizer for the week</li>
              <li>✓ Take medicines with meals if possible</li>
              <li>✓ Mark off in a calendar after taking</li>
              <li>✓ Tell family members about your schedule</li>
            </ul>
          </div>

          {/* Trend Analysis */}
          {adherenceData.missedDoses.length > 0 && (
            <div className="p-4 bg-amber-50 border-l-4 border-amber-500 rounded text-sm text-amber-800">
              <p className="font-semibold mb-2 flex items-center gap-2">
                <TrendingUp size={16} />
                Recent Pattern
              </p>
              <p className="text-xs">
                {adherenceData.missedDoses.length} dose(s) missed recently. 
                Try setting reminders at the same time each day.
              </p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default MedicineAdherenceMonitor;
