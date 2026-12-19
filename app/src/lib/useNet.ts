// Provided code: you do not need to change this file.
// Turns the NetInfo state into the connection part of the Net value used by Task 1.
// The latency part comes from lib/latencyStore.
import { NetInfoStateType, useNetInfo } from '@react-native-community/netinfo';
import type { Net } from '@/tasks/network';

export function useNet(): Pick<Net, 'type' | 'isConnected'> & { details: string } {
  const info = useNetInfo();

  let type: Net['type'] = 'none';
  if (info.type === NetInfoStateType.cellular) type = 'cellular';
  // Simulators and browsers often report ethernet or other: treat them as Wi-Fi.
  else if (info.type !== NetInfoStateType.none && info.type !== NetInfoStateType.unknown) type = 'wifi';

  let details = String(info.type);
  if (info.type === NetInfoStateType.wifi && info.details.frequency) details = `wifi · ${info.details.frequency} MHz`;
  if (info.type === NetInfoStateType.cellular && info.details.cellularGeneration) {
    details = `cellular · ${info.details.cellularGeneration.toUpperCase()}`;
  }

  return { type, isConnected: info.isConnected === true, details };
}
