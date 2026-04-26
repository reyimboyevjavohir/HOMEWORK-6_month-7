import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';

/**
 * ParsePositiveIntPipe - musbat butun son tekshiruvi
 * ID parametrlarini tekshirish uchun ishlatiladi
 */
@Injectable()
export class ParsePositiveIntPipe implements PipeTransform<string, number> {
  transform(value: string, metadata: ArgumentMetadata): number {
    const val = parseInt(value, 10);

    if (isNaN(val)) {
      throw new BadRequestException(
        `${metadata.data} parametri raqam bo'lishi kerak`,
      );
    }

    if (val <= 0) {
      throw new BadRequestException(
        `${metadata.data} parametri musbat son bo'lishi kerak`,
      );
    }

    return val;
  }
}
