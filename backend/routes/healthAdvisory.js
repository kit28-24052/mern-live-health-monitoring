/**
 * Health Advisory Routes
 * Optional backend endpoint for personalized health recommendations
 * 
 * Add this to backend/routes/healthAdvisory.js
 * Then import and use in backend/server.js:
 *   const healthAdvisoryRoutes = require('./routes/healthAdvisory');
 *   app.use('/api/health', healthAdvisoryRoutes);
 */

const express = require('express');
const router = express.Router();

/**
 * Evaluates health status based on metrics
 * @param {Object} metrics - Health metrics {heartRate, oxygenLevel, temperature}
 * @returns {String} - 'Normal' | 'Warning' | 'Critical'
 */
const evaluateHealthStatus = (metrics) => {
  const { heartRate = 0, oxygenLevel = 0, temperature = 0 } = metrics;
  let status = 'Normal';
  let alertCount = 0;

  // Heart Rate evaluation
  if (heartRate < 60 || heartRate > 100) {
    if (heartRate < 50 || heartRate > 120) {
      status = 'Critical';
      alertCount += 2;
    } else {
      status = 'Warning';
      alertCount += 1;
    }
  }

  // Oxygen Level evaluation
  if (oxygenLevel < 95) {
    if (oxygenLevel < 90) {
      status = 'Critical';
      alertCount += 2;
    } else {
      status = 'Warning';
      alertCount += 1;
    }
  }

  // Temperature evaluation
  if (temperature < 36.5 || temperature > 37.5) {
    if (temperature < 35 || temperature > 39) {
      status = 'Critical';
      alertCount += 2;
    } else {
      status = 'Warning';
      alertCount += 1;
    }
  }

  return { status, alertCount };
};

/**
 * Generates personalized recommendations
 * @param {Object} metrics - Health metrics
 * @returns {Object} - Recommendations object
 */
const generateRecommendations = (metrics) => {
  const { heartRate = 0, oxygenLevel = 0, temperature = 0 } = metrics;
  const recommendations = {
    exercise: [],
    lifestyle: [],
    diet: [],
    warnings: []
  };

  // Exercise recommendations
  if (heartRate < 60) {
    recommendations.exercise.push('Increase cardio activity: 30 mins walking or light jogging daily');
    recommendations.exercise.push('Consider strength training 2-3 times per week');
  } else if (heartRate > 100) {
    recommendations.exercise.push('Practice stress-reducing exercises: Yoga, tai chi, meditation');
    recommendations.exercise.push('Start with light aerobic activities and gradually increase intensity');
  } else {
    recommendations.exercise.push('Maintain current activity level: 150 mins moderate exercise weekly');
    recommendations.exercise.push('Include both cardio and strength training');
  }

  // Lifestyle recommendations
  recommendations.lifestyle.push('Sleep: Aim for 7-8 hours nightly for optimal recovery');
  recommendations.lifestyle.push('Stress management: Practice 10 mins meditation or mindfulness daily');
  
  if (temperature > 37.5) {
    recommendations.lifestyle.push('Stay in a cool environment and avoid strenuous activities');
    recommendations.lifestyle.push('Rest frequently and monitor symptoms');
    recommendations.warnings.push('Elevated temperature detected - monitor for fever');
  }

  recommendations.lifestyle.push('Regular breaks: Take 5 mins break every hour if desk work');
  recommendations.lifestyle.push('Posture: Maintain good posture throughout the day');

  // Dietary recommendations
  if (oxygenLevel < 95) {
    recommendations.diet.push('Increase iron-rich foods: Spinach, lentils, red meat, fortified cereals');
    recommendations.diet.push('Include vitamin C foods to enhance iron absorption: Citrus, berries, tomatoes');
  }

  recommendations.diet.push('Hydration: Drink 8-10 glasses of water daily');
  recommendations.diet.push('Balanced nutrition: Include fruits, vegetables, whole grains, proteins');
  recommendations.diet.push('Limit caffeine intake, especially in evenings');
  recommendations.diet.push('Avoid heavy meals close to bedtime');

  return recommendations;
};

