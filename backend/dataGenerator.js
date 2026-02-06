let dailySteps = 0;

const generateData = () => {
    // Simulate steps increasing (0-5 steps per second)
    dailySteps += Math.floor(Math.random() * 5);

    return {
        heartRate: Math.floor(60 + Math.random() * 40),
        bloodPressure: {
            systolic: Math.floor(110 + Math.random() * 20),
            diastolic: Math.floor(70 + Math.random() * 15)
        },
        oxygenLevel: Math.floor(95 + Math.random() * 5),
        temperature: (36.5 + Math.random() * 1.5).toFixed(1),
        stepCount: dailySteps,
        timestamp: new Date().toLocaleTimeString()
    };
};

module.exports = { generateData };
