import { useState, useEffect, useCallback } from 'react';

interface Location {
  latitude: number;
  longitude: number;
}

interface ARNavigationState {
  userLocation: Location | null;
  distance: number | null;
  bearing: number | null;
  isNearby: boolean;
  error: string | null;
  loading: boolean;
}

/**
 * Hook para navegação em AR com GPS
 * Calcula distância e direção entre usuário e imóvel
 */
export function useARNavigation(propertyLocation: Location | null) {
  const [state, setState] = useState<ARNavigationState>({
    userLocation: null,
    distance: null,
    bearing: null,
    isNearby: false,
    error: null,
    loading: true,
  });

  // Inicializar geolocalização
  useEffect(() => {
    if (!navigator.geolocation) {
      setState(prev => ({
        ...prev,
        error: 'Geolocalização não disponível',
        loading: false,
      }));
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const userLoc: Location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        setState(prev => ({
          ...prev,
          userLocation: userLoc,
          loading: false,
          error: null,
        }));
      },
      (error) => {
        setState(prev => ({
          ...prev,
          error: `Erro de geolocalização: ${error.message}`,
          loading: false,
        }));
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  // Calcular distância e direção
  useEffect(() => {
    if (!state.userLocation || !propertyLocation) return;

    const distance = calculateDistance(
      state.userLocation.latitude,
      state.userLocation.longitude,
      propertyLocation.latitude,
      propertyLocation.longitude
    );

    const bearing = calculateBearing(
      state.userLocation.latitude,
      state.userLocation.longitude,
      propertyLocation.latitude,
      propertyLocation.longitude
    );

    const isNearby = distance < 0.1; // Menos de 100 metros

    setState(prev => ({
      ...prev,
      distance,
      bearing,
      isNearby,
    }));
  }, [state.userLocation, propertyLocation]);

  return state;
}

/**
 * Calcula distância em km entre dois pontos (Haversine formula)
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Raio da Terra em km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calcula bearing (direção) entre dois pontos
 */
function calculateBearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  const bearing = Math.atan2(y, x);
  return (toDeg(bearing) + 360) % 360;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

function toDeg(rad: number): number {
  return rad * (180 / Math.PI);
}
