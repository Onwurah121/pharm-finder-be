import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, Query } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Roles(Role.PHARMACY, Role.ADMIN)
  @Post()
  create(@Request() req, @Body() createInventoryDto: CreateInventoryDto) {
    return this.inventoryService.create(req.user.userId, req.user.role, createInventoryDto);
  }

  @Get()
  findAll(@Query('pharmacy_id') pharmacyId: string) {
    return this.inventoryService.findAll(pharmacyId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.inventoryService.findOne(id);
  }

  @Roles(Role.PHARMACY, Role.ADMIN)
  @Patch(':id')
  update(@Request() req, @Param('id') id: string, @Body() updateInventoryDto: UpdateInventoryDto) {
    return this.inventoryService.update(id, req.user.userId, req.user.role, updateInventoryDto);
  }

  @Roles(Role.PHARMACY, Role.ADMIN)
  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    return this.inventoryService.remove(id, req.user.userId, req.user.role);
  }
}
