import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  MinLength,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class RenouvelerProjetItemDto {
  @IsUUID()
  id: string;

  @IsDateString()
  date_fin_prevue: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  nom?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  intitule_officiel?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  budget?: number;
}

export class RenouvelerPartenariatItemDto {
  @IsUUID()
  id: string;

  @IsDateString()
  date_fin: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  intitule?: string;

  @IsOptional()
  @IsString()
  objet?: string;

  @IsOptional()
  @IsString()
  actions_prevues?: string;

  @IsOptional()
  @IsString()
  perspectives_recommandations?: string;
}

/** Renouvellement groupé : seuls les éléments listés sont renouvelés. */
export class RenouvelerPartenaireDto {
  @ApiPropertyOptional({ type: [RenouvelerProjetItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RenouvelerProjetItemDto)
  projets?: RenouvelerProjetItemDto[];

  @ApiPropertyOptional({ type: [RenouvelerPartenariatItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RenouvelerPartenariatItemDto)
  partenariats?: RenouvelerPartenariatItemDto[];
}
