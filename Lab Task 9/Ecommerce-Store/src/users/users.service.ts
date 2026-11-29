import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { User } from './interfaces/user.interface';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  private users: User[] = [
    {
      id: 1,
      username: 'johnd',
      email: 'john@example.com',
      password: 'secret123',
      name: { firstname: 'John', lastname: 'Doe' },
      phone: '1-570-236-7033',
    },
  ];

  private nextId = 2;

  findAll(): Omit<User, 'password'>[] {
    return this.users.map(({ password, ...u }) => u);
  }

  findOne(id: number): Omit<User, 'password'> {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new NotFoundException(`User #${id} not found`);
    const { password, ...u } = user;
    return u;
  }

  create(dto: CreateUserDto): Omit<User, 'password'> {
    if (this.users.find((u) => u.username === dto.username)) {
      throw new ConflictException(`Username '${dto.username}' is already taken`);
    }
    const user: User = { id: this.nextId++, ...dto };
    this.users.push(user);
    const { password, ...u } = user;
    return u;
  }

  update(id: number, dto: Partial<CreateUserDto>): Omit<User, 'password'> {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new NotFoundException(`User #${id} not found`);
    Object.assign(user, dto);
    const { password, ...u } = user;
    return u;
  }

  remove(id: number): { message: string } {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) throw new NotFoundException(`User #${id} not found`);
    this.users.splice(index, 1);
    return { message: `User #${id} deleted successfully` };
  }
}
