import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  HttpCode,
  Logger,
} from '@nestjs/common';
import { CartService } from './carts.service';
import { AddToCartDto } from './dto/add-to-cart.dto';

@Controller('api/cart')
export class CartController {
  private readonly logger = new Logger(CartController.name);

  constructor(private readonly cartService: CartService) {}

  /**
   * GET /api/cart/:userId
   * Get a user's cart
   */
  @Get('start-payment/:userId')
  startPayment(@Param('userId', ParseIntPipe) userId: number) {
    return this.cartService.startDemoPayment(userId);
  }
  @Get('confirm-payment/:userId')
  confirmPayment(@Param('userId', ParseIntPipe) userId: number) {
    return this.cartService.confirmDemoPayment(userId);
  }
  @Get(':userId')
  getCart(@Param('userId', ParseIntPipe) userId: number) {
    return this.cartService.getCart(userId);
  }

  /**
   * POST /api/cart/:userId
   * Add a course to a user's cart
   */
  @Post(':userId')
  addToCart(
    @Param('userId', ParseIntPipe) userId: number,
    @Body() addToCartDto: AddToCartDto,
  ) {
    return this.cartService.addToCart(userId, addToCartDto.courseId);
  }

  /**
   * DELETE /api/cart/:userId/:courseId
   * Remove a course from a user's cart
   */
  @Delete(':userId/:courseId')
  @HttpCode(204) // No Content
  removeFromCart(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('courseId', ParseIntPipe) courseId: number,
  ) {
    return this.cartService.removeFromCart(userId, courseId);
  }

  @Get('payment-status/:userId')
  getPaymentStatus(@Param('userId', ParseIntPipe) userId: number) {
    return this.cartService.getDemoPaymentStatus(userId);
  }
}
