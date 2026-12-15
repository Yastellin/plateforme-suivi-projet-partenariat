// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider, useTheme } from '@/hooks/useTheme';
import { feedbackClasses } from '@/lib/feedback';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let container: HTMLDivElement;
let root: Root;
function SwitchTheme() {
  const { basculerTheme } = useTheme();
  return createElement('button', { onClick: basculerTheme }, 'Thème');
}
beforeEach(async () => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false, addListener: vi.fn(), removeListener: vi.fn() }));
  container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container);
  await act(async () => root.render(createElement(ThemeProvider, null,
    createElement(SwitchTheme), createElement(Toaster, { position: 'top-right', visibleToasts: 10, closeButton: true }))));
});
afterEach(async () => {
  await act(async () => { toast.dismiss(); });
  await act(async () => root.unmount()); container.remove(); localStorage.clear(); document.documentElement.classList.remove('dark'); vi.unstubAllGlobals();
});

it('applique les quatre palettes/icônes dans le vrai Sonner et conserve son unique région live', async () => {
  await act(async () => {
    toast.success('Sauvegarde réussie', { description: 'Donnée enregistrée' });
    toast.error('Échec du serveur');
    toast.warning('Saisie incomplète');
    toast.info('Consultation seule');
    await new Promise((resolve) => setTimeout(resolve, 30));
  });
  for (const [variant, icon] of [['success', 'circle-check-big'], ['error', 'circle-alert'], ['warning', 'triangle-alert'], ['info', 'info']] as const) {
    const message = container.querySelector(`[data-sonner-toast][data-type="${variant}"]`)!;
    expect(message).not.toBeNull();
    expect(message.getAttribute('data-styled')).toBe('false');
    expect(message.getAttribute('data-rich-colors')).toBe('false');
    for (const token of feedbackClasses[variant].split(' ')) expect(message.classList.contains(token)).toBe(true);
    expect(message.querySelector(`svg.lucide-${icon}`)?.getAttribute('aria-hidden')).toBe('true');
    expect(message.querySelector('[data-close-button]')?.getAttribute('aria-label')).toBeTruthy();
  }
  expect(container.querySelectorAll('[aria-live="polite"]')).toHaveLength(1);
  expect(container.querySelector('[data-description]')?.classList.contains('text-inherit!')).toBe(true);
});

it('suit immédiatement le ThemeProvider de l’application sans next-themes', async () => {
  await act(async () => { toast.info('Information'); await new Promise((resolve) => setTimeout(resolve, 30)); });
  expect(container.querySelector('[data-sonner-toaster]')?.getAttribute('data-sonner-theme')).toBe('light');
  await act(async () => container.querySelector('button')!.click());
  expect(document.documentElement.classList.contains('dark')).toBe(true);
  expect(container.querySelector('[data-sonner-toaster]')?.getAttribute('data-sonner-theme')).toBe('dark');
});

it('conserve le callback d’action et le message de résultat', async () => {
  const action = vi.fn();
  await act(async () => {
    toast.success('Modification enregistrée', { action: { label: 'Consulter', onClick: action } });
    await new Promise((resolve) => setTimeout(resolve, 30));
  });
  const button = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Consulter')!;
  expect(button).toBeDefined();
  await act(async () => button.click());
  expect(action).toHaveBeenCalledOnce();
});
