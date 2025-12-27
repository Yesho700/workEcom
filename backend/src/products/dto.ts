import { IsArray, IsBoolean, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsString()
  @MinLength(10)
  description!: string;

  @IsNumber()
  @Min(0)
  price!: number;

  @IsArray()
  @IsString({ each: true })
  images!: string[];

  @IsArray()
  @IsString({ each: true })
  videos!: string[];

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  imagesIds?: string[];

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  videosIds?: string[];

  @IsNumber()
  @Min(0)
  stock!: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdateProductDto {
  @IsString()
  @IsOptional()
  name?: string;
  @IsString()
  @IsOptional()
  description?: string;
  @IsNumber()
  @IsOptional()
  price?: number;
  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  images?: string[];
  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  videos?: string[];
  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  imagesIds?: string[];
  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  videosIds?: string[];
  @IsNumber()
  @IsOptional()
  stock?: number;
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
