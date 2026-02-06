const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const HealthMetric = require('./models/HealthMetric');
const Notification = require('./models/Notification');
const { generateData } = require('./dataGenerator');
const { analyzeVitals, detectMissedMedicine, generateNotification, generateScheduledReminder } = require('./utils/vitalMonitoring');
require('dotenv').config();

const app = express();
app.use(express.json()); // Enable JSON parsing
app.use(cors());

// Routes
const authRoutes = require('./routes/auth');
const notificationRoutes = require('./routes/notifications');
app.use('/api/auth', authRoutes);
app.use('/api/notifications', notificationRoutes);

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  let lastMetrics = null;

  const dataInterval = setInterval(async () => {
    // Step 1: Generate/receive vital data
    const healthData = generateData();

    // Step 2: Analyze vitals against thresholds
    const vitalAnalysis = analyzeVitals(healthData);

    // Emit data for real-time update
    socket.emit('healthDataUpdate', {
      ...healthData,
      vitalAnalysis
    });

    // Save to MongoDB for persistence
    try {
      const metric = new HealthMetric(healthData);
      await metric.save();
    } catch (err) {
      console.error('Error saving to MongoDB:', err);
    }

    lastMetrics = healthData;
  }, 1000);

  // Listen for medicine reminders from client and check adherence
  socket.on('checkAdherence', async (data) => {
    try {
      const { userId, reminders } = data;
      const notifications = [];

      if (lastMetrics && reminders && Array.isArray(reminders)) {
        // Step 3-5: Check each reminder against current metrics
        for (const reminder of reminders) {
          // Check for missed medicine
          const detection = detectMissedMedicine(lastMetrics, reminder);
          
          if (detection.shouldAlert) {
            const notif = generateNotification(detection, reminder, lastMetrics);
            if (notif) {
              notifications.push(notif);
              
              // Step 5: Save to MongoDB
              if (userId) {
                try {
                  const savedNotif = new Notification({
                    userId,
                    ...notif
                  });
                  await savedNotif.save();
                } catch (err) {
                  console.error('Error saving notification:', err);
                }
              }
            }
          }

          // Check for scheduled reminders
          const scheduledReminder = generateScheduledReminder(reminder);
          if (scheduledReminder) {
            notifications.push(scheduledReminder);

            if (userId) {
              try {
                const savedNotif = new Notification({
                  userId,
                  ...scheduledReminder
                });
                await savedNotif.save();
              } catch (err) {
                console.error('Error saving reminder notification:', err);
              }
            }
          }
        }
      }

      // Emit notifications back to client
      if (notifications.length > 0) {
        socket.emit('medicationNotifications', {
          count: notifications.length,
          notifications
        });
      }
    } catch (err) {
      console.error('Error checking adherence:', err);
      socket.emit('error', { message: 'Error checking adherence' });
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
    clearInterval(dataInterval);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
