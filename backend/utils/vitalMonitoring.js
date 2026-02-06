/**
 * Vital Data Monitoring & Threshold Logic
 * 
 * Step 1: Receive vital data (BP, HR, Temp)
 * Step 2: Compare with normal thresholds
 * Step 3: Check medicine schedule
 * Step 4: Detect abnormalities
 * Step 5: Generate notifications
 */

// NORMAL RANGES (Step 2: Threshold Logic)
const NORMAL_RANGES = {
    heartRate: {
        min: 60,
        max: 100,
        warning: { min: 50, max: 110 },
        critical: { min: 40, max: 130 }
    },
    bloodPressure: {
        systolic: {
            min: 90,
            max: 120,
            warning: { min: 120, max: 140 },
            critical: { min: 140, max: Infinity }
        },
        diastolic: {
            min: 60,
            max: 80,
            warning: { min: 80, max: 90 },
            critical: { min: 90, max: Infinity }
        }
    },
    temperature: {
        min: 36.5,
        max: 37.5,
        warning: { min: 37.5, max: 38.5 },
        critical: { min: 38.5, max: Infinity }
    },
    oxygenLevel: {
        min: 95,
        max: 100,
        warning: { min: 90, max: 95 },
        critical: { min: 85, max: Infinity }
    }
};

/**
 * Step 3: Check if medicine time has passed
 * @param {Date} reminderTime - The scheduled medicine time
 * @param {Boolean} isTaken - Whether medicine was marked as taken
 * @returns {Boolean} - true if medicine time passed and not taken
 */
function isMedicineTimePassed(reminderTime, isTaken) {
    if (isTaken) return false;
    
    const now = new Date();
    const reminderDate = new Date(reminderTime);
    
    return now >= reminderDate;
}

/**
 * Step 3: Check if we're within medicine notification window
 * @param {Date} reminderTime - The scheduled medicine time
 * @param {Number} windowMinutes - Minutes before/after reminder time to alert (default: 30)
 * @returns {Boolean} - true if within window
 */
function isWithinMedicineWindow(reminderTime, windowMinutes = 30) {
    const now = new Date();
    const reminderDate = new Date(reminderTime);
    
    const diffMinutes = Math.abs((now - reminderDate) / (1000 * 60));
    return diffMinutes <= windowMinutes;
}

/**
 * Step 4: Analyze vital and compare with thresholds
 * @param {Object} metrics - Current vital metrics
 * @returns {Object} - Analysis results with severity
 */
function analyzeVitals(metrics) {
    const analysis = {
        abnormalities: [],
        severity: 'normal',
        riskScore: 0
    };

    // Check Heart Rate
    if (metrics.heartRate) {
        if (metrics.heartRate > NORMAL_RANGES.heartRate.critical.max || 
            metrics.heartRate < NORMAL_RANGES.heartRate.critical.min) {
            analysis.abnormalities.push({
                vital: 'heartRate',
                value: metrics.heartRate,
                status: 'critical',
                normal: `${NORMAL_RANGES.heartRate.min}-${NORMAL_RANGES.heartRate.max} BPM`,
                reason: metrics.heartRate > 100 ? 'Possible missed cardiac medication' : 'Possible missed stimulant/anxiety medication'
            });
            analysis.riskScore += 40;
            analysis.severity = 'critical';
        } else if (metrics.heartRate > NORMAL_RANGES.heartRate.warning.max || 
                   metrics.heartRate < NORMAL_RANGES.heartRate.warning.min) {
            analysis.abnormalities.push({
                vital: 'heartRate',
                value: metrics.heartRate,
                status: 'warning',
                normal: `${NORMAL_RANGES.heartRate.min}-${NORMAL_RANGES.heartRate.max} BPM`,
                reason: 'Heart rate elevated'
            });
            analysis.riskScore += 20;
            if (analysis.severity !== 'critical') analysis.severity = 'warning';
        }
    }

    // Check Blood Pressure Systolic
    if (metrics.bloodPressure?.systolic) {
        const systolic = metrics.bloodPressure.systolic;
        if (systolic >= NORMAL_RANGES.bloodPressure.systolic.critical.max) {
            analysis.abnormalities.push({
                vital: 'bloodPressure',
                value: `${systolic}/${metrics.bloodPressure.diastolic}`,
                status: 'critical',
                normal: `<120/<80 mmHg`,
                reason: 'CRITICAL: Possible missed blood pressure medication'
            });
            analysis.riskScore += 45;
            analysis.severity = 'critical';
        } else if (systolic >= NORMAL_RANGES.bloodPressure.systolic.warning.max) {
            analysis.abnormalities.push({
                vital: 'bloodPressure',
                value: `${systolic}/${metrics.bloodPressure.diastolic}`,
                status: 'warning',
                normal: `<120/<80 mmHg`,
                reason: 'Elevated blood pressure - possible missed medication'
            });
            analysis.riskScore += 30;
            if (analysis.severity !== 'critical') analysis.severity = 'warning';
        }
    }

    // Check Blood Pressure Diastolic
    if (metrics.bloodPressure?.diastolic) {
        const diastolic = metrics.bloodPressure.diastolic;
        if (diastolic >= NORMAL_RANGES.bloodPressure.diastolic.critical.max) {
            if (!analysis.abnormalities.find(a => a.vital === 'bloodPressure')) {
                analysis.abnormalities.push({
                    vital: 'bloodPressure_diastolic',
                    value: diastolic,
                    status: 'critical',
                    normal: `<80 mmHg`,
                    reason: 'CRITICAL: Elevated diastolic pressure'
                });
                analysis.riskScore += 40;
                analysis.severity = 'critical';
            }
        }
    }

    // Check Temperature
    if (metrics.temperature) {
        if (metrics.temperature >= NORMAL_RANGES.temperature.critical.min) {
            analysis.abnormalities.push({
                vital: 'temperature',
                value: metrics.temperature + '°C',
                status: 'critical',
                normal: `36.5-37.5°C`,
                reason: 'CRITICAL: Possible missed fever reducer medication'
            });
            analysis.riskScore += 35;
            analysis.severity = 'critical';
        } else if (metrics.temperature >= NORMAL_RANGES.temperature.warning.min) {
            analysis.abnormalities.push({
                vital: 'temperature',
                value: metrics.temperature + '°C',
                status: 'warning',
                normal: `36.5-37.5°C`,
                reason: 'Elevated temperature - possible missed medication'
            });
            analysis.riskScore += 20;
            if (analysis.severity !== 'critical') analysis.severity = 'warning';
        }
    }

    // Check Oxygen Level
    if (metrics.oxygenLevel) {
        if (metrics.oxygenLevel < NORMAL_RANGES.oxygenLevel.critical.min) {
            analysis.abnormalities.push({
                vital: 'oxygenLevel',
                value: metrics.oxygenLevel + '%',
                status: 'critical',
                normal: `95-100%`,
                reason: 'CRITICAL: Low oxygen saturation'
            });
            analysis.riskScore += 40;
            analysis.severity = 'critical';
        } else if (metrics.oxygenLevel < NORMAL_RANGES.oxygenLevel.warning.min) {
            analysis.abnormalities.push({
                vital: 'oxygenLevel',
                value: metrics.oxygenLevel + '%',
                status: 'warning',
                normal: `95-100%`,
                reason: 'Low oxygen saturation'
            });
            analysis.riskScore += 15;
            if (analysis.severity !== 'critical') analysis.severity = 'warning';
        }
    }

    return analysis;
}

