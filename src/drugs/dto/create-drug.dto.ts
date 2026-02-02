import { IsNotEmpty, IsString, IsOptional, IsArray, IsUrl } from 'class-validator';

export class CreateDrugDto {
  @IsString()
  @IsNotEmpty()
  generic_name: string;

  @IsString()
  @IsOptional()
  brand_name?: string;

  @IsString()
  @IsOptional()
  form?: string;

  @IsString()
  @IsOptional()
  strength?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  aliases?: string[];
}
