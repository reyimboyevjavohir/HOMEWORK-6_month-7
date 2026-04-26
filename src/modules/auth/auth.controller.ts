import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, VerifyOtpDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { User } from './entities/auth.entity';
import { JwtGuard } from '../../common/guards/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../common/guards/jwt.guard';
import { ParsePositiveIntPipe } from '../../common/pipes/parse-positive-int.pipe';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: "Yangi foydalanuvchi ro'yxatdan o'tkazish" })
  @ApiResponse({
    status: 201,
    description: 'Foydalanuvchi yaratildi, OTP emailga yuborildi',
  })
  @ApiResponse({ status: 400, description: "Noto'g'ri ma'lumot" })
  @ApiResponse({ status: 409, description: 'Email allaqachon mavjud' })
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('verify-otp')
  @ApiOperation({ summary: 'OTP kodni tasdiqlash va profilni faollashtirish' })
  @ApiResponse({ status: 200, description: 'Akkaunt faollashtirildi' })
  @ApiResponse({ status: 400, description: "Noto'g'ri OTP kod" })
  verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authService.verifyOtp(verifyOtpDto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Tizimga kirish va JWT token olish' })
  @ApiResponse({ status: 200, description: 'JWT token qaytarildi' })
  @ApiResponse({ status: 401, description: "Email yoki parol noto'g'ri" })
  @ApiResponse({ status: 403, description: 'Akkaunt faollashtirilmagan' })
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('profile')
  @UseGuards(JwtGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Joriy foydalanuvchi profili (JWT Guard)' })
  @ApiResponse({ status: 200, description: 'Profil ma\'lumotlari', type: User })
  @ApiResponse({ status: 401, description: 'Token yo\'q yoki yaroqsiz' })
  getProfile(@CurrentUser() user: JwtPayload) {
    return this.authService.findOne(user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Barcha foydalanuvchilarni olish' })
  @ApiResponse({
    status: 200,
    description: "Foydalanuvchilar ro'yxati",
    type: [User],
  })
  findAll() {
    return this.authService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta foydalanuvchini ID orqali olish' })
  @ApiParam({ name: 'id', example: 1, description: 'Foydalanuvchi ID si' })
  @ApiResponse({ status: 200, description: 'Foydalanuvchi topildi', type: User })
  @ApiResponse({ status: 404, description: 'Foydalanuvchi topilmadi' })
  findOne(@Param('id', ParsePositiveIntPipe) id: number) {
    return this.authService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Foydalanuvchini yangilash' })
  @ApiParam({ name: 'id', example: 1, description: 'Foydalanuvchi ID si' })
  @ApiResponse({ status: 200, description: 'Foydalanuvchi yangilandi' })
  @ApiResponse({ status: 401, description: 'Token yo\'q yoki yaroqsiz' })
  @ApiResponse({ status: 404, description: 'Foydalanuvchi topilmadi' })
  update(
    @Param('id', ParsePositiveIntPipe) id: number,
    @Body() updateAuthDto: UpdateAuthDto,
  ) {
    return this.authService.update(id, updateAuthDto);
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: "Foydalanuvchini o'chirish" })
  @ApiParam({ name: 'id', example: 1, description: 'Foydalanuvchi ID si' })
  @ApiResponse({ status: 200, description: "Foydalanuvchi o'chirildi" })
  @ApiResponse({ status: 401, description: 'Token yo\'q yoki yaroqsiz' })
  @ApiResponse({ status: 404, description: 'Foydalanuvchi topilmadi' })
  remove(@Param('id', ParsePositiveIntPipe) id: number) {
    return this.authService.remove(id);
  }
}
