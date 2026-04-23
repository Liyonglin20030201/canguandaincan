import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum MenuItemStatus {
  AVAILABLE = 'available',
  SOLD_OUT = 'sold_out',
}

@Schema({ timestamps: true })
export class MenuItem extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ required: true, default: '其他' })
  category: string;

  @Prop()
  thumbnail?: string;

  @Prop()
  description?: string;

  @Prop([String])
  tags?: string[];

  @Prop({
    required: true,
    enum: MenuItemStatus,
    default: MenuItemStatus.AVAILABLE,
  })
  status: MenuItemStatus;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const MenuItemSchema = SchemaFactory.createForClass(MenuItem);
