import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';

/** Flux authentifié, reconnexion automatique ; aucun reset de formulaire ici. */
export function useSynchronisation() {
  const client = useQueryClient();
  useEffect(() => {
    let arrete = false;
    let attente: ReturnType<typeof setTimeout> | undefined;
    let actualisation: ReturnType<typeof setTimeout> | undefined;
    const controleur = new AbortController();

    function actualiser() {
      if (actualisation) clearTimeout(actualisation);
      actualisation = setTimeout(() => {
        void client.invalidateQueries();
      }, 150);
    }

    async function connecter() {
      try {
        const reponse = await apiClient.get<ReadableStream<Uint8Array>>('/synchronisation/flux', {
          adapter: 'fetch', responseType: 'stream', signal: controleur.signal,
          headers: { Accept: 'text/event-stream' },
        });
        const lecteur = reponse.data.getReader();
        const decodeur = new TextDecoder();
        let tampon = '';
        try {
          while (!arrete) {
            const { value, done } = await lecteur.read();
            if (done) break;
            tampon += decodeur.decode(value, { stream: true }).replace(/\r/g, '');
            let fin: number;
            while ((fin = tampon.indexOf('\n\n')) >= 0) {
              const evenement = tampon.slice(0, fin);
              tampon = tampon.slice(fin + 2);
              if (evenement.split('\n').some((ligne) => ligne === 'data: actualiser')) actualiser();
            }
          }
        } finally {
          lecteur.releaseLock();
        }
      } catch {
        // Une coupure réseau n'efface ni les données ni les saisies en cours.
      } finally {
        if (!arrete) attente = setTimeout(() => { void connecter(); }, 3_000);
      }
    }
    void connecter();
    return () => {
      arrete = true;
      controleur.abort();
      clearTimeout(attente);
      clearTimeout(actualisation);
    };
  }, [client]);
}
