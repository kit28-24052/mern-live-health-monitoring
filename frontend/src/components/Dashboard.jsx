import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { Activity, Heart, Thermometer, Droplets, Footprints, Scale, LogOut, Bluetooth, BluetoothOff, BarChart3, Sun, Moon, Settings, User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MetricCard from './MetricCard';
import LiveChart from './LiveChart';
import HealthInsights from './HealthInsights';
import { useBluetooth } from '../hooks/useBluetooth';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const socket = io('http://localhost:5000');

const Dashboard = () => {
    const [data, setData] = useState(null);
    const [history, setHistory] = useState([]);
    const [profile, setProfile] = useState(null); // NEW: Profile state
    const navigate = useNavigate();
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
    const { theme, toggleTheme } = useTheme();

    // Bluetooth Hook
    const { connectToDevice, disconnectDevice, isConnected, heartRate: bleHeartRate, deviceName, error: bleError } = useBluetooth();

    // Chart Configuration
    const [activeMetric, setActiveMetric] = useState('heartRate');

    const metricsConfig = {
        heartRate: { label: 'Heart Rate', color: '#10b981', unit: 'BPM', domain: [40, 160] },
        oxygenLevel: { label: 'Oxygen Level', color: '#0ea5e9', unit: '%', domain: [80, 100] },
        temperature: { label: 'Temperature', color: '#f59e0b', unit: '°C', domain: [35, 40] },
        stepCount: { label: 'Steps', color: '#8b5cf6', unit: 'steps', domain: [0, 10000] } // NEW
    };

    useEffect(() => {
        // Fetch User Profile
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('auth-token');
                if (!token) return;
                const res = await fetch('http://localhost:5000/api/health/profile', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const resData = await res.json();
                if (resData.success) {
                    setProfile(resData.profile);
                }
            } catch (err) {
                console.error("Error fetching profile", err);
            }
        };
        fetchProfile();

        socket.on('healthDataUpdate', (newData) => {
            const finalData = isConnected && bleHeartRate ? { ...newData, heartRate: bleHeartRate } : newData;

            setData(finalData);
            setHistory(prev => {
                const next = [...prev, finalData];
                if (next.length > 20) return next.slice(1);
                return next;
            });
        });

        return () => socket.off('healthDataUpdate');
    }, [isConnected, bleHeartRate]);

    const handleLogout = () => {
        localStorage.removeItem('auth-token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (!data) {
        return (
            <div className="flex flex-col justify-center items-center h-screen bg-app text-primary transition-colors duration-300">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="mb-4"
                >
                    <Heart size={48} className="text-red-500" />
                </motion.div>
                <p className="text-xl font-semibold animate-pulse">Connecting to Live Health Stream...</p>
            </div>
        );
    }

    const displayHeartRate = (isConnected && bleHeartRate) ? bleHeartRate : data.heartRate;
    const isRealTime = isConnected && bleHeartRate;

    return (
        <div className="min-h-screen bg-app p-5 md:p-8 font-sans text-primary transition-colors duration-300">
            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <motion.header
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 md:mb-14 gap-6"
                >
                    <div className="w-full">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="p-1 rounded-xl shadow-lg bg-gradient-to-br from-blue-500 to-cyan-500 overflow-hidden w-12 h-12 flex items-center justify-center">
                                        {user?.picture ? (
                                            <img src={user.picture} alt="Profile" className="w-full h-full object-cover rounded-lg" />
                                        ) : (
                                            <UserIcon size={24} className="text-white" />
                                        )}
                                    </div>
                                    <div>
                                        <h1 className="text-3xl md:text-4xl font-black text-primary leading-tight">
                                            Health Monitor
                                        </h1>
                                        <p className="text-sm text-secondary font-medium">Welcome back, {user?.name || user?.username || 'User'}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 text-secondary text-sm">
                                    <div className={`w-2.5 h-2.5 rounded-full animate-pulse-subtle shadow-lg ${isConnected ? 'bg-emerald-500' : 'bg-blue-500'
                                        }`}></div>
                                    <span className="font-medium">
                                        {isConnected ? `🔗 Connected to ${deviceName || 'Device'}` : '📡 Real-time tracking active'}
                                    </span>
                                </div>
                                {bleError && (
                                    <p className="text-red-500 text-xs mt-2 font-semibold">⚠️ Bluetooth Error: {bleError}</p>
                                )}
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-3">
                                {/* Theme Toggle */}
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={toggleTheme}
                                    className="p-2.5 bg-card border border-light hover:bg-slate-100 dark:hover:bg-slate-700 text-secondary rounded-xl transition-all shadow-sm"
                                    title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                                >
                                    {theme === 'dark' ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} />}
                                </motion.button>

                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={isConnected ? disconnectDevice : connectToDevice}
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition-all shadow-md border ${isConnected
                                        ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                                        : 'bg-card text-secondary border-light hover:bg-slate-50 dark:hover:bg-slate-800'
                                        }`}
                                >
                                    {isConnected ? <Bluetooth size={18} /> : <BluetoothOff size={18} />}
                                    <span className="hidden sm:inline text-sm font-bold">
                                        {isConnected ? 'Connected' : 'Connect'}
                                    </span>
                                </motion.button>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => navigate('/routine')}
                                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold shadow-lg shadow-blue-500/30 transition-all"
                                >
                                    <Activity size={18} />
                                    <span className="hidden sm:inline text-sm">Routine</span>
                                </motion.button>

                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleLogout}
                                    className="p-2.5 bg-card border border-light hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 rounded-xl transition-all shadow-sm"
                                    title="Logout"
                                >
                                    <LogOut size={20} />
                                </motion.button>
                            </div>
                        </div>
                    </div>
                </motion.header>

                {/* Vital Signs Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-12"
                >
                    <div className="flex items-center gap-3 mb-7">
                        <div className="p-2.5 bg-red-100 dark:bg-red-900/30 rounded-lg">
                            <Heart size={20} className="text-red-600 dark:text-red-400" />
                        </div>
                        <h3 className="text-2xl font-bold text-primary">Vital Signs</h3>
                        <div className="h-0.5 bg-gradient-to-r from-slate-200 dark:from-slate-700 to-transparent flex-grow rounded-full"></div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <MetricCard
                            title={isRealTime ? "Heart Rate (BLE)" : "Heart Rate"}
                            value={displayHeartRate}
                            unit="BPM"
                            icon={Heart}
                            color="#10b981"
                            bgColor="bg-emerald-50 dark:bg-emerald-900/20"
                            onClick={() => setActiveMetric('heartRate')}
                            isSelected={activeMetric === 'heartRate'}
                        />
                        <MetricCard
                            title="Blood Pressure"
                            value={`${data.bloodPressure.systolic}/${data.bloodPressure.diastolic}`}
                            unit="mmHg"
                            icon={Activity}
                            color="#3b82f6"
                            bgColor="bg-blue-50 dark:bg-blue-900/20"
                        />
                        <MetricCard
                            title="Oxygen Level"
                            value={data.oxygenLevel}
                            unit="%"
                            icon={Droplets}
                            color="#0ea5e9"
                            bgColor="bg-sky-50 dark:bg-sky-900/20"
                            onClick={() => setActiveMetric('oxygenLevel')}
                            isSelected={activeMetric === 'oxygenLevel'}
                        />
                    </div>
                </motion.div>



                {/* Health Insights & Notifications */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <HealthInsights data={data} profile={profile} />
                    </motion.div>


                </div>

                {/* Charts & Analytics */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                >
                    {/* Main Chart */}
                    <div className="lg:col-span-2 glass-panel p-8 bg-card">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                    <BarChart3 size={20} className="text-blue-600 dark:text-blue-400" />
                                </div>
                                <h3 className="text-xl font-bold text-primary">
                                    {metricsConfig[activeMetric].label} Trend
                                </h3>
                            </div>
                            <span className="text-xs font-bold px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full">
                                📊 Live Data
                            </span>
                        </div>

                        <div className="w-full h-[300px] mb-6">
                            <LiveChart
                                data={history}
                                dataKey={activeMetric}
                                color={metricsConfig[activeMetric].color}
                                unit={metricsConfig[activeMetric].unit}
                                domain={metricsConfig[activeMetric].domain}
                            />
                        </div>

                        <p className="text-center text-xs text-secondary font-medium">
                            💡 Click the metric cards above to switch between Heart Rate, Oxygen, or Temperature views
                        </p>
                    </div>

                    {/* System Stats */}
                    <div className="space-y-6">
                        <MetricCard
                            title="Temperature"
                            value={data.temperature}
                            unit="°C"
                            icon={Thermometer}
                            color="#f59e0b"
                            bgColor="bg-amber-50 dark:bg-amber-900/20"
                            onClick={() => setActiveMetric('temperature')}
                            isSelected={activeMetric === 'temperature'}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <MetricCard
                                title="Steps Today"
                                value={data.stepCount || 0}
                                unit="steps"
                                icon={Footprints}
                                color="#8b5cf6"
                                bgColor="bg-violet-50 dark:bg-violet-900/20"
                                onClick={() => setActiveMetric('stepCount')}
                                isSelected={activeMetric === 'stepCount'}
                            />
                            <MetricCard
                                title="BMI"
                                value={profile?.bmi || user?.bmi || '--'}
                                unit=""
                                icon={Scale}
                                color="#ec4899"
                                bgColor="bg-pink-50 dark:bg-pink-900/20"
                            />
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
