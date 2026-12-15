import {
  CallHandler,
  Controller,
  ExecutionContext,
  Injectable,
  MessageEvent,
  Module,
  NestInterceptor,
  Sse,
} from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { interval, map, merge, Observable, of, Subject, tap } from 'rxjs';

@Injectable()
export class SynchronisationService {
  private readonly changements = new Subject<MessageEvent>();

  notifier(): void {
    // Aucun contenu métier ni identifiant n'est diffusé. Les données sont
    // relues par les API habituelles, avec leurs contrôles de périmètre.
    this.changements.next({ data: 'actualiser' });
  }

  flux(): Observable<MessageEvent> {
    return merge(
      of({ data: 'actualiser' }), // reconnexion : récupérer les changements manqués
      this.changements,
      interval(25_000).pipe(map(() => ({ data: 'connexion' }))),
    );
  }
}

@Controller('synchronisation')
export class SynchronisationController {
  constructor(private readonly synchronisation: SynchronisationService) {}

  // Authentifié par le garde JWT global (pas de jeton dans l'URL).
  @Sse('flux')
  flux(): Observable<MessageEvent> {
    return this.synchronisation.flux();
  }
}

@Injectable()
export class SynchronisationInterceptor implements NestInterceptor {
  constructor(private readonly synchronisation: SynchronisationService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const requete = context
      .switchToHttp()
      .getRequest<{ method: string; url: string }>();
    const ecriture = ['POST', 'PATCH', 'PUT', 'DELETE'].includes(
      requete.method,
    );
    // Authentification et lecture des notifications ne changent pas les données
    // métier. Les exclure évite une boucle d'actualisation entre les onglets.
    const metier = !/\/(auth|synchronisation|notifications)(\/|\?|$)/.test(
      requete.url,
    );
    return next.handle().pipe(
      tap(() => {
        if (ecriture && metier) this.synchronisation.notifier();
      }),
    );
  }
}

@Module({
  controllers: [SynchronisationController],
  providers: [
    SynchronisationService,
    { provide: APP_INTERCEPTOR, useClass: SynchronisationInterceptor },
  ],
})
export class SynchronisationModule {}
