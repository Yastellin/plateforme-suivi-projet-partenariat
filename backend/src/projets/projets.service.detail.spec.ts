import { ProjetsService } from './projets.service';

describe('ProjetsService.findOne — attributs de la fiche', () => {
  it('conserve le budget zéro et les relations métier, avec le périmètre demandé', async () => {
    const porteur = { id: 'porteur', type_porteur: 'PERSONNE', nom: 'Dr Test' };
    const findOne = jest.fn().mockResolvedValue({
      id: 'projet',
      budget: 0,
      porteur,
      date_fin_prevue: new Date('2030-01-01'),
    });
    type Dep = ConstructorParameters<typeof ProjetsService>;
    const service = new ProjetsService(
      { findOne } as unknown as Dep[0],
      {} as Dep[1],
      {} as Dep[2],
      {} as Dep[3],
      {} as Dep[4],
      {} as Dep[5],
      {} as Dep[6],
      {} as Dep[7],
      {} as Dep[8],
      {} as Dep[9],
      {} as Dep[10],
    );
    const resultat = await service.findOne('projet', 'etablissement');
    expect(resultat.budget).toBe(0);
    expect(resultat.porteur).toEqual(porteur);
    expect(findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'projet',
          archive: false,
          etablissement_id: 'etablissement',
        },
        relations: expect.objectContaining({
          porteur: { etablissement: true },
          etablissement: true,
        }),
      }),
    );
  });
});
