import { IsNotEmpty, IsString, IsNumber, IsBoolean, IsOptional, Min } from 'class-validator';

export class CreateInventoryDto {
  @IsString()
  @IsNotEmpty()
  drug_id: string;

  @IsString()
  @IsNotEmpty()
  pharmacy_id: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsNumber()
  @Min(0)
  quantity: number;

  @IsBoolean()
  @IsOptional()
  in_stock?: boolean;
}
