import AsyncStorage from '@react-native-async-storage/async-storage';
import { Favorite } from '@/types';

const KEY = 'trak:favorites:v1';

export async function listFavorites(): Promise<Favorite[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Favorite[];
  } catch {
    return [];
  }
}

export async function addFavorite(fav: Omit<Favorite, 'id' | 'addedAt'>): Promise<Favorite> {
  const existing = await listFavorites();
  const id = `${fav.agency}:${fav.stationId}:${fav.routeFilter ?? '*'}`;
  if (existing.some((f) => f.id === id)) {
    return existing.find((f) => f.id === id)!;
  }
  const created: Favorite = { ...fav, id, addedAt: Date.now() };
  const next = [...existing, created];
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return created;
}

export async function removeFavorite(id: string): Promise<void> {
  const existing = await listFavorites();
  const next = existing.filter((f) => f.id !== id);
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
}

export async function isFavorite(id: string): Promise<boolean> {
  const existing = await listFavorites();
  return existing.some((f) => f.id === id);
}
