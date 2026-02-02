import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePharmacyDto } from './dto/create-pharmacy.dto';
import { UpdatePharmacyDto } from './dto/update-pharmacy.dto';
import { Pharmacy, Role } from '@prisma/client';

@Injectable()
export class PharmacyService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreatePharmacyDto): Promise<Pharmacy> {
    // We must use raw query or update afterwards for geo_point if using Unsupported type
    // But since we use Unsupported type, we can't easily write to it in 'create' unless using raw query relative to lat/long
    // Prisma now allows some raw value writes but 'geography' is tricky.
    // Simplest: Create record, then execute raw update to set geo_point from lat/long.

    const pharmacy = await this.prisma.pharmacy.create({
      data: {
        ...dto,
        owner_id: userId,
      },
    });

    await this.updateGeoPoint(pharmacy.id, dto.latitude, dto.longitude);
    return this.findOne(pharmacy.id);
  }

  async updateGeoPoint(id: string, lat: number, lng: number) {
    const pointWKT = `POINT(${lng} ${lat})`;
    await this.prisma.$executeRaw`
      UPDATE "pharmacies" 
      SET "geo_point" = ST_GeogFromText(${pointWKT})
      WHERE "id" = ${id}
    `;
  }

  async findAll() {
    return this.prisma.pharmacy.findMany();
  }

  async findOne(id: string): Promise<Pharmacy> {
    const pharmacy = await this.prisma.pharmacy.findUnique({ where: { id } });
    if (!pharmacy) throw new NotFoundException('Pharmacy not found');
    return pharmacy;
  }

  async update(id: string, userId: string, userRole: Role, dto: UpdatePharmacyDto) {
    const pharmacy = await this.findOne(id);
    if (userRole !== Role.ADMIN && pharmacy.owner_id !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const updated = await this.prisma.pharmacy.update({
      where: { id },
      data: dto,
    });

    if (dto.latitude !== undefined && dto.longitude !== undefined) {
      await this.updateGeoPoint(id, dto.latitude, dto.longitude);
    }
    return updated;
  }

  async verify(id: string) {
    return this.prisma.pharmacy.update({
      where: { id },
      data: { verified: true },
    });
  }
}
