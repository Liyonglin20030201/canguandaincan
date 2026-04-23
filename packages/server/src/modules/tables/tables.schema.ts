import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum TableStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  RESERVED = 'reserved',
  CLEANING = 'cleaning',
}

@Schema({ timestamps: true })
export class Table extends Document {
  @Prop({ required: true, unique: true })
  number: string;

  @Prop({ required: true, default: 4 })
  seatCount: number;

  @Prop({
    required: true,
    enum: TableStatus,
    default: TableStatus.AVAILABLE,
  })
  status: TableStatus;

  @Prop({ required: true, default: '大厅' })
  area: string;

  @Prop()
  remark?: string;

  @Prop()
  orderId?: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const TableSchema = SchemaFactory.createForClass(Table);
