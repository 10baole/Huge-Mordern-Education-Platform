import { registerAs } from '@nestjs/config';
export default registerAs('database', () => ({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.PORT || 3306,
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE,
  autoLoadEntities: true,
  // IMPORTANT: synchronize should be false in production
  synchronize: false,
}));
