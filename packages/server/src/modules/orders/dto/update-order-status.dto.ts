import { IsEnum } from 'class-validator';
import { OrderStatus } from '../orders.schema';

export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus)
  status: OrderStatus;
}
