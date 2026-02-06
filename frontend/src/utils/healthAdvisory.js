/**
 * Health Advisory Logic
 * Determines health status and provides rule-based recommendations
 * WITHOUT claiming medical diagnosis
 */

/**
 * Evaluates health status based on metric thresholds
 * @param {Object} metrics - Health metrics {heartRate, oxygenLevel, temperature}
 * @returns {Object} - {status: 'Normal'|'Warning'|'Critical', alerts: []}
 */
export const evaluateHealthStatus = (metrics) => {
  const { heartRate = 0, oxygenLevel = 0, temperature = 0 } = metrics;
  let status = 'Normal';
  const alerts = [];

  // Heart Rate Evaluation (Normal: 60-100 BPM)
  if (heartRate < 60 || heartRate > 100) {
    if (heartRate < 50 || heartRate > 120) {
      status = 'Critical';
      alerts.push({
        type: 'heart_rate',
        message: `Heart rate is ${heartRate < 50 ? 'dangerously low' : 'dangerously high'}`,
        severity: 'critical'
      });
    } else {
      status = status === 'Normal' ? 'Warning' : status;
      alerts.push({
        type: 'heart_rate',
        message: `Heart rate is ${heartRate < 60 ? 'slightly low' : 'slightly elevated'}`,
        severity: 'warning'
      });
    }
  }

  // Oxygen Level Evaluation (Normal: 95-100%)
  if (oxygenLevel < 95) {
    if (oxygenLevel < 90) {
      status = 'Critical';
      alerts.push({
        type: 'oxygen',
        message: 'Oxygen level is critically low. Seek medical attention.',
        severity: 'critical'
      });
    } else {
      status = status === 'Normal' ? 'Warning' : status;
      alerts.push({
        type: 'oxygen',
        message: 'Oxygen level is slightly low',
        severity: 'warning'
      });
    }
  }

  // Temperature Evaluation (Normal: 36.5-37.5°C)
  if (temperature < 36.5 || temperature > 37.5) {
    if (temperature < 35 || temperature > 39) {
      status = 'Critical';
      alerts.push({
        type: 'temperature',
        message: `Body temperature is ${temperature < 35 ? 'dangerously low' : 'dangerously high'}`,
        severity: 'critical'
      });
    } else {
      status = status === 'Normal' ? 'Warning' : status;
      alerts.push({
        type: 'temperature',
        message: `Body temperature is slightly ${temperature < 36.5 ? 'low' : 'high'}`,
        severity: 'warning'
      });
    }
  }

  return { status, alerts };
};

/**
 * Gets personalized health recommendations based on metrics
 * @param {Object} metrics - Health metrics
 * @returns {Object} - {exercise, lifestyle, diet}
 */
export const getHealthRecommendations = (metrics) => {
  const { heartRate = 0, oxygenLevel = 0, temperature = 0 } = metrics;
  const recommendations = {
    exercise: [],
    lifestyle: [],
    diet: [],
    disclaimer: 'These are advisory insights. Consult a healthcare professional for personalized medical advice.'
  };

  // Exercise Recommendations based on Heart Rate
  if (heartRate < 60) {
    recommendations.exercise.push('Increase cardio activity: 30 mins of walking or light jogging daily');
    recommendations.lifestyle.push('Gradually increase physical activity intensity');
  } else if (heartRate > 100) {
    recommendations.exercise.push('Practice stress-reducing exercises: Yoga, tai chi, or meditation');
    recommendations.lifestyle.push('Take regular breaks to reduce stress');
  } else {
    recommendations.exercise.push('Maintain current activity level: 150 mins moderate exercise weekly');
  }

  // Lifestyle Recommendations based on Temperature
  if (temperature > 37.5) {
    recommendations.lifestyle.push('Stay hydrated: Drink 10+ glasses of water daily');
    recommendations.lifestyle.push('Rest in a cool environment');
    recommendations.lifestyle.push('Avoid strenuous activities');
  } else if (temperature < 36.5) {
    recommendations.lifestyle.push('Keep yourself warm and comfortable');
    recommendations.lifestyle.push('Wear appropriate clothing for weather');
  }

  // Common lifestyle guidelines
  recommendations.lifestyle.push('Sleep: 7-8 hours nightly');
  recommendations.lifestyle.push('Stress management: 10 mins meditation or mindfulness daily');

  // Dietary Recommendations based on Oxygen Level
  if (oxygenLevel < 95) {
    recommendations.diet.push('Increase iron-rich foods: Spinach, lentils, red meat');
    recommendations.diet.push('Include vitamin C foods to enhance iron absorption');
  } else {
    recommendations.diet.push('Maintain balanced nutrition with all food groups');
  }

  // General diet recommendations
  recommendations.diet.push('Stay hydrated: 8-10 glasses of water daily');
  recommendations.diet.push('Reduce caffeine intake');
  recommendations.diet.push('Eat fruits, vegetables, and whole grains');

  return recommendations;
};

/**
 * Gets color coding for health status
 * @param {String} status - 'Normal', 'Warning', or 'Critical'
 * @returns {Object} - {bgColor, textColor, badgeColor}
 */
export const getStatusColors = (status) => {
  const colorMap = {
    Normal: {
      bgColor: 'bg-emerald-50 dark:bg-emerald-900/30',
      textColor: 'text-emerald-700 dark:text-emerald-400',
      badgeColor: 'bg-emerald-500',
      borderColor: 'border-emerald-200 dark:border-emerald-700'
    },
    Warning: {
      bgColor: 'bg-amber-50 dark:bg-amber-900/30',
      textColor: 'text-amber-700 dark:text-amber-400',
      badgeColor: 'bg-amber-500',
      borderColor: 'border-amber-200 dark:border-amber-700'
    },
    Critical: {
      bgColor: 'bg-red-50 dark:bg-red-900/30',
      textColor: 'text-red-700 dark:text-red-400',
      badgeColor: 'bg-red-500',
      borderColor: 'border-red-200 dark:border-red-700'
    }
  };

  return colorMap[status] || colorMap['Normal'];
};

/**
 * Formats recommendation array into readable text
 * @param {Array} recommendations - Array of recommendation strings
 * @returns {String} - Formatted recommendation text
 */
export const formatRecommendations = (recommendations) => {
  return recommendations
    .map((rec, idx) => `${idx + 1}. ${rec}`)
    .join('\n');
};

/**
 * Gets emoji indicator for health status
 * @param {String} status - 'Normal', 'Warning', or 'Critical'
 * @returns {String} - Emoji representation
 */
export const getStatusEmoji = (status) => {
  const emojiMap = {
    Normal: '✅',
    Warning: '⚠️',
    Critical: '🚨'
  };
  return emojiMap[status] || '❓';
};

/**
 * Calculates overall health score (0-100)
 * @param {Object} metrics - Health metrics
 * @returns {Number} - Health score
 */
export const calculateHealthScore = (metrics) => {
  const { heartRate = 75, oxygenLevel = 98, temperature = 37 } = metrics;
  let score = 100;

  // Deduct points for out-of-range metrics
  if (heartRate < 60 || heartRate > 100) score -= 10;
  if (heartRate < 50 || heartRate > 120) score -= 20;

  if (oxygenLevel < 95) score -= 15;
  if (oxygenLevel < 90) score -= 30;

  if (temperature < 36.5 || temperature > 37.5) score -= 10;
  if (temperature < 35 || temperature > 39) score -= 25;

  return Math.max(0, Math.min(100, score));
};

export default {
  evaluateHealthStatus,
  getHealthRecommendations,
  getStatusColors,
  formatRecommendations,
  getStatusEmoji,
  calculateHealthScore
};
