import { calculerNouvelleDateFin } from './renouvellement';

describe('calculerNouvelleDateFin', () => {
  const maintenant = new Date('2026-10-14T10:00:00.000Z');

  it('ajoute un an à une date de fin encore à venir', () => {
    const dateFin = new Date('2026-12-31T00:00:00.000Z');

    const resultat = calculerNouvelleDateFin(dateFin, maintenant);

    expect(resultat.toISOString()).toBe('2027-12-31T00:00:00.000Z');
  });

  it("part de la date du jour lorsque la date de fin est dépassée", () => {
    const dateFin = new Date('2025-03-15T00:00:00.000Z');

    const resultat = calculerNouvelleDateFin(dateFin, maintenant);

    expect(resultat.toISOString()).toBe('2027-10-14T10:00:00.000Z');
  });

  it("ne modifie pas la date de fin d'origine", () => {
    const dateFin = new Date('2026-12-31T00:00:00.000Z');

    calculerNouvelleDateFin(dateFin, maintenant);

    expect(dateFin.toISOString()).toBe('2026-12-31T00:00:00.000Z');
  });
});
