import { IsString, IsNumber, IsOptional, IsEnum, IsArray, Min } from 'class-validator';
import { MenuItemStatus } from '../menus.schema';

export class CreateMenuDto {
  @IsString()
  name: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  thumbnail?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsEnum(MenuItemStatus)
  status?: MenuItemStatus;
}
