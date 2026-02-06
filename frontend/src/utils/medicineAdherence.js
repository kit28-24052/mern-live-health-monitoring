/**
 * Medicine Adherence Monitoring System
 * Detects missed medicines based on health metrics patterns
 * Triggers notifications and alerts
 */

/**
 * Analyzes if a medicine was likely missed based on health metrics
 * @param {Object} metrics - Current health metrics
 * @param {Array} reminders - Active medicine reminders
 * @param {Object} lastReminder - Last medicine reminder with expected time
 * @returns {Object} - {isMissed, confidence, reason, recommendation}
 */
export const detectMissedMedicine = (metrics, reminders, lastReminder) => {
  if (!reminders || reminders.length === 0) {
    return { isMissed: false, confidence: 0, reason: '', recommendation: '' };
  }

  const { heartRate = 0, bloodPressure = {}, temperature = 0 } = metrics;
  const { systolic = 0, diastolic = 0 } = bloodPressure;

  let confidence = 0;
  let reason = '';
  let recommendation = '';

  // Check for abnormal vital signs that suggest missed medication

  // 1. Elevated Blood Pressure (suggests missed antihypertensive)
  if (systolic > 140 || diastolic > 90) {
    confidence += 40;
    reason += '🔴 Elevated blood pressure detected. ';
    recommendation = 'Take your blood pressure medication immediately.';
  } else if (systolic > 130 || diastolic > 85) {
    confidence += 20;
    reason += '🟡 Slightly elevated blood pressure. ';
  }

  // 2. High Heart Rate (suggests missed beta-blocker or cardiac meds)
  if (heartRate > 110) {
    confidence += 35;
    reason += '🔴 High resting heart rate detected. ';
    recommendation = recommendation || 'Consider taking your heart rate medication.';
  } else if (heartRate > 100) {
    confidence += 15;
    reason += '🟡 Elevated heart rate. ';
  }

  // 3. Elevated Temperature (suggests missed fever reducers)
  if (temperature > 38.5) {
    confidence += 30;
    reason += '🔴 High fever detected. ';
    recommendation = recommendation || 'Take your fever-reducing medication.';
  } else if (temperature > 37.8) {
    confidence += 15;
    reason += '🟡 Elevated temperature. ';
  }

  // 4. Time-based check - is it past the reminder time?
  if (lastReminder && lastReminder.times) {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const missedTimes = lastReminder.times.filter(t => t < currentTime);
    if (missedTimes.length > 0 && !lastReminder.lastTaken) {
      confidence += 25;
      reason += `⏰ Reminder time has passed (${missedTimes[0]}). `;
      recommendation = recommendation || `Please take ${lastReminder.medicineName} as soon as possible.`;
    }
  }

  // Normalize confidence to 0-100
  confidence = Math.min(100, confidence);

  return {
    isMissed: confidence >= 60,
    confidence: Math.round(confidence),
    reason: reason.trim(),
    recommendation,
    severity: confidence >= 80 ? 'critical' : confidence >= 60 ? 'warning' : 'info'
  };
};

/**
 * Analyzes all active reminders for missed medicines
 * @param {Object} metrics - Current health metrics
 * @param {Array} reminders - All active medicine reminders
 * @returns {Array} - Array of missed medicine alerts
 */
export const detectAllMissedMedicines = (metrics, reminders) => {
  if (!Array.isArray(reminders) || reminders.length === 0) {
    return [];
  }

  return reminders
    .filter(r => r.isActive)
    .map(reminder => ({
      ...detectMissedMedicine(metrics, [reminder], reminder),
      medicine: reminder.medicineName,
      dosage: reminder.dosage,
      id: reminder.id
    }))
    .filter(alert => alert.isMissed);
};

/**
 * Generates adherence report based on recent activity
 * @param {Array} reminders - Medicine reminders
 * @returns {Object} - Adherence statistics
 */
export const generateAdherenceReport = (reminders) => {
  if (!Array.isArray(reminders) || reminders.length === 0) {
    return {
      totalMedicines: 0,
      adherenceRate: 0,
      missedDoses: [],
      message: 'No medicines tracked'
    };
  }

  const now = new Date();
  const today = now.toISOString().split('T')[0];

  let takenToday = 0;
  let totalExpected = 0;
  const missedDoses = [];

  reminders.forEach(reminder => {
    if (!reminder.isActive) return;

    // Count expected doses today
    const expectedDoses = reminder.times ? reminder.times.length : 1;
    totalExpected += expectedDoses;

    // Check if taken today
    if (reminder.lastTaken) {
      const takenDate = reminder.lastTaken.split('T')[0];
      if (takenDate === today) {
        takenToday += 1;
      } else {
        missedDoses.push({
          medicine: reminder.medicineName,
          dosage: reminder.dosage,
          lastTaken: reminder.lastTaken
        });
      }
    } else {
      missedDoses.push({
        medicine: reminder.medicineName,
        dosage: reminder.dosage,
        lastTaken: null
      });
    }
  });

  const adherenceRate = totalExpected > 0 ? Math.round((takenToday / totalExpected) * 100) : 0;

  return {
    totalMedicines: reminders.length,
    adherenceRate,
    takenToday,
    totalExpected,
    missedDoses,
    message:
      adherenceRate === 100 ? '✅ Excellent adherence!'
      : adherenceRate >= 80 ? '✅ Good adherence'
      : adherenceRate >= 50 ? '⚠️ Fair adherence'
      : '🔴 Poor adherence - missing doses'
  };
};

