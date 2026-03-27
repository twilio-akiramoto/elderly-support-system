import { useEffect, useRef } from 'react';

/**
 * Custom hook for handling alert notifications (sound + browser notifications)
 *
 * @param {Array} alerts - Current active alerts
 * @param {boolean} enabled - Whether notifications are enabled
 * @returns {Object} - Notification status and controls
 */
export function useAlertNotifications(alerts = [], enabled = true) {
  const previousAlertCount = useRef(0);
  const audioRef = useRef(null);
  const hasPlayedSound = useRef(false);

  // Initialize audio on mount
  useEffect(() => {
    // Create audio element for alert sound
    audioRef.current = new Audio('/sounds/alert.mp3');
    audioRef.current.loop = false;
    audioRef.current.volume = 0.8;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Request notification permission on mount if not already granted
  useEffect(() => {
    if (enabled && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [enabled]);

  // Monitor alerts for changes
  useEffect(() => {
    if (!enabled || !alerts) return;

    const currentAlertCount = alerts.length;
    const soundEnabled = localStorage.getItem('soundAlerts') !== 'false';
    const browserNotificationsEnabled = 'Notification' in window && Notification.permission === 'granted';

    // New alert detected (count increased)
    if (currentAlertCount > previousAlertCount.current) {
      const newAlerts = alerts.slice(0, currentAlertCount - previousAlertCount.current);

      // Play sound if enabled
      if (soundEnabled && audioRef.current && !hasPlayedSound.current) {
        audioRef.current.play().catch(error => {
          console.warn('Failed to play alert sound:', error);
        });
        hasPlayedSound.current = true;
      }

      // Show browser notifications
      if (browserNotificationsEnabled) {
        newAlerts.forEach(alert => {
          new Notification('🚨 Emergency Alert', {
            body: `${alert.alert_type}: ${alert.message}`,
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            tag: `alert-${alert.id}`,
            requireInteraction: true,
            silent: false
          });
        });
      }
    }

    // All alerts cleared
    if (currentAlertCount === 0 && previousAlertCount.current > 0) {
      hasPlayedSound.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    }

    previousAlertCount.current = currentAlertCount;
  }, [alerts, enabled]);

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  };

  const testNotification = () => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Test Notification', {
        body: 'This is a test notification from the Elderly Support System.',
        icon: '/favicon.ico'
      });
    }
  };

  const testSound = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(error => {
        console.warn('Failed to play test sound:', error);
      });
    }
  };

  return {
    notificationPermission: 'Notification' in window ? Notification.permission : 'unsupported',
    requestNotificationPermission,
    testNotification,
    testSound
  };
}
