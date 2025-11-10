import {
  Injectable,
  Inject,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';
import { NotificationsService } from 'src/notifications/notifications.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @Inject(forwardRef(() => NotificationsService))
    private readonly notificationsService: NotificationsService,
  ) {}

  // === CREATE ===
  async create(createUserDto: CreateUserDto): Promise<User> {
    // Manually separate password to handle hashing
    const { password, ...rest } = createUserDto;

    const newUser = this.userRepository.create({
      ...rest,
      // Put the plain-text password into the 'password_hash' field.
      // The @BeforeInsert hook in your user.entity.ts will hash it.
      password_hash: password,
    });

    return this.userRepository.save(newUser);
  }

  // === READ ALL ===
  async findAll(): Promise<User[]> {
    // Find all users, but select all columns *except* password_hash
    return this.userRepository.find({
      select: ['user_id', 'name', 'email', 'role'],
    });
  }

  // === READ ONE ===
  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { user_id: id },
      select: ['user_id', 'name', 'email', 'role'],
    });

    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }
    return user;
  }

  // Note: This is an internal-use-only function for auth
  //   async findOneByEmail(email: string): Promise<User | undefined> {
  //     // Auth needs the password, so we select it here
  //     return this.userRepository.findOneBy({ email: email });
  //   }

  // === UPDATE ===
  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    // Find the user first
    const user = await this.userRepository.preload({
      user_id: id,
      ...updateUserDto,
    });

    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }

    // Hash password if it's being updated
    if (updateUserDto.password) {
      user.password_hash = await bcrypt.hash(updateUserDto.password, 10);
    }

    const updatedUser = await this.userRepository.save(user);

    // Don't return the hash
    //delete updatedUser.password_hash;
    return updatedUser;
  }

  // === DELETE ===
  async remove(id: number): Promise<void> {
    const user = await this.findOne(id); // Use findOne to get NotFound error
    await this.userRepository.remove(user);
  }
}
