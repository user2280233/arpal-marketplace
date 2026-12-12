import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SearchDto } from './dto';
import { haversineKm, lookupCity } from '../catalog/arpal-catalog';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}
  async searchProviders(q: SearchDto) {
    const equipments = await this.prisma.equipment.findMany({ where: { active: true }, include: { provider: { include: { areas: true } }, services: true } });
    const searchCity = q.city?.trim() ? lookupCity(q.city) : null;
    const searchCityRaw = q.city?.trim().toLowerCase() || '';
    const availabilityFilter: Record<string, boolean> = {};
    if (q.availableDate) {
      const d = new Date(q.availableDate); d.setHours(0,0,0,0);
      const busy = await this.prisma.availability.findMany({ where: { date: d, isBlocked: true }, select: { providerId: true } });
      busy.forEach(b => { availabilityFilter[b.providerId] = true; });
    }
    const ratings = await this.prisma.review.groupBy({ by: ['providerId'], _avg: { rating: true }, _count: { _all: true } });
    const ratingMap = new Map(ratings.map(r => [r.providerId, { avg: r._avg.rating || 0, count: r._count._all }]));
    const results: any[] = [];
    for (const eq of equipments) {
      if (q.maxDiameterMm && (eq.maxDiameterMm || 0) < q.maxDiameterMm) continue;
      const matchingServices = eq.services.filter(s => !q.serviceType || s.serviceName === q.serviceType);
      if (q.serviceType && matchingServices.length === 0) continue;
      const priceCandidates = matchingServices.length ? matchingServices : eq.services;
      const minPrice = priceCandidates.length ? Math.min(...priceCandidates.map(s => Number(s.priceFrom))) : null;
      if (q.maxPrice && minPrice !== null && minPrice > q.maxPrice) continue;
      if (minPrice === null) continue;
      if (q.availableDate && availabilityFilter[eq.providerId]) continue;
      let distanceKm: number | null = null;
      let cityMatch = false;
      if (q.city) {
        if (searchCity) {
          for (const a of eq.provider.areas) {
            if (a.lat != null && a.lng != null) {
              const d = haversineKm(searchCity.lat, searchCity.lng, a.lat, a.lng);
              if (d <= a.radiusKm) { if (distanceKm === null || d < distanceKm) distanceKm = Math.round(d * 10) / 10; cityMatch = true; }
            }
            if (a.city.toLowerCase() === searchCityRaw) cityMatch = true;
          }
        } else { cityMatch = eq.provider.areas.some(a => a.city.toLowerCase().includes(searchCityRaw)); }
        if (!cityMatch) continue;
      }
      const rt = ratingMap.get(eq.providerId) || { avg: 0, count: 0 };
      const coverIndex = 1 + (results.length % 3);
      results.push({
        id: eq.id, title: eq.title, brand: eq.brand, model: eq.model, modelKey: eq.modelKey,
        maxDiameterMm: eq.maxDiameterMm, maxDiameterHardMm: eq.maxDiameterHardMm, driveType: eq.driveType,
        capacityM3h: eq.capacityM3h, powerHp: eq.powerHp, weightKg: eq.weightKg, options: eq.options, description: eq.description,
        providerId: eq.providerId, providerName: eq.provider.fullName, providerCompany: eq.provider.companyName,
        providerCity: eq.provider.city, providerVerified: eq.provider.verified, providerDescription: eq.provider.description,
        providerRating: Math.round(rt.avg * 10) / 10, providerReviews: rt.count,
        serviceTypes: Array.from(new Set(eq.services.map(s => s.serviceName))), minPrice: minPrice !== null ? Number(minPrice) : null,
        distanceKm, coverIndex,
      });
    }
    results.sort((a, b) => b.providerRating - a.providerRating || (a.minPrice || 0) - (b.minPrice || 0));
    return results;
  }
}