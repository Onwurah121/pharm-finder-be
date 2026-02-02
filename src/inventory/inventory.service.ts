import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { Role } from '@prisma/client';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, userRole: Role, dto: CreateInventoryDto) {
    await this.checkPharmacyOwnership(userId, userRole, dto.pharmacy_id);

    return this.prisma.inventory.upsert({
      where: {
        pharmacy_id_drug_id: {
          pharmacy_id: dto.pharmacy_id,
          drug_id: dto.drug_id,
        },
      },
      update: {
        price: dto.price,
        quantity: dto.quantity,
        in_stock: dto.in_stock ?? dto.quantity > 0,
      },
      create: {
        ...dto,
        in_stock: dto.in_stock ?? dto.quantity > 0,
      },
    });
  }

  async findAll(pharmacyId: string) {
    return this.prisma.inventory.findMany({
      where: { pharmacy_id: pharmacyId },
      include: { drug: true },
    });
  }

  async findOne(id: string) {
    return this.prisma.inventory.findUnique({
      where: { id },
      include: { drug: true, pharmacy: true },
    });
  }

  async update(id: string, userId: string, userRole: Role, dto: UpdateInventoryDto) {
    const inventory = await this.findOne(id);
    if (!inventory) throw new NotFoundException('Inventory item not found');

    await this.checkPharmacyOwnership(userId, userRole, inventory.pharmacy_id);

    return this.prisma.inventory.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string, userId: string, userRole: Role) {
    const inventory = await this.findOne(id);
    if (!inventory) throw new NotFoundException('Inventory item not found');

    await this.checkPharmacyOwnership(userId, userRole, inventory.pharmacy_id);

    return this.prisma.inventory.delete({ where: { id } });
  }

  private async checkPharmacyOwnership(userId: string, userRole: Role, pharmacyId: string) {
    if (userRole === Role.ADMIN) return;

    const pharmacy = await this.prisma.pharmacy.findUnique({ where: { id: pharmacyId } });
    if (!pharmacy || pharmacy.owner_id !== userId) {
      throw new ForbiddenException('You do not own this pharmacy');
    }
  }
}
