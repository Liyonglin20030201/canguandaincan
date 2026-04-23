import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MenuItem, MenuItemStatus } from './menus.schema';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';

@Injectable()
export class MenusService {
  constructor(@InjectModel(MenuItem.name) private menuModel: Model<MenuItem>) {}

  async findAll(): Promise<MenuItem[]> {
    return this.menuModel.find().sort({ category: 1, name: 1 }).exec();
  }

  async findOne(id: string): Promise<MenuItem> {
    const menu = await this.menuModel.findById(id).exec();
    if (!menu) {
      throw new NotFoundException(`菜品 ${id} 不存在`);
    }
    return menu;
  }

  async findByCategory(category: string): Promise<MenuItem[]> {
    return this.menuModel.find({ category }).sort({ name: 1 }).exec();
  }

  async create(createMenuDto: CreateMenuDto): Promise<MenuItem> {
    const createdMenu = new this.menuModel(createMenuDto);
    return createdMenu.save();
  }

  async update(id: string, updateMenuDto: UpdateMenuDto): Promise<MenuItem> {
    const menu = await this.menuModel
      .findByIdAndUpdate(id, updateMenuDto, { new: true })
      .exec();
    if (!menu) {
      throw new NotFoundException(`菜品 ${id} 不存在`);
    }
    return menu;
  }

  async remove(id: string): Promise<void> {
    const result = await this.menuModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`菜品 ${id} 不存在`);
    }
  }

  async setSoldOut(id: string): Promise<MenuItem> {
    return this.update(id, { status: MenuItemStatus.SOLD_OUT });
  }

  async setAvailable(id: string): Promise<MenuItem> {
    return this.update(id, { status: MenuItemStatus.AVAILABLE });
  }
}
