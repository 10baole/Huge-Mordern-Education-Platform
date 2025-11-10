import { Controller, Get } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { Category } from './category.entity';

@Controller('api/categories')
export class CategoriesController {
  constructor(private readonly categroriesService: CategoriesService) {}

  @Get()
  async findAll(): Promise<Category[]> {
    return this.categroriesService.findAll();
  }
}
