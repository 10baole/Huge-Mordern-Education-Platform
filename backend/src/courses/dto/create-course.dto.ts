import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUrl,
  IsEnum,
  IsInt,
  IsPositive,
  IsNumber,
  Min
} from 'class-validator';
import { CourseLevel } from '../course.entity';

export class CreateCourseDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsUrl()
  @IsOptional()
  thumbnail_url?: string;

  @IsEnum(CourseLevel)
  @IsOptional()
  level?: CourseLevel;

  @IsString()
  @IsOptional()
  tag?: string;

  @IsInt()
  @IsPositive()
  category_id: number;

  @IsNumber()
  @Min(0) // Allows 0 for free courses
  @IsOptional()
  price?: number;
}
