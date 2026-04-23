import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { MenusService } from './menus.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { MenuItem } from './menus.schema';

@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get()
  findAll(): Promise<MenuItem[]> {
    return this.menusService.findAll();
  }

  @Get('category/:category')
  findByCategory(@Param('category') category: string): Promise<MenuItem[]> {
    return this.menusService.findByCategory(category);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<MenuItem> {
    return this.menusService.findOne(id);
  }

  @Post()
  create(@Body() createMenuDto: CreateMenuDto): Promise<MenuItem> {
    return this.menusService.create(createMenuDto);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() updateMenuDto: UpdateMenuDto,
  ): Promise<MenuItem> {
    return this.menusService.update(id, updateMenuDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.menusService.remove(id);
  }

  @Patch(':id/sold-out')
  setSoldOut(@Param('id') id: string): Promise<MenuItem> {
    return this.menusService.setSoldOut(id);
  }

  @Patch(':id/available')
  setAvailable(@Param('id') id: string): Promise<MenuItem> {
    return this.menusService.setAvailable(id);
  }
}
