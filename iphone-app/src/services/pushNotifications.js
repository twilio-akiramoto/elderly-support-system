import PushNotificationIOS from '@react-native-community/push-notification-ios';
import { registerDeviceToken } from './api';

// Intent: Handle push notifications for daily content delivery
// Registers device token and handles notification events
class PushNotificationService {
  configure() {
    PushNotificationIOS.addEventListener('register', (token) => {
      console.log('Device token:', token);
      // Save token to backend
      registerDeviceToken(token).catch(console.error);
    });

    PushNotificationIOS.addEventListener('notification', (notification) => {
      console.log('Notification received:', notification);
      // Handle notification (e.g., refresh content)
      notification.finish(PushNotificationIOS.FetchResult.NoData);
    });

    PushNotificationIOS.addEventListener('registrationError', (error) => {
      console.error('Registration error:', error);
    });

    // Request permissions
    PushNotificationIOS.requestPermissions({
      alert: true,
      badge: true,
      sound: true
    });
  }

  checkPermissions() {
    PushNotificationIOS.checkPermissions((permissions) => {
      console.log('Push notification permissions:', permissions);
    });
  }
}

export default new PushNotificationService();
