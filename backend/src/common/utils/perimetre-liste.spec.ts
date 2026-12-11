import { Role } from '../enums/role.enum';
import { determinerPerimetreListe } from './perimetre-liste';

describe('determinerPerimetreListe', () => {
  it('expose la vue globale à la Présidence', () => {
    expect(determinerPerimetreListe({ role: Role.PRESIDENCE })).toEqual({});
  });

  it('expose toutes les données dans la section d’un établissement', () => {
    expect(
      determinerPerimetreListe(
        { role: Role.PRESIDENCE },
        'etablissement-fianarantsoa',
      ),
    ).toEqual({
      etablissementId: 'etablissement-fianarantsoa',
    });
  });

  it('impose à un établissement le périmètre de son compte', () => {
    expect(
      determinerPerimetreListe({
        role: Role.ETABLISSEMENT,
        etablissement_id: 'faculte-sciences-toliara',
      }),
    ).toEqual({ etablissementId: 'faculte-sciences-toliara' });
  });

  it('laisse le décideur utiliser les filtres demandés', () => {
    expect(determinerPerimetreListe({ role: Role.DECIDEUR })).toEqual({});
  });
});
