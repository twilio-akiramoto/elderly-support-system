import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Intent: API client for iPhone app
// Communicates with backend to fetch daily content
const API_BASE_URL = 'http://localhost:3000/api'; // Update for production

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Get elderly ID from local storage
async function getElderlyId() {
  try {
    const elderlyId = await AsyncStorage.getItem('elderlyId');
    return elderlyId;
  } catch (error) {
    console.error('Failed to get elderly ID:', error);
    return null;
  }
}

// Get today's daily content
export async function getDailyContent() {
  const elderlyId = await getElderlyId();
  if (!elderlyId) {
    throw new Error('Elderly ID not configured');
  }

  return api.get(`/daily-content/today/${elderlyId}`);
}

// Get content history
export async function getContentHistory(limit = 30) {
  const elderlyId = await getElderlyId();
  if (!elderlyId) {
    throw new Error('Elderly ID not configured');
  }

  return api.get(`/daily-content/history/${elderlyId}`, {
    params: { limit }
  });
}

// Mark content as viewed
export async function markContentViewed(contentId) {
  return api.post(`/daily-content/viewed/${contentId}`);
}

// Toggle favorite
export async function toggleFavorite(contentId, favorite) {
  return api.post(`/daily-content/favorite/${contentId}`, { favorite });
}

// Register device token for push notifications
export async function registerDeviceToken(token) {
  const elderlyId = await getElderlyId();
  if (!elderlyId) {
    throw new Error('Elderly ID not configured');
  }

  return api.post(`/daily-content/register-device`, {
    elderlyId,
    deviceToken: token
  });
}

export default api;