/**
 * GET /api/health/advisory
 * Get personalized health advisory based on current metrics
 * 
 * Query parameters (optional):
 * - heartRate: number
 * - oxygenLevel: number
 * - temperature: number
 * 
 * Example: /api/health/advisory?heartRate=75&oxygenLevel=98&temperature=37.2
 */
router.get('/advisory', (req, res) => {
  try {
    const {
      heartRate = 75,
      oxygenLevel = 98,
      temperature = 37.2
    } = req.query;

    // Convert to numbers
    const metrics = {
      heartRate: parseFloat(heartRate),
      oxygenLevel: parseFloat(oxygenLevel),
      temperature: parseFloat(temperature)
    };

    // Validate metrics
    if (metrics.heartRate < 0 || metrics.heartRate > 200 ||
        metrics.oxygenLevel < 0 || metrics.oxygenLevel > 100 ||
        metrics.temperature < 30 || metrics.temperature > 45) {
      return res.status(400).json({
        success: false,
        message: 'Invalid metric values',
        constraints: {
          heartRate: '0-200 BPM',
          oxygenLevel: '0-100%',
          temperature: '30-45°C'
        }
      });
    }

    // Evaluate status and generate recommendations
    const { status, alertCount } = evaluateHealthStatus(metrics);
    const recommendations = generateRecommendations(metrics);

    res.json({
      success: true,
      data: {
        status,
        alertCount,
        metrics,
        recommendations,
        disclaimer: 'This advisory is for informational purposes only and does not replace professional medical advice. Consult a healthcare provider for medical concerns.',
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating health advisory',
      error: error.message
    });
  }
});

/**
 * POST /api/health/advisory/batch
 * Get advisory for multiple metric readings (for history analysis)
 * 
 * Body: {
 *   readings: [
 *     { heartRate, oxygenLevel, temperature, timestamp },
 *     ...
 *   ]
 * }
 */
router.post('/advisory/batch', (req, res) => {
  try {
    const { readings = [] } = req.body;

    if (!Array.isArray(readings) || readings.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid readings array'
      });
    }

    // Analyze batch readings
    const advisories = readings.map(reading => ({
      ...reading,
      ...evaluateHealthStatus(reading)
    }));

    // Calculate trends
    const avgHeartRate = (readings.reduce((sum, r) => sum + r.heartRate, 0) / readings.length).toFixed(1);
    const avgOxygen = (readings.reduce((sum, r) => sum + r.oxygenLevel, 0) / readings.length).toFixed(1);
    const avgTemp = (readings.reduce((sum, r) => sum + r.temperature, 0) / readings.length).toFixed(1);

    const overallStatus = advisories.some(a => a.status === 'Critical') ? 'Critical'
      : advisories.some(a => a.status === 'Warning') ? 'Warning'
      : 'Normal';

    res.json({
      success: true,
      data: {
        overallStatus,
        totalReadings: readings.length,
        averages: {
          heartRate: avgHeartRate,
          oxygenLevel: avgOxygen,
          temperature: avgTemp
        },
        advisories,
        trend: determineTrend(readings),
        disclaimer: 'This analysis is for informational purposes only. Consult a healthcare provider for medical concerns.'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error analyzing batch readings',
      error: error.message
    });
  }
});

/**
 * Helper function to determine health trend
 */
const determineTrend = (readings) => {
  if (readings.length < 2) return 'insufficient_data';

  const first = readings[0];
  const last = readings[readings.length - 1];

  const heartRateDiff = last.heartRate - first.heartRate;
  const oxygenDiff = last.oxygenLevel - first.oxygenLevel;
  const tempDiff = last.temperature - first.temperature;

  // Simple trend analysis
  if (heartRateDiff > 10 || oxygenDiff < -2 || tempDiff > 0.5) {
    return 'declining';
  } else if (heartRateDiff < -10 || oxygenDiff > 2 || tempDiff < -0.5) {
    return 'improving';
  } else {
    return 'stable';
  }
};

module.exports = router;
