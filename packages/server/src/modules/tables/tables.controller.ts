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
import { TablesService } from './tables.service';
import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTableDto } from './dto/update-table.dto';
import { Table } from './tables.schema';

@Controller('tables')
export class TablesController {
  constructor(private readonly tablesService: TablesService) {}

  @Get()
  findAll(): Promise<Table[]> {
    return this.tablesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Table> {
    return this.tablesService.findOne(id);
  }

  @Post()
  create(@Body() createTableDto: CreateTableDto): Promise<Table> {
    return this.tablesService.create(createTableDto);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() updateTableDto: UpdateTableDto,
  ): Promise<Table> {
    return this.tablesService.update(id, updateTableDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.tablesService.remove(id);
  }

  @Post(':id/open')
  openTable(@Param('id') id: string): Promise<Table> {
    return this.tablesService.openTable(id);
  }

  @Post(':id/close')
  closeTable(@Param('id') id: string): Promise<Table> {
    return this.tablesService.closeTable(id);
  }

  @Post(':id/reserve')
  reserveTable(@Param('id') id: string): Promise<Table> {
    return this.tablesService.reserveTable(id);
  }

  @Post(':id/cancel-reserve')
  cancelReserve(@Param('id') id: string): Promise<Table> {
    return this.tablesService.cancelReserve(id);
  }

  @Patch(':id/cleaning')
  setCleaning(@Param('id') id: string): Promise<Table> {
    return this.tablesService.setCleaning(id);
  }

  @Patch(':id/available')
  setAvailable(@Param('id') id: string): Promise<Table> {
    return this.tablesService.setAvailable(id);
  }
}
