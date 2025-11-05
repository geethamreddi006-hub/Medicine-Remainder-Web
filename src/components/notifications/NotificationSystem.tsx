import React, { useEffect, useState } from 'react';
import { Bell, X, Pill, Clock } from 'lucide-react';
import { useMedicine } from '../../context/MedicineContext';
import { useAuth } from '../../context/AuthContext';

interface NotificationData {
  id: string;
  medicine: string;
  slot: string;
  time: string;
  imageUrl?: string;
  timestamp: number;
}

export const NotificationSystem: React.FC = () => {
  const { medicines } = useMedicine();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Request notification permission on component mount
    const requestPermission = async () => {
      if ('Notification' in window) {
        if (Notification.permission === 'default') {
          const permission = await Notification.requestPermission();
          setPermissionGranted(permission === 'granted');
        } else {
          setPermissionGranted(Notification.permission === 'granted');
        }
      }
    };

    requestPermission();
  }, []);

  useEffect(() => {
    // Update current time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timeInterval);
  }, []);

  useEffect(() => {
    if (!user || medicines.length === 0) return;

    const checkReminders = () => {
      const now = new Date();
      const currentTimeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const currentSeconds = now.getSeconds();
      
      // Only check at the start of each minute (when seconds are 0-2)
      if (currentSeconds > 2) return;

      medicines.forEach(medicine => {
        if (medicine.time === currentTimeString && medicine.isActive) {
          // Check if we already sent a notification for this medicine today
          const today = now.toDateString();
          const notificationKey = `${medicine.id}-${today}`;
          const sentNotifications = JSON.parse(localStorage.getItem('sentNotifications') || '{}');
          
          // For one-time reminders, check if already sent ever
          const oneTimeKey = `${medicine.id}-onetime`;
          
          if (medicine.isDaily) {
            // For daily reminders, check if sent today
            if (sentNotifications[notificationKey]) return;
            sentNotifications[notificationKey] = true;
          } else {
            // For one-time reminders, check if ever sent
            if (sentNotifications[oneTimeKey]) return;
            sentNotifications[oneTimeKey] = true;
          }
          
          localStorage.setItem('sentNotifications', JSON.stringify(sentNotifications));

          // Show browser notification
          if (permissionGranted) {
            const notification = new Notification(`Medicine Reminder - ${medicine.slot}`, {
              body: `${user.name}, it's time for your ${medicine.name}`,
              icon: medicine.imageUrl || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">💊</text></svg>',
              tag: medicine.id,
              requireInteraction: true
            });

            // Auto-close browser notification after 10 seconds
            setTimeout(() => {
              notification.close();
            }, 10000);
          }

          // Show in-app notification
          const inAppNotification: NotificationData = {
            id: `${medicine.id}-${Date.now()}`,
            medicine: medicine.name,
            slot: medicine.slot,
            time: medicine.time,
            imageUrl: medicine.imageUrl,
            timestamp: Date.now()
          };

          setNotifications(prev => [...prev, inAppNotification]);

          // Auto-remove in-app notification after 15 seconds
          setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== inAppNotification.id));
          }, 15000);

          // Play notification sound (if available)
          try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
            audio.play().catch(() => {
              // Ignore audio play errors (browser restrictions)
            });
          } catch (error) {
            // Ignore audio errors
          }
        }
      });
    };

    // Check reminders every second
    const interval = setInterval(checkReminders, 1000);

    return () => clearInterval(interval);
  }, [medicines, user, permissionGranted]);

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour24 = parseInt(hours);
    const ampm = hour24 >= 12 ? 'PM' : 'AM';
    const hour12 = hour24 % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const getSlotColor = (slot: string) => {
    switch (slot) {
      case 'morning':
        return 'border-yellow-500 bg-yellow-50';
      case 'afternoon':
        return 'border-blue-500 bg-blue-50';
      case 'evening':
        return 'border-purple-500 bg-purple-50';
      default:
        return 'border-gray-500 bg-gray-50';
    }
  };

  const getSlotIcon = (slot: string) => {
    switch (slot) {
      case 'morning':
        return '🌅';
      case 'afternoon':
        return '☀️';
      case 'evening':
        return '🌙';
      default:
        return '💊';
    }
  };

  // Show notification permission request if not granted
  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      setPermissionGranted(permission === 'granted');
    }
  };

  return (
    <>
      {/* Notification Permission Banner */}
      {!permissionGranted && 'Notification' in window && (
        <div className="fixed top-0 left-0 right-0 bg-blue-600 text-white p-3 z-50">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Bell className="w-5 h-5" />
              <span className="text-sm">
                Enable notifications to receive medicine reminders even when the app is closed.
              </span>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={requestNotificationPermission}
                className="bg-white text-blue-600 px-3 py-1 rounded text-sm font-medium hover:bg-gray-100 transition-colors"
              >
                Enable
              </button>
              <button
                onClick={() => setPermissionGranted(true)}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Current Time Display */}
      <div className="fixed top-4 left-4 bg-white rounded-lg shadow-md p-3 z-40">
        <div className="flex items-center space-x-2">
          <Clock className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>

      {/* In-App Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-4 max-w-sm">
        {notifications.map(notification => (
          <div
            key={notification.id}
            className={`bg-white rounded-lg shadow-lg border-l-4 p-4 animate-slide-in ${getSlotColor(notification.slot)}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <div className="bg-gradient-to-r from-blue-500 to-teal-500 rounded-full p-2 animate-pulse">
                  <Bell className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-lg">{getSlotIcon(notification.slot)}</span>
                    <h4 className="font-semibold text-gray-900 capitalize">
                      {notification.slot} Medicine
                    </h4>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">
                    <strong>{user?.name}</strong>, it's time for your <strong>{notification.medicine}</strong>
                  </p>
                  <p className="text-xs text-gray-500">
                    Scheduled at {formatTime(notification.time)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => dismissNotification(notification.id)}
                className="text-gray-400 hover:text-gray-600 ml-2 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {notification.imageUrl && (
              <div className="mt-3 flex justify-center">
                <img
                  src={notification.imageUrl}
                  alt={notification.medicine}
                  className="w-16 h-16 object-cover rounded-lg shadow-sm"
                />
              </div>
            )}
            <div className="mt-3 flex space-x-2">
              <button
                onClick={() => dismissNotification(notification.id)}
                className="flex-1 bg-green-500 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-green-600 transition-colors"
              >
                ✓ Taken
              </button>
              <button
                onClick={() => {
                  // Snooze for 5 minutes
                  setTimeout(() => {
                    const snoozeNotification: NotificationData = {
                      ...notification,
                      id: `${notification.id}-snooze-${Date.now()}`,
                      timestamp: Date.now()
                    };
                    setNotifications(prev => [...prev, snoozeNotification]);
                  }, 5 * 60 * 1000);
                  dismissNotification(notification.id);
                }}
                className="flex-1 bg-yellow-500 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-yellow-600 transition-colors"
              >
                ⏰ Snooze 5m
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};