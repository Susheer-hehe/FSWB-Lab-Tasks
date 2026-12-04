import { BodyValidationPipe, loginBody, userBody } from '../request-flow/body-validation.pipe';
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('login')
  login(@Body(new BodyValidationPipe(loginBody)) body: Pick<CreateUserDto, 'username' | 'password'>) {
    return this.usersService.login(body.username, body.password);
  }

  // GET /api/users
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  // GET /api/users/:id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  // POST /api/users
  @Post()
  create(@Body(new BodyValidationPipe(userBody)) dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  // PATCH /api/users/:id
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new BodyValidationPipe(userBody, true)) dto: Partial<CreateUserDto>,
  ) {
    return this.usersService.update(id, dto);
  }

  // DELETE /api/users/:id
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}
