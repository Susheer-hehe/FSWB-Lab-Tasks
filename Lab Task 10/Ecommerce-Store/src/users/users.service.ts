import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { DatabaseService } from '../database/database.service';
import { User } from './interfaces/user.interface';
import { CreateUserDto } from './dto/create-user.dto';

const deriveKey = promisify(scrypt);
const publicColumns = 'id, username, email, name, phone';
type PublicUser = Omit<User, 'password'>;

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const key = (await deriveKey(password, salt, 64)) as Buffer;
  return `${salt}:${key.toString('hex')}`;
}

@Injectable()
export class UsersService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(): Promise<PublicUser[]> {
    const { rows } = await this.db.query<PublicUser>(`SELECT ${publicColumns} FROM users ORDER BY id`);
    return rows;
  }

  async findOne(id: number): Promise<PublicUser> {
    const { rows } = await this.db.query<PublicUser>(
      `SELECT ${publicColumns} FROM users WHERE id = $1::bigint`, [id],
    );
    if (!rows.length) throw new NotFoundException(`User #${id} not found`);
    return rows[0];
  }

  async create(dto: CreateUserDto): Promise<PublicUser> {
    const { rows } = await this.db.query<PublicUser>(
      `INSERT INTO users (username, email, password_hash, name, phone)
       VALUES ($1, $2, $3, $4, $5) ON CONFLICT (username) DO NOTHING RETURNING ${publicColumns}`,
      [dto.username, dto.email, await hashPassword(dto.password), dto.name, dto.phone],
    );
    if (!rows.length) throw new ConflictException(`Username '${dto.username}' is already taken`);
    return rows[0];
  }

  async update(id: number, dto: Partial<CreateUserDto>): Promise<PublicUser> {
    const passwordHash = dto.password === undefined ? null : await hashPassword(dto.password);
    try {
      const { rows } = await this.db.query<PublicUser>(
        `UPDATE users SET username = COALESCE($2, username), email = COALESCE($3, email),
           password_hash = COALESCE($4, password_hash), name = COALESCE($5, name), phone = COALESCE($6, phone)
         WHERE id = $1::bigint RETURNING ${publicColumns}`,
        [id, dto.username, dto.email, passwordHash, dto.name, dto.phone],
      );
      if (!rows.length) throw new NotFoundException(`User #${id} not found`);
      return rows[0];
    } catch (error) {
      if (error.code === '23505') throw new ConflictException(`Username '${dto.username}' is already taken`);
      throw error;
    }
  }

  async remove(id: number): Promise<{ message: string }> {
    return this.db.transaction(async (client) => {
      const user = await client.query('SELECT id FROM users WHERE id = $1::bigint FOR UPDATE', [id]);
      if (!user.rowCount) throw new NotFoundException(`User #${id} not found`);
      const orders = await client.query('SELECT 1 FROM orders WHERE user_id = $1 LIMIT 1', [id]);
      if (orders.rowCount) throw new ConflictException(`User #${id} has order history`);
      await client.query('DELETE FROM users WHERE id = $1', [id]);
      return { message: `User #${id} deleted successfully` };
    });
  }

  async login(username: string, password: string): Promise<PublicUser> {
    const { rows } = await this.db.query<PublicUser & { password_hash: string }>(
      `SELECT ${publicColumns}, password_hash FROM users WHERE username = $1`, [username],
    );
    if (!rows.length) throw new UnauthorizedException('Invalid username or password');

    const { password_hash: passwordHash, ...user } = rows[0];
    const [salt, hash] = passwordHash.split(':');
    const storedKey = Buffer.from(hash, 'hex');
    const candidateKey = (await deriveKey(password, salt, storedKey.length)) as Buffer;
    if (!timingSafeEqual(storedKey, candidateKey)) {
      throw new UnauthorizedException('Invalid username or password');
    }
    return user;
  }
}
