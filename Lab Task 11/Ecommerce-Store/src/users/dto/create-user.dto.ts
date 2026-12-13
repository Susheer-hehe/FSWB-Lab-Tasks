export class CreateUserDto {
  username: string;
  email: string;
  password: string;
  name: { firstname: string; lastname: string };
  phone: string;
}
