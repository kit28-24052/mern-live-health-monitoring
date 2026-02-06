const mongoose = require('mongoose');

const healthMetricSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    heartRate: Number,
    bloodPressure: {
        systolic: Number,
        diastolic: Number
    },
    oxygenLevel: Number,
    temperature: Number,
    cpuUsage: Number,
    ramUsage: Number,
    timestamp: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('HealthMetric', healthMetricSchema);
