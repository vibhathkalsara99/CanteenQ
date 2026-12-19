// Provided code: you do not need to change this file.
//
// Where is the CanteenQ server?
// 1. EXPO_PUBLIC_API_URL, if you set it, e.g.
//      EXPO_PUBLIC_API_URL=http://192.168.1.7:8080 npx expo start
// 2. Otherwise the computer that runs Metro (npx expo start), port 8080.
//    This works for the iOS Simulator, the Android emulator, the web browser and
//    Expo Go on a phone on the same Wi-Fi, because they all load the app from it.
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { STUDENT_INDEX } from './student';

const PORT = 8080;

function devHost(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined') return window.location.hostname;
  const hostUri = Constants.expoConfig?.hostUri; // e.g. "192.168.1.7:8081", only in development
  if (hostUri) return hostUri.split(':')[0];
  return Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
}

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || `http://${devHost()}:${PORT}`).replace(/\/+$/, '');

// http → ws, https → wss. ?user= tells the kitchen which student is chatting.
export const WS_URL = `${API_URL.replace(/^http/, 'ws')}/chat${STUDENT_INDEX ? `?user=${STUDENT_INDEX}` : ''}`;
