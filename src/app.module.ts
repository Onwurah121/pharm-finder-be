import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { PharmacyModule } from './pharmacy/pharmacy.module';
import { DrugsModule } from './drugs/drugs.module';
import { InventoryModule } from './inventory/inventory.module';
import { SearchModule } from './search/search.module';

@Module({
  imports: [PrismaModule, UsersModule, AuthModule, PharmacyModule, DrugsModule, InventoryModule, SearchModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
