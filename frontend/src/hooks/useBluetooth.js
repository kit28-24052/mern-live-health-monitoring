import { useState, useCallback, useRef, useEffect } from 'react';

export const useBluetooth = () => {
    const [isConnected, setIsConnected] = useState(false);
    const [heartRate, setHeartRate] = useState(null);
    const [batteryLevel, setBatteryLevel] = useState(null);
    const [deviceName, setDeviceName] = useState('');
    const [error, setError] = useState(null);
    const deviceRef = useRef(null);
    const serverRef = useRef(null);

    const parseHeartRate = (value) => {
        // In Chrome 50+, a DataView is returned instead of an ArrayBuffer.
        value = value.buffer ? value : new DataView(value);
        let flags = value.getUint8(0);
        let rate16Bits = flags & 0x1;
        let result = {};
        let index = 1;

        if (rate16Bits) {
            result.heartRate = value.getUint16(index, /*littleEndian=*/true);
            index += 2;
        } else {
            result.heartRate = value.getUint8(index);
            index += 1;
        }

        return result.heartRate;
    };

    const handleHeartRateChanged = (event) => {
        const value = event.target.value;
        const hr = parseHeartRate(value);
        setHeartRate(hr);
        console.log('Bluetooth HR:', hr);
    };

    const connectToDevice = useCallback(async () => {
        try {
            setError(null);

            // 1. Request Device
            console.log('Requesting Bluetooth Device...');
            const device = await navigator.bluetooth.requestDevice({
                filters: [{ services: ['heart_rate'] }],
                optionalServices: ['battery_service']
            });

            deviceRef.current = device;
            setDeviceName(device.name);

            device.addEventListener('gattserverdisconnected', onDisconnected);

            // 2. Connect to GATT Server
            console.log('Connecting to GATT Server...');
            const server = await device.gatt.connect();
            serverRef.current = server;

            // 3. Get Heart Rate Service
            console.log('Getting Heart Rate Service...');
            const service = await server.getPrimaryService('heart_rate');

            // 4. Get Heart Rate Measurement Characteristic
            console.log('Getting Heart Rate Measurement Characteristic...');
            const characteristic = await service.getCharacteristic('heart_rate_measurement');

            // 5. Start Notifications
            console.log('Starting Notifications...');
            await characteristic.startNotifications();
            characteristic.addEventListener('characteristicvaluechanged', handleHeartRateChanged);

            setIsConnected(true);
            console.log('Bluetooth Connected!');

        } catch (err) {
            console.error('Bluetooth Error:', err);
            setError(err.message);
            setIsConnected(false);
        }
    }, []);

    const onDisconnected = () => {
        console.log('Bluetooth Device Disconnected');
        setIsConnected(false);
        setHeartRate(null);
        setDeviceName('');
        deviceRef.current = null;
    };

    const disconnectDevice = useCallback(() => {
        if (deviceRef.current && deviceRef.current.gatt.connected) {
            deviceRef.current.gatt.disconnect();
        }
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (deviceRef.current && deviceRef.current.gatt.connected) {
                deviceRef.current.gatt.disconnect();
            }
        };
    }, []);

    return {
        connectToDevice,
        disconnectDevice,
        isConnected,
        heartRate,
        deviceName,
        error
    };
};
