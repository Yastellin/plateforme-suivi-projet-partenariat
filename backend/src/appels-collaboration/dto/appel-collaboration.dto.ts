import {
  IsDateString,
  IsEmail,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  ApiProperty,
  ApiPropertyOptional,
  OmitType,
  PartialType,
} from '@nestjs/swagger';

/** Une seule cible par appel : projet, partenariat ou partenaire. */
export class CreateAppelCollaborationDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  titre: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  description: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  type_collaboration: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  date_limite?: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  contact_nom: string;

  @ApiProperty()
  @IsEmail()
  contact_email: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  contact_telephone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  projet_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  partenariat_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  partenaire_id?: string;
}

/** La cible ne se change pas après création. */
export class UpdateAppelCollaborationDto extends PartialType(
  OmitType(CreateAppelCollaborationDto, [
    'projet_id',
    'partenariat_id',
    'partenaire_id',
  ] as const),
) {}

export class QueryAppelCollaborationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  projet_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  partenariat_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  partenaire_id?: string;
}
