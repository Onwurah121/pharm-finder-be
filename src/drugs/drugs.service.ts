import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDrugDto } from './dto/create-drug.dto';

@Injectable()
export class DrugsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateDrugDto) {
    const searchableText = `${dto.generic_name} ${dto.brand_name || ''} ${dto.form || ''} ${dto.strength || ''} ${(dto.aliases || []).join(' ')}`.toLowerCase();

    return this.prisma.drug.create({
      data: {
        generic_name: dto.generic_name,
        brand_name: dto.brand_name,
        form: dto.form,
        strength: dto.strength,
        searchable_text: searchableText,
        aliases: {
          create: dto.aliases?.map((a) => ({ alias: a })),
        },
      },
      include: { aliases: true },
    });
  }

  async findAll(query?: string) {
    if (query) {
      return this.prisma.drug.findMany({
        where: {
          searchable_text: {
            contains: query.toLowerCase(),
             // mode: 'insensitive' // unnecessary if searchable_text is already lowercased, but safer with Postgres ILIKE or similar.
             // prisma 'contains' defaults to case-insensitive if mode: 'insensitive' is set. 
             // We configured searchable_text to be lowercased manually.
          },
        },
        include: { aliases: true },
        take: 50,
      });
    }
    return this.prisma.drug.findMany({ take: 50 });
  }

  async findOne(id: string) {
    return this.prisma.drug.findUnique({ where: { id }, include: { aliases: true } });
  }
}
