import React, { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, Bell, X, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Toast Notification Component
 * Displays alerts, warnings, and notifications
 */
const Toast = ({ notification, onDismiss, onAction }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (notification.autoClose && notification.autoCloseDuration) {
      const timer = setTimeout(() => {
        setIsExiting(true);
        setTimeout(() => onDismiss(notification.id), 300);
      }, notification.autoCloseDuration);

      return () => clearTimeout(timer);
    }
  }, [notification, onDismiss]);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => onDismiss(notification.id), 300);
  };

  const getBgColor = () => {
    switch (notification.severity) {
      case 'critical':
        return 'bg-red-100 border-red-400';
      case 'warning':
        return 'bg-amber-100 border-amber-400';
      case 'info':
        return 'bg-blue-100 border-blue-400';
      default:
        return 'bg-slate-100 border-slate-400';
    }
  };

  const getTextColor = () => {
    switch (notification.severity) {
      case 'critical':
        return 'text-red-800';
      case 'warning':
        return 'text-amber-800';
      case 'info':
        return 'text-blue-800';
      default:
        return 'text-slate-800';
    }
  };

  const getIcon = () => {
    if (notification.type === 'emergency') {
      return <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0" />;
    }
    if (notification.type === 'missed-medicine') {
      return <Heart className="w-6 h-6 text-amber-600 flex-shrink-0" />;
    }
    if (notification.type === 'scheduled-reminder') {
      return <Bell className="w-6 h-6 text-blue-600 flex-shrink-0" />;
    }
    return <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />;
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 400, y: 0 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        exit={{ opacity: 0, x: 400, y: 0 }}
        transition={{ type: 'spring', stiffness: 100 }}
        className={`${getBgColor()} border-l-4 rounded-lg shadow-xl p-4 mb-3 max-w-md`}
      >
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className="flex-shrink-0">{getIcon()}</div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 className={`font-bold ${getTextColor()}`}>{notification.title}</h3>
            <p className={`text-sm ${getTextColor()} opacity-90 mt-1`}>
              {notification.message}
            </p>

            {/* Recommendation */}
            {notification.recommendation && (
              <div className={`mt-2 p-2 bg-white bg-opacity-50 rounded text-sm ${getTextColor()}`}>
                ✅ <strong>Action:</strong> {notification.recommendation}
              </div>
            )}

            {/* Confidence Badge */}
            {notification.confidence && (
              <div className={`mt-2 text-xs ${getTextColor()} opacity-75`}>
                Confidence: {notification.confidence}%
              </div>
            )}

            {/* Action Buttons */}
            {notification.action && (
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => {
                    if (onAction) onAction(notification);
                    handleDismiss();
                  }}
                  className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded text-sm font-semibold transition-colors"
                >
                  {notification.action}
                </button>
                <button
                  onClick={handleDismiss}
                  className="px-3 py-1 bg-slate-300 hover:bg-slate-400 text-slate-700 rounded text-sm transition-colors"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>

          {/* Close Button */}
          {!notification.action && (
            <button
              onClick={handleDismiss}
              className="flex-shrink-0 text-gray-500 hover:text-gray-700"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

/**
 * Toast Container Component
 * Manages multiple toasts
 */
const ToastContainer = ({ notifications = [], onDismiss, onAction }) => {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-md">
      <AnimatePresence>
        {notifications.map(notification => (
          <Toast
            key={notification.id}
            notification={notification}
            onDismiss={onDismiss}
            onAction={onAction}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export { Toast, ToastContainer };
export default ToastContainer;
