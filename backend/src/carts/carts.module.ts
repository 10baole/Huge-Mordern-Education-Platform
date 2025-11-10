import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CartItem } from './cart-item.entity';
import { CartService } from './carts.service';
import { CartController } from './carts.controller';
import { Enrollment } from '../enrollments/enrollment.entity'; // Import this

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CartItem,
      Enrollment, // Add this to check if user is already enrolled
    ]),
  ],
  providers: [CartService],
  controllers: [CartController],
})
export class CartModule {}
