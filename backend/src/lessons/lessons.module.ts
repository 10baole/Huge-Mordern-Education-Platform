import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lesson } from './lesson.entity';
import { LessonProgress } from './lesson-progress.entity';

@Module({
    imports:[TypeOrmModule.forFeature([
        Lesson,
        LessonProgress
    ])]
})
export class LessonsModule {}
