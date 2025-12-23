import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Patch,
  Query,
} from '@nestjs/common';

import { UasService } from './uas.service';
import { CreateUasDto, BatchCreateUasDto, UpdateUasDto } from './uas.dto';

@Controller('uas')
export class UasController {
  constructor(private readonly uasService: UasService) {}

  @Post('create') // Berhasil
  createTask(@Body() payload: CreateUasDto) {
    return this.uasService.create(payload);
  }

  @Post('create-bulk') // Berhasil
  createBulkTask(@Body() payload: BatchCreateUasDto) {
    return this.uasService.createMany(payload);
  }

  @Get('find') // Berhasil
  getTasks(@Query() query: any) {
    return this.uasService.findTasks(query);
  }

  @Get('detail/:id') // Berhasil
  getOneTask(@Param('id') id: number) {
    return this.uasService.findOne(id);
  }

  @Patch('update/:id') // Berhasil
  updateTask(@Param('id') id: number, @Body() payload: UpdateUasDto) {
    return this.uasService.update(id, payload);
  }

  @Delete('delete/:id') // Berhasil
  deleteTask(@Param('id') id: number) {
    return this.uasService.remove(id);
  }
}