/**
 * Step 4 & 5: Detect missed medicine based on vitals + schedule
 * @param {Object} metrics - Current vital metrics
 * @param {Object} reminder - Medicine reminder with time and dosage
 * @returns {Object} - Detection result with confidence score
 */
function detectMissedMedicine(metrics, reminder) {
    const analysis = analyzeVitals(metrics);
    const medicineTimePassed = isMedicineTimePassed(reminder.scheduledTime, reminder.isTaken);
    
    let confidence = 0;
    const reasons = [];

    // Add points for abnormalities
    if (analysis.abnormalities.length > 0) {
        confidence += analysis.riskScore;
        reasons.push(`Found ${analysis.abnormalities.length} vital abnormalities`);
    }

    // Add points if medicine time passed
    if (medicineTimePassed && !reminder.isTaken) {
        confidence += 25;
        reasons.push('Medicine scheduled time has passed without being marked taken');
    }

    // Cap confidence at 100
    confidence = Math.min(confidence, 100);

    return {
        isMissed: confidence >= 60 && medicineTimePassed && !reminder.isTaken,
        confidence,
        reasons,
        abnormalities: analysis.abnormalities,
        severity: analysis.severity,
        medicineTimePassed,
        shouldAlert: confidence >= 60
    };
}

/**
 * Step 5: Generate notification message based on analysis
 * @param {Object} detection - Result from detectMissedMedicine
 * @param {Object} reminder - Medicine reminder object
 * @param {Object} metrics - Current vital metrics
 * @returns {Object} - Notification object ready to store/send
 */
function generateNotification(detection, reminder, metrics) {
    if (detection.severity === 'critical') {
        return {
            type: 'emergency',
            severity: 'critical',
            medicine: reminder.medicineName,
            dosage: reminder.dosage,
            message: `⚠️ CRITICAL: ${detection.abnormalities[0]?.reason || 'Critical vital signs detected'}`,
            recommendation: 'SEEK IMMEDIATE MEDICAL ATTENTION. Call emergency services if symptoms persist.',
            confidence: detection.confidence,
            metrics: {
                heartRate: metrics.heartRate,
                bloodPressure: metrics.bloodPressure,
                temperature: metrics.temperature,
                oxygenLevel: metrics.oxygenLevel
            }
        };
    }

    if (detection.shouldAlert && detection.medicineTimePassed) {
        return {
            type: 'missed-medicine',
            severity: 'warning',
            medicine: reminder.medicineName,
            dosage: reminder.dosage,
            message: `⚠️ You may have missed your ${reminder.medicineName}. 
            Abnormality detected: ${detection.abnormalities[0]?.reason || 'Vital sign elevation'}`,
            recommendation: `Take ${reminder.medicineName} ${reminder.dosage} immediately and monitor your condition.`,
            confidence: detection.confidence,
            metrics: {
                heartRate: metrics.heartRate,
                bloodPressure: metrics.bloodPressure,
                temperature: metrics.temperature,
                oxygenLevel: metrics.oxygenLevel
            }
        };
    }

    return null;
}

/**
 * Step 5: Generate scheduled reminder notification
 * @param {Object} reminder - Medicine reminder object
 * @returns {Object} - Scheduled reminder notification
 */
function generateScheduledReminder(reminder) {
    if (!isWithinMedicineWindow(reminder.scheduledTime, 5)) {
        return null;
    }

    if (reminder.isTaken) {
        return null;
    }

    return {
        type: 'scheduled-reminder',
        severity: 'info',
        medicine: reminder.medicineName,
        dosage: reminder.dosage,
        message: `🔔 Reminder: Time to take your ${reminder.medicineName}`,
        recommendation: `Take ${reminder.dosage} as prescribed.`,
        confidence: 100,
        metrics: null
    };
}

module.exports = {
    NORMAL_RANGES,
    isMedicineTimePassed,
    isWithinMedicineWindow,
    analyzeVitals,
    detectMissedMedicine,
    generateNotification,
    generateScheduledReminder
};
