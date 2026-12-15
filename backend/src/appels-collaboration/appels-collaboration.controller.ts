import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppelsCollaborationService } from './appels-collaboration.service';
import {
  CreateAppelCollaborationDto,
  QueryAppelCollaborationDto,
  UpdateAppelCollaborationDto,
} from './dto/appel-collaboration.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Appels à collaboration')
@ApiBearerAuth()
@Controller('appels-collaboration')
export class AppelsCollaborationController {
  constructor(private service: AppelsCollaborationService) {}

  @Get()
  @Roles(Role.PRESIDENCE)
  @ApiOperation({ summary: 'Lister les appels d’une fiche (Présidence)' })
  lister(@Query() query: QueryAppelCollaborationDto) {
    return this.service.lister(query);
  }

  @Post()
  @Roles(Role.PRESIDENCE)
  @ApiOperation({ summary: 'Créer un appel à collaboration en brouillon' })
  creer(@CurrentUser() user: any, @Body() dto: CreateAppelCollaborationDto) {
    return this.service.creer(dto, {
      id: user.id,
      email: user.email,
      role: user.role,
    });
  }

  @Patch(':id')
  @Roles(Role.PRESIDENCE)
  @ApiOperation({ summary: 'Modifier un appel (publié ou non)' })
  modifier(
    @CurrentUser() user: any,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAppelCollaborationDto,
  ) {
    return this.service.modifier(id, dto, {
      id: user.id,
      email: user.email,
      role: user.role,
    });
  }

  @Post(':id/publier')
  @Roles(Role.PRESIDENCE)
  @ApiOperation({ summary: 'Publier un appel sur l’espace public' })
  publier(@CurrentUser() user: any, @Param('id', ParseUUIDPipe) id: string) {
    return this.service.publier(id, {
      id: user.id,
      email: user.email,
      role: user.role,
    });
  }

  @Post(':id/depublier')
  @Roles(Role.PRESIDENCE)
  @ApiOperation({ summary: 'Dépublier un appel (retour en brouillon)' })
  depublier(@CurrentUser() user: any, @Param('id', ParseUUIDPipe) id: string) {
    return this.service.depublier(id, {
      id: user.id,
      email: user.email,
      role: user.role,
    });
  }

  @Delete(':id')
  @Roles(Role.PRESIDENCE)
  @ApiOperation({ summary: 'Supprimer un appel (publié ou non)' })
  supprimer(@CurrentUser() user: any, @Param('id', ParseUUIDPipe) id: string) {
    return this.service.supprimer(id, {
      id: user.id,
      email: user.email,
      role: user.role,
    });
  }
}