/**
 * Checks if metrics suggest emergency situation due to missed meds
 * @param {Object} metrics - Current health metrics
 * @returns {Object} - {isEmergency, reason, action}
 */
export const checkMedicationEmergency = (metrics) => {
  const { heartRate = 0, bloodPressure = {}, temperature = 0 } = metrics;
  const { systolic = 0, diastolic = 0 } = bloodPressure;

  // Critical thresholds that may indicate emergency
  if (systolic > 160 || diastolic > 100) {
    return {
      isEmergency: true,
      severity: 'critical',
      reason: '🚨 CRITICAL: Severe hypertension detected',
      action: 'SEEK IMMEDIATE MEDICAL ATTENTION - Call emergency services',
      metrics: { systolic, diastolic }
    };
  }

  if (heartRate > 130 || heartRate < 40) {
    return {
      isEmergency: true,
      severity: 'critical',
      reason: '🚨 CRITICAL: Abnormal heart rate detected',
      action: 'SEEK IMMEDIATE MEDICAL ATTENTION - Call emergency services',
      metrics: { heartRate }
    };
  }

  if (temperature > 40) {
    return {
      isEmergency: true,
      severity: 'critical',
      reason: '🚨 CRITICAL: Dangerously high fever',
      action: 'SEEK IMMEDIATE MEDICAL ATTENTION - Call emergency services',
      metrics: { temperature }
    };
  }

  return {
    isEmergency: false,
    severity: 'normal',
    reason: '',
    action: ''
  };
};

/**
 * Generates actionable notifications
 * @param {Object} params - {metrics, reminders, lastMetrics}
 * @returns {Array} - Array of notification objects
 */
export const generateMedicationNotifications = ({ metrics, reminders, lastMetrics }) => {
  const notifications = [];

  // Check for emergency
  const emergency = checkMedicationEmergency(metrics);
  if (emergency.isEmergency) {
    notifications.push({
      id: `emergency-${Date.now()}`,
      type: 'emergency',
      title: emergency.reason,
      message: emergency.action,
      severity: 'critical',
      action: 'CALL EMERGENCY',
      timestamp: new Date().toISOString(),
      autoClose: false
    });
  }

  // Check for missed medicines
  const missedMedicines = detectAllMissedMedicines(metrics, reminders);
  missedMedicines.forEach(missed => {
    if (missed.confidence >= 70) {
      notifications.push({
        id: `missed-${missed.id}-${Date.now()}`,
        type: 'missed-medicine',
        title: `⚠️ Possible Missed Dose: ${missed.medicine}`,
        message: missed.reason,
        recommendation: missed.recommendation,
        confidence: missed.confidence,
        severity: missed.severity,
        action: 'TAKE MEDICINE',
        timestamp: new Date().toISOString(),
        medicine: missed.medicine,
        medicineId: missed.id,
        autoClose: true,
        autoCloseDuration: 8000
      });
    }
  });

  // Check for time-based reminders
  if (reminders && Array.isArray(reminders)) {
    reminders.forEach(reminder => {
      if (!reminder.isActive) return;

      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

      // Check if it's time to take medicine (within 5 minutes window)
      reminder.times?.forEach(time => {
        const timeDiff = calculateTimeDifference(currentTime, time);
        if (timeDiff >= -5 && timeDiff <= 0 && !reminder.lastTaken) {
          notifications.push({
            id: `scheduled-${reminder.id}-${Date.now()}`,
            type: 'scheduled-reminder',
            title: `💊 Time to take ${reminder.medicineName}`,
            message: `${reminder.dosage || 'Take'} ${reminder.medicineName}${reminder.notes ? ` - ${reminder.notes}` : ''}`,
            severity: 'info',
            action: 'MARK AS TAKEN',
            timestamp: new Date().toISOString(),
            medicine: reminder.medicineName,
            medicineId: reminder.id,
            autoClose: true,
            autoCloseDuration: 10000
          });
        }
      });
    });
  }

  return notifications;
};

/**
 * Helper function to calculate time difference in minutes
 */
const calculateTimeDifference = (time1, time2) => {
  const [h1, m1] = time1.split(':').map(Number);
  const [h2, m2] = time2.split(':').map(Number);

  const minutes1 = h1 * 60 + m1;
  const minutes2 = h2 * 60 + m2;

  return minutes2 - minutes1;
};

/**
 * Formats notification for display
 */
export const formatNotification = (notification) => {
  return {
    ...notification,
    displayMessage: `${notification.title}\n${notification.message}${notification.recommendation ? `\n\n✅ ${notification.recommendation}` : ''}`
  };
};

export default {
  detectMissedMedicine,
  detectAllMissedMedicines,
  generateAdherenceReport,
  checkMedicationEmergency,
  generateMedicationNotifications,
  formatNotification
};
