import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class SearchService {
  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async search(query: string, lat: number, lng: number, radius: number) {
    const cacheKey = `search:${query}:${lat}:${lng}:${radius}`;
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Logic:
    // 1. Find drugs matching query (ILIKE or search text)
    // 2. Find pharmacies within radius who have these drugs in stock
    // 3. Return combined result
    // Best approach: Raw Query to do it all efficiently.

    const radiusMeters = radius * 1000;
    const searchString = `%${query.toLowerCase()}%`;

    // Note: ST_DWithin works with geometry or geography. Our 'geo_point' is geography.
    // ST_Distance returns meters for geography.
    const sql = `
      SELECT 
        p.id as pharmacy_id,
        p.name as pharmacy_name,
        p.latitude,
        p.longitude,
        p.address,
        d.id as drug_id,
        d.generic_name,
        d.brand_name,
        i.price,
        i.quantity,
        ST_Distance(p.geo_point, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography) as distance
      FROM inventory i
      JOIN pharmacies p ON i.pharmacy_id = p.id
      JOIN drugs d ON i.drug_id = d.id
      WHERE 
        i.in_stock = true
        AND p.verified = true
        AND (
          d.searchable_text ILIKE $3
        )
        AND ST_DWithin(
          p.geo_point,
          ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
          $4
        )
      ORDER BY distance ASC
    `;

    const results = await this.prisma.$queryRawUnsafe(sql, lng, lat, searchString, radiusMeters);

    await this.cacheManager.set(cacheKey, results, 120000); // 120s TTL
    return results;
  }
}
