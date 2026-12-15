import * as fs from 'fs';
import * as path from 'path';
import { BadRequestException } from '@nestjs/common';
import { LocalStorageAdapter } from './local-storage.adapter';

jest.mock('fs');

describe('LocalStorageAdapter : suppression sécurisée', () => {
  let adapter: LocalStorageAdapter;
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(fs.existsSync).mockReturnValue(true);
    adapter = new LocalStorageAdapter();
  });

  it('supprime uniquement le fichier désigné dans uploads', async () => {
    await adapter.supprimer('/uploads/projets/id/fichier.pdf');
    expect(fs.unlinkSync).toHaveBeenCalledWith(
      path.join(process.cwd(), 'uploads/projets/id/fichier.pdf'),
    );
  });

  it.each([
    '/etc/passwd',
    '/uploads/../../secret',
    '/uploads/../uploads-autre/fichier',
    '/uploads/',
  ])('refuse le chemin %s sans toucher au disque', (url) => {
    expect(() => adapter.supprimer(url)).toThrow(BadRequestException);
    expect(fs.unlinkSync).not.toHaveBeenCalled();
  });

  it('tolère un fichier déjà absent', async () => {
    jest.mocked(fs.existsSync).mockReturnValue(false);
    await adapter.supprimer('/uploads/projets/id/absent.pdf');
    expect(fs.unlinkSync).not.toHaveBeenCalled();
  });
});
