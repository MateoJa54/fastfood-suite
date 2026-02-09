import { IsString, MinLength, MaxLength } from 'class-validator';

export class PayCardSimulateDto {
  @IsString()
  orderId!: string;

  @IsString()
  @MinLength(3)
  holderName!: string;

  @IsString()
  @MinLength(12)
  @MaxLength(19)
  cardNumber!: string; // solo dígitos (validaremos en service)

  @IsString()
  @MinLength(1)
  @MaxLength(2)
  expiryMM!: string; // "01".."12"

  @IsString()
  @MinLength(2)
  @MaxLength(2)
  expiryYY!: string; // "26","28"

  @IsString()
  @MinLength(3)
  @MaxLength(4)
  cvv!: string; // "123" o "1234"
}
