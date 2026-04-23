import { IsString, IsNumber, IsOptional, IsEnum, Min } from 'class-validator';
import { TableStatus } from '../tables.schema';

export class CreateTableDto {
  @IsString()
  number: string;

  @IsNumber()
  @Min(1)
  seatCount: number;

  @IsOptional()
  @IsEnum(TableStatus)
  status?: TableStatus;

  @IsOptional()
  @IsString()
  area?: string;

  @IsOptional()
  @IsString()
  remark?: string;
}
