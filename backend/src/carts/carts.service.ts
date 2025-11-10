import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from './cart-item.entity';

@Injectable()
export class CartService {
  private readonly logger = new Logger(CartService.name);
  private paidOrders = new Set<number>();

  constructor(
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
  ) {}

  startDemoPayment(userId: number) {
    const YOUR_IP = '192.168.1.163'; // <-- !!! REPLACE THIS !!!
    const PORT = 3000;
    
    // This is the URL the QR code will contain
    const paymentUrl = `http://${YOUR_IP}:${PORT}/api/cart/confirm-payment/${userId}`;
    
    this.logger.log(`Generated payment URL for user ${userId}: ${paymentUrl}`);
    return {
      qrPaymentUrl: paymentUrl,
    };
  }

  /**
   * Get all cart items for a specific user
   */
  async getCart(userId: number): Promise<CartItem[]> {
    return this.cartItemRepository.find({
      where: { user: { user_id: userId } },
      relations: ['course'], // Loads the full course details
    });
  }

  /**
   * Add a course to a user's cart
   */
  async addToCart(userId: number, courseId: number): Promise<CartItem> {
    console.log('here');
    const newItem = this.cartItemRepository.create({
      user: { user_id: userId },
      course: { course_id: courseId },
    });

    try {
      return await this.cartItemRepository.save(newItem);
    } catch (error) {
      // This catches the 'UNIQUE' constraint error
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('This course is already in your cart');
      }
      throw error;
    }
  }

  /**
   * Remove a course from a user's cart
   */
  async removeFromCart(userId: number, courseId: number): Promise<void> {
    const item = await this.cartItemRepository.findOneBy({
      user: { user_id: userId },
      course: { course_id: courseId },
    });

    if (!item) {
      throw new NotFoundException('Item not found in cart');
    }

    await this.cartItemRepository.remove(item);
  }

  async clearCart(userId: number): Promise<void> {
    // This is the most efficient way to delete.
    // It removes all CartItem records that match the userId.
    await this.cartItemRepository.delete({
      user: { user_id: userId },
    });
  }

  //payment
  async confirmDemoPayment(userId: number): Promise<string> {
    this.logger.log(`Payment confirmation received for user ${userId}`);

    // --- (This is your demoCheckout logic from before) ---
    const cartItems = await this.getCart(userId);
    if (cartItems.length === 0) {
      // User might have scanned twice.
      if(this.paidOrders.has(userId)) return 'Payment already confirmed!';
      throw new ConflictException('Cart is empty.');
    }
    const total = cartItems.reduce((sum, item) => {
      return sum + parseFloat(item.course.price.toString());
    }, 0);
    // ---------------------------------------------------

    // Clear the cart
    await this.clearCart(userId);
    this.logger.log(`Cart cleared for user ${userId}.`);

    // Log the fake email
    this.logger.log('--- FAKE EMAIL SENT ---');
    this.logger.log(`To: student@demo-email.com`);
    this.logger.log(`Subject: Your receipt!`);
    this.logger.log(`Body: Thank you for your purchase of $${total}.`);
    this.logger.log('-------------------------');

    // --- FLIP THE SWITCH ---
    this.paidOrders.add(userId);
    // -----------------------

    // This message will be shown on the *phone*
    return 'Payment Confirmed! You can close this window.';
  }

  /**
   * 3. This is the endpoint the frontend will poll.
   * It checks if the switch has been flipped.
   */
  getDemoPaymentStatus(userId: number) {
    if (this.paidOrders.has(userId)) {
      // It's paid! Tell the frontend.
      this.logger.log(`Notifying frontend that payment for user ${userId} is complete.`);
      this.paidOrders.delete(userId); // Clear the switch so it only fires once
      return { status: 'paid' };
    } else {
      // Not paid yet.
      return { status: 'pending' };
    }
  }
}
