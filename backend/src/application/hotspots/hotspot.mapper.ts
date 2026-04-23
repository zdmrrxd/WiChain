import { HotspotWithOwner, HotspotWithSummary } from '../../domain/repositories/hotspot.repository';
import { calculateDistanceKm } from './haversine';
import { HotspotDetailDto, HotspotListItemDto } from './hotspot.dto';

export const toHotspotListItemDto = (
  hotspot: HotspotWithSummary,
  currentLocation?: { lat: number; lng: number }
): HotspotListItemDto => ({
  id: hotspot.id,
  title: hotspot.title,
  description: hotspot.description,
  city: hotspot.city,
  address: hotspot.address,
  latitude: hotspot.latitude,
  longitude: hotspot.longitude,
  downloadSpeed: hotspot.downloadSpeed,
  uploadSpeed: hotspot.uploadSpeed,
  pricePerHour: hotspot.pricePerHour,
  rating: hotspot.rating,
  reviewCount: hotspot.reviewCount,
  ...(currentLocation
    ? { distanceKm: calculateDistanceKm(currentLocation.lat, currentLocation.lng, hotspot.latitude, hotspot.longitude) }
    : {}),
  status: hotspot.status,
  isOnline: hotspot.isOnline,
  ownerId: hotspot.ownerId,
  createdAt: hotspot.createdAt.toISOString()
});

export const toHotspotDetailDto = (hotspot: HotspotWithOwner): HotspotDetailDto => ({
  id: hotspot.id,
  title: hotspot.title,
  description: hotspot.description,
  city: hotspot.city,
  address: hotspot.address,
  latitude: hotspot.latitude,
  longitude: hotspot.longitude,
  downloadSpeed: hotspot.downloadSpeed,
  uploadSpeed: hotspot.uploadSpeed,
  pricePerHour: hotspot.pricePerHour,
  rating: hotspot.rating,
  reviewCount: hotspot.reviewCount,
  status: hotspot.status,
  isOnline: hotspot.isOnline,
  owner: hotspot.owner
});
