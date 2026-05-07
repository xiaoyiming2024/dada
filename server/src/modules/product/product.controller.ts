import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ProductService } from './product.service';

class SearchDto {
  @IsString() keyword!: string;
  @IsOptional() @IsString() color?: string;
  @IsOptional() @IsInt() @Min(1) @Max(20) limit?: number;
}

@UseGuards(JwtAuthGuard)
@Controller('product')
export class ProductController {
  constructor(private readonly product: ProductService) {}

  @Post('search')
  async search(@Body() dto: SearchDto) {
    return this.product.search(dto);
  }
}
