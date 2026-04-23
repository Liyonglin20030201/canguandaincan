import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Table, TableStatus } from './tables.schema';
import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTableDto } from './dto/update-table.dto';

@Injectable()
export class TablesService {
  constructor(@InjectModel(Table.name) private tableModel: Model<Table>) {}

  async findAll(): Promise<Table[]> {
    return this.tableModel.find().sort({ number: 1 }).exec();
  }

  async findOne(id: string): Promise<Table> {
    const table = await this.tableModel.findById(id).exec();
    if (!table) {
      throw new NotFoundException(`桌位 ${id} 不存在`);
    }
    return table;
  }

  async create(createTableDto: CreateTableDto): Promise<Table> {
    const createdTable = new this.tableModel(createTableDto);
    return createdTable.save();
  }

  async update(id: string, updateTableDto: UpdateTableDto): Promise<Table> {
    const table = await this.tableModel
      .findByIdAndUpdate(id, updateTableDto, { new: true })
      .exec();
    if (!table) {
      throw new NotFoundException(`桌位 ${id} 不存在`);
    }
    return table;
  }

  async remove(id: string): Promise<void> {
    const result = await this.tableModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`桌位 ${id} 不存在`);
    }
  }

  async openTable(id: string): Promise<Table> {
    const table = await this.findOne(id);
    if (table.status !== TableStatus.AVAILABLE) {
      throw new Error('该桌位不可开台');
    }
    return this.update(id, { status: TableStatus.OCCUPIED });
  }

  async closeTable(id: string): Promise<Table> {
    const table = await this.findOne(id);
    if (table.status !== TableStatus.OCCUPIED) {
      throw new Error('该桌位无需结账');
    }
    return this.update(id, {
      status: TableStatus.CLEANING,
      orderId: undefined,
    });
  }

  async reserveTable(id: string): Promise<Table> {
    return this.update(id, { status: TableStatus.RESERVED });
  }

  async cancelReserve(id: string): Promise<Table> {
    return this.update(id, { status: TableStatus.AVAILABLE });
  }

  async setCleaning(id: string): Promise<Table> {
    return this.update(id, { status: TableStatus.CLEANING });
  }

  async setAvailable(id: string): Promise<Table> {
    return this.update(id, { status: TableStatus.AVAILABLE });
  }
}
