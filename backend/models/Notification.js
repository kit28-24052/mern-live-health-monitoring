const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['emergency', 'missed-medicine', 'scheduled-reminder', 'normal'],
        default: 'normal'
    },
    severity: {
        type: String,
        enum: ['critical', 'warning', 'info'],
        default: 'info'
    },
    medicine: String,
    dosage: String,
    message: {
        type: String,
        required: true
    },
    recommendation: String,
    confidence: {
        type: Number,
        min: 0,
        max: 100
    },
    metrics: {
        heartRate: Number,
        bloodPressure: {
            systolic: Number,
            diastolic: Number
        },
        temperature: Number,
        oxygenLevel: Number,
        stepCount: Number,
        bmi: Number
    },
    read: {
        type: Boolean,
        default: false
    },
    actionTaken: {
        type: Boolean,
        default: false
    },
    actionType: String,
    actionTimestamp: Date,
    createdAt: {
        type: Date,
        default: Date.now
    },
    expiresAt: {
        type: Date,
        default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) // Expires in 24 hours
    }
});

// Auto-delete notifications after 24 hours
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Notification', notificationSchema);
