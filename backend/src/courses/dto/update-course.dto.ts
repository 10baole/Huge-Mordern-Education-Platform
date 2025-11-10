import { PartialType } from '@nestjs/mapped-types';
import { CreateCourseDto } from './create-course.dto';

// PartialType makes all fields from CreateCourseDto optional
export class UpdateCourseDto extends PartialType(CreateCourseDto) {}