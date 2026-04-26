import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';

/**
 * FileSizeValidationPipe - yuklangan faylni tekshiradi
 * Ruxsat etilgan formatlar va maksimal o'lcham
 */
@Injectable()
export class FileSizeValidationPipe implements PipeTransform {
  private readonly maxSize: number;
  private readonly allowedMimeTypes: string[];

  constructor(
    maxSizeMB: number = 5,
    allowedMimeTypes: string[] = ['image/jpeg', 'image/png', 'image/webp'],
  ) {
    this.maxSize = maxSizeMB * 1024 * 1024; // MB -> bytes
    this.allowedMimeTypes = allowedMimeTypes;
  }

  transform(file: Express.Multer.File, metadata: ArgumentMetadata) {
    if (!file) {
      throw new BadRequestException('Fayl yuklanmadi');
    }

    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Faqat quyidagi formatlar ruxsat etilgan: ${this.allowedMimeTypes.join(', ')}`,
      );
    }

    if (file.size > this.maxSize) {
      throw new BadRequestException(
        `Fayl hajmi ${this.maxSize / 1024 / 1024}MB dan oshmasligi kerak`,
      );
    }

    return file;
  }
}
