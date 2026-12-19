// Provided code: you do not need to change this file.
// Every REST request to the CanteenQ server goes through here.
import { API_URL } from './config';
import { STUDENT_INDEX } from './student';

export type MenuItem = {
  id: string;
  name: string;
  price: number; // LKR
  emoji: string;
  photoId: number;
};

export type Menu = { updatedAt: number; items: MenuItem[] };

export type Queue = { ordersAhead: number; waitMinutes: number; at: number };

export type Order = {
  id: string;
  user: string | null; // index number of the student who ordered
  item: { id: string; name: string; price: number; emoji: string };
  secondsLeft: number;
  status: 'preparing' | 'ready';
  placedAt: number;
};

// fetch() has no timeout of its own: on a dead link it can hang for minutes.
async function request<T>(path: string, init?: RequestInit, ms = 8000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal });
    if (!res.ok) throw new Error(`Server replied ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export const fetchMenu = () => request<Menu>('/menu');

export const fetchQueue = () => request<Queue>('/queue');

export const placeOrder = (itemId: string) =>
  request<Order>('/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ itemId, user: STUDENT_INDEX }),
  });

export const PING_URL = `${API_URL}/ping`;

// Menu photos come from picsum.photos at the width chosen by networkPlan (Task 1).
export const photoUrl = (item: MenuItem, width: number) =>
  `https://picsum.photos/id/${item.photoId}/${width}/${Math.round(width * 0.5)}`;
