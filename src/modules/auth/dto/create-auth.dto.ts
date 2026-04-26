import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  Matches,
  IsOptional,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({
    example: 'user@gmail.com',
    description: 'Foydalanuvchi email manzili',
  })
  @IsEmail({}, { message: "To'g'ri email manzil kiriting" })
  @IsNotEmpty({ message: 'Email bo\'sh bo\'lmasligi kerak' })
  email: string;

  @ApiProperty({
    example: 'Secret123!',
    description: 'Parol (kamida 6 ta belgi, katta harf, raqam)',
    minLength: 6,
  })
  @IsString()
  @MinLength(6, { message: 'Parol kamida 6 ta belgidan iborat bo\'lishi kerak' })
  @MaxLength(50, { message: 'Parol 50 ta belgidan oshmasligi kerak' })
  password: string;

  @ApiProperty({
    example: 'ali_karimov',
    description: 'Foydalanuvchi nomi (ixtiyoriy)',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  username?: string;
}

export class LoginDto {
  @ApiProperty({
    example: 'user@gmail.com',
    description: 'Email manzil',
  })
  @IsEmail({}, { message: "To'g'ri email manzil kiriting" })
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: 'Secret123!',
    description: 'Parol',
  })
  @IsString()
  @IsNotEmpty({ message: 'Parol bo\'sh bo\'lmasligi kerak' })
  password: string;
}

export class VerifyOtpDto {
  @ApiProperty({
    example: 'user@gmail.com',
    description: 'Tasdiqlash uchun email',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: '1234',
    description: '4 xonali OTP kod',
  })
  @IsString()
  @IsNotEmpty({ message: 'OTP kod bo\'sh bo\'lmasligi kerak' })
  otp: string;
}
