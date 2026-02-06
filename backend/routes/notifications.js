const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const jwt = require('jsonwebtoken');

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
        req.userId = decoded.userId;
        next();
    } catch (err) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

/**
 * POST /api/notifications
 * Save a notification to database
 * Supports all notification types including new ones:
 * - abnormal-heart-rate
 * - inactivity-alert
 * - exercise-reminder
 */
router.post('/', verifyToken, async (req, res) => {
    try {
        const { 
            type, 
            severity, 
            medicine, 
            dosage, 
            message, 
            recommendation, 
            confidence, 
            metrics,
            dataSource // NEW: track data source
        } = req.body;

        const notification = new Notification({
            userId: req.userId,
            type,
            severity,
            medicine,
            dosage,
            message,
            recommendation,
            confidence,
            metrics,
            dataSource: dataSource || 'bluetooth'
        });

        await notification.save();
        res.status(201).json({
            success: true,
            notification,
            message: 'Notification saved successfully'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

/**
 * GET /api/notifications
 * Get all unread notifications for current user
 */
router.get('/', verifyToken, async (req, res) => {
    try {
        const notifications = await Notification.find({
            userId: req.userId,
            read: false
        })
        .sort({ createdAt: -1 })
        .limit(20);

        res.json({
            success: true,
            count: notifications.length,
            notifications
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

/**
 * GET /api/notifications/history
 * Get notification history for current user
 * NEW: Filter by notification type for extended features
 */
router.get('/history', verifyToken, async (req, res) => {
    try {
        const days = req.query.days || 7;
        const type = req.query.type; // NEW: optional type filter
        const dateFilter = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

        let query = {
            userId: req.userId,
            createdAt: { $gte: dateFilter }
        };

        if (type) {
            query.type = type;
        }

        const notifications = await Notification.find(query)
        .sort({ createdAt: -1 })
        .limit(100);

        // Group by type
        const grouped = {
            emergency: notifications.filter(n => n.type === 'emergency'),
            missedMedicine: notifications.filter(n => n.type === 'missed-medicine'),
            scheduledReminder: notifications.filter(n => n.type === 'scheduled-reminder'),
            abnormalHeartRate: notifications.filter(n => n.type === 'abnormal-heart-rate'), // NEW
            inactivityAlert: notifications.filter(n => n.type === 'inactivity-alert'), // NEW
            exerciseReminder: notifications.filter(n => n.type === 'exercise-reminder'), // NEW
            normal: notifications.filter(n => n.type === 'normal')
        };

        res.json({
            success: true,
            period: `Last ${days} days`,
            totalNotifications: notifications.length,
            grouped,
            notifications
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

/**
 * PATCH /api/notifications/:id/read
 * Mark notification as read
 */
router.patch('/:id/read', verifyToken, async (req, res) => {
    try {
        const notification = await Notification.findByIdAndUpdate(
            req.params.id,
            { read: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        res.json({
            success: true,
            notification
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

/**
 * PATCH /api/notifications/:id/action
 * Record action taken on notification
 */
router.patch('/:id/action', verifyToken, async (req, res) => {
    try {
        const { actionType } = req.body;

        const notification = await Notification.findByIdAndUpdate(
            req.params.id,
            {
                actionTaken: true,
                actionType,
                actionTimestamp: new Date(),
                read: true
            },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        res.json({
            success: true,
            notification,
            message: `Action recorded: ${actionType}`
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

/**
 * DELETE /api/notifications/:id
 * Delete a notification
 */
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const notification = await Notification.findByIdAndDelete(req.params.id);

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        res.json({
            success: true,
            message: 'Notification deleted'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

/**
 * GET /api/notifications/stats
 * Get notification statistics
 */
router.get('/stats', verifyToken, async (req, res) => {
    try {
        const stats = await Notification.aggregate([
            { $match: { userId: require('mongoose').Types.ObjectId(req.userId) } },
            {
                $group: {
                    _id: '$type',
                    count: { $sum: 1 },
                    unreadCount: {
                        $sum: { $cond: ['$read', 0, 1] }
                    }
                }
            }
        ]);

        const totalUnread = await Notification.countDocuments({
            userId: req.userId,
            read: false
        });

        res.json({
            success: true,
            totalUnread,
            byType: stats
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

module.exports = router;
