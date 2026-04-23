import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderStatus, OrderItem } from './orders.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { MenusService } from '../menus/menus.service';
import { TablesService } from '../tables/tables.service';
import { TableStatus } from '../tables/tables.schema';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<Order>,
    private menusService: MenusService,
    private tablesService: TablesService,
  ) {}

  async findAll(): Promise<Order[]> {
    return this.orderModel.find().sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
      throw new NotFoundException(`订单 ${id} 不存在`);
    }
    return order;
  }

  async findByTable(tableId: string): Promise<Order[]> {
    return this.orderModel
      .find({ tableId: new Types.ObjectId(tableId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    const table = await this.tablesService.findOne(createOrderDto.tableId);
    
    if (table.status !== TableStatus.OCCUPIED) {
      throw new BadRequestException('该桌位未开台，无法下单');
    }

    const orderItems: OrderItem[] = [];
    let totalAmount = 0;

    for (const item of createOrderDto.items) {
      const menuItem = await this.menusService.findOne(item.menuItemId);
      orderItems.push({
        menuItemId: new Types.ObjectId(menuItem._id),
        menuItemName: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity,
        remark: item.remark,
      });
      totalAmount += menuItem.price * item.quantity;
    }

    const createdOrder = new this.orderModel({
      tableId: table._id,
      tableNumber: table.number,
      items: orderItems,
      status: OrderStatus.PENDING,
      totalAmount,
      remark: createOrderDto.remark,
    });

    return createdOrder.save();
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    const order = await this.orderModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .exec();
    if (!order) {
      throw new NotFoundException(`订单 ${id} 不存在`);
    }
    return order;
  }

  async addItems(id: string, itemsDto: any[]): Promise<Order> {
    const order = await this.findOne(id);
    
    if (order.status === OrderStatus.COMPLETED || order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('该订单已完成或已取消，无法添加菜品');
    }

    const newItems: OrderItem[] = [];
    let additionalAmount = 0;

    for (const item of itemsDto) {
      const menuItem = await this.menusService.findOne(item.menuItemId);
      newItems.push({
        menuItemId: new Types.ObjectId(menuItem._id),
        menuItemName: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity,
        remark: item.remark,
      });
      additionalAmount += menuItem.price * item.quantity;
    }

    const updatedOrder = await this.orderModel
      .findByIdAndUpdate(
        id,
        {
          $push: { items: { $each: newItems } },
          $inc: { totalAmount: additionalAmount },
        },
        { new: true },
      )
      .exec();

    return updatedOrder;
  }

  async remove(id: string): Promise<void> {
    const result = await this.orderModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`订单 ${id} 不存在`);
    }
  }
}
