import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { SearchService } from './search.service';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  async search(
    @Query('q') q: string,
    @Query('lat') lat: string,
    @Query('lng') lng: string,
    @Query('radius') radius: string = '5', // km
  ) {
    if (!q || !lat || !lng) {
      throw new BadRequestException('Missing query parameters: q, lat, lng');
    }

    const nLat = parseFloat(lat);
    const nLng = parseFloat(lng);
    const nRadius = parseFloat(radius);

    if (isNaN(nLat) || isNaN(nLng) || isNaN(nRadius)) {
      throw new BadRequestException('Invalid number format for coords or radius');
    }

    return this.searchService.search(q, nLat, nLng, nRadius);
  }
}
