import { Role } from '../enums/role.enum';
import { determinerPerimetreListe } from './perimetre-liste';

describe('determinerPerimetreListe', () => {
  it('réserve la liste principale aux créations de la Présidence', () => {
    expect(determinerPerimetreListe({ role: Role.PRESIDENCE })).toEqual({
      origine: Role.PRESIDENCE,
    });
  });

  it('expose toutes les données dans la section d’un établissement', () => {
    expect(
      determinerPerimetreListe(
        { role: Role.PRESIDENCE },
        'etablissement-fianarantsoa',
        'ETABLISSEMENT',
      ),
    ).toEqual({
      etablissementId: 'etablissement-fianarantsoa',
      origine: Role.ETABLISSEMENT,
    });
  });

  it('impose à un établissement le périmètre de son compte', () => {
    expect(
      determinerPerimetreListe({
        role: Role.ETABLISSEMENT,
        etablissement_id: 'faculte-sciences-toliara',
      }),
    ).toEqual({
      etablissementId: 'faculte-sciences-toliara',
      origine: Role.ETABLISSEMENT,
    });
  });

  it('laisse le décideur utiliser les filtres demandés', () => {
    expect(determinerPerimetreListe({ role: Role.DECIDEUR })).toEqual({});
  });
  it('un filtre établissement dans la liste principale ne change jamais l’origine Présidence', () => {
    expect(
      determinerPerimetreListe({ role: Role.PRESIDENCE }, 'etab-1'),
    ).toEqual({ origine: Role.PRESIDENCE, etablissementId: 'etab-1' });
  });
  it('refuse une vue dédiée sans établissement et un compte établissement non rattaché', () => {
    expect(() =>
      determinerPerimetreListe(
        { role: Role.PRESIDENCE },
        undefined,
        'ETABLISSEMENT',
      ),
    ).toThrow();
    expect(() =>
      determinerPerimetreListe({ role: Role.ETABLISSEMENT }),
    ).toThrow();
  });
});
