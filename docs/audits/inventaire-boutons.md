# Annexe — inventaire statique des boutons et liens

Généré par `node docs/audits/generate-button-inventory.cjs`.

Périmètre : tous les fichiers JS/TS/JSX/TSX de `frontend/src` (400 fichiers analysés). Les liens incluent volontairement les menus, logos, cartes et liens textuels : ce n'est **pas** un décompte de boutons affichés. Les primitives et leurs appels peuvent décrire le même contrôle rendu ; les boucles sont comptées une fois par site source. Les composants inutilisés restent inclus. Aucun rendu navigateur ni évaluation des expressions. Les contrôles select/tabs/accordion sont séparés des actions métier.

- Bouton : **235** sites source.
- Lien (action ou navigation) : **117** sites source.
- Contrôle / primitive : **34** sites source.
- Total : **386** sites, dans **134** fichiers.

Les classes sont les expressions **exactes du code**, non des styles calculés. Pour Button sans className, ajouter les variantes de `frontend/src/components/ui/button.tsx` (section Définitions). Pour les classes vt-*, consulter `frontend/src/styles/vitrine.css` : leurs règles de surcharge sont cumulatives. Les props étalées, le contenu transmis par children et les branches dynamiques ne sont pas résolus. La catégorisation sémantique validée par lecture est dans [le rapport](audit-boutons.md), non inférée d'une couleur.

## frontend/src/components/forms/ChecklistSelection.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 89 / button | aria-label={`Retirer ${libelles[id] ?? id}`} | — | <code>"hover:text-[var(--status-expire-fg)]"</code> |

## frontend/src/components/forms/inputs/PasswordInput.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 29 / button | {visible ? &lt;EyeOff className="h-4 w-4" /&gt; : &lt;Eye className="h-4 w-4" /&gt;} ; aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} | — | <code>"grid h-7 w-7 place-items-center rounded-md text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-page-bg)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/components/forms/wizard/Wizard.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 33 / Button | Precedent | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 36 / Button | {derniereEtape ? "Terminer" : "Suivant"} | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/components/layout/BarreInfoPublique.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 11 / a | {COORDONNEES_PUBLIQUES.courriel} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 15 / a | {COORDONNEES_PUBLIQUES.telephone} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/components/layout/BoutonContactFlottant.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 7 / Link | Nous contacter | — | <code>"vt-contact-flottant"</code> |

## frontend/src/components/layout/BoutonHautDePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 26 / button | aria-label="Revenir en haut de la page" | — | <code>"vt-totop"</code> |

## frontend/src/components/layout/Breadcrumbs.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 144 / Link | aria-label="Tableau de bord" ; title="Tableau de bord" | — | <code>"grid h-6 w-6 flex-shrink-0 place-items-center rounded-[var(--radius-sm)] hover:bg-[var(--color-chrome-hover)] hover:text-[var(--color-brand)]"</code> |
| 210 / Link | aria-label="Tableau de bord" ; title="Tableau de bord" | — | <code>"grid h-6 w-6 flex-shrink-0 place-items-center rounded-[var(--radius-sm)] hover:bg-[var(--color-chrome-hover)] hover:text-[var(--color-brand)]"</code> |
| 229 / Link | {etape.libelle} | — | <code>"truncate hover:text-[var(--color-brand)]"</code> |

## frontend/src/components/layout/CommandPalette.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 107 / button | {action.label} | — | <code>{cn( 'flex w-full items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-left text-[13.5px]', i === indexActif ? 'bg-[var(--color-active-zone)] text-[var(--color-brand-deep)]' : 'text-[var(--color-text-primary)]', )}</code> |

## frontend/src/components/layout/FooterPublique.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 12 / Link | UF Équipe Projet et Partenariat Université de Fianarantsoa | — | <code>"vt-brandmark"</code> |
| 22 / a | {COORDONNEES_PUBLIQUES.courriel} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 23 / a | {COORDONNEES_PUBLIQUES.telephone} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 30 / Link | Actualités | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 31 / Link | Partenariats | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 32 / Link | Projets | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 33 / Link | Partenaires | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 40 / Link | À propos | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/components/layout/NotificationsDrawer.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 43 / button | aria-label="Fermer le panneau de notifications" | — | <code>"grid h-8 w-8 place-items-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/components/layout/SidebarInterne.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 149 / button | {reduit ? &lt;ChevronsRightLeft className="h-3 w-3" /&gt; : &lt;ChevronsLeftRight className="h-3 w-3" /&gt;} ; aria-label={reduit ? 'Déplier la barre latérale' : 'Réduire la barre latérale'} | — | <code>"absolute -right-3 top-7 z-10 grid h-6 w-6 place-items-center rounded-full border border-[#282a36] bg-[#111827] text-[#9ca3af] shadow-md hover:border-[#00c853] hover:text-[#00c853]"</code> |
| 184 / button | {groupe.libelle} | — | <code>"flex items-center justify-between px-3 pb-1.5 pt-1 text-xs font-semibold uppercase tracking-wide text-[#6b7280] hover:text-[#9ca3af]"</code> |
| 210 / button | {!reduit ? ( &lt;&gt; &lt;span className="flex-1 truncate"&gt;{item.libelle}&lt;/span&gt; &lt;ChevronRight className={cn('h-3.5 w-3.5 flex-shrink-0 transition-transform', ouvert &amp;&amp; 'rotate-90')} /&gt; &lt;/&gt; ) : null} ; title={reduit ? item.libelle : undefined} | — | <code>{classeItem(actif &amp;&amp; !reduit)}</code> |
| 235 / Link | {enfant.libelle} | — | <code>{cn( 'block rounded-lg py-2 pl-11 pr-3 text-sm transition-colors hover:bg-white/5 hover:text-white', estActif(enfant.chemin) ? 'font-semibold text-[#00c853]' : 'text-[#9ca3af]', )}</code> |
| 254 / Link | {!reduit ? ( &lt;&gt; &lt;span className="flex-1 truncate"&gt;{item.libelle}&lt;/span&gt; {item.cle === 'notifications' ? &lt;NotificationBadge /&gt; : null} {item.cle === 'messages' ? &lt;MessagesNonLusBadge /&gt; : null} &lt;/&gt; ) : item.cle === 'notifications' ? ( &lt;NotificationBadge className="absolute -right-1 -top-1" /&gt; ) : item.cle === 'messages' ? ( &lt;MessagesNonLusBadge className="absolute -right-1 -top-1" /&gt; ) : null} ; title={reduit ? item.libelle : undefined} | — | <code>{classeItem(actif)}</code> |
| 311 / button | aria-label="Se déconnecter" ; title="Se déconnecter" | — | <code>"grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg text-[#9ca3af] transition-colors hover:bg-white/5 hover:text-white"</code> |
| 324 / button | aria-label="Se déconnecter" ; title="Se déconnecter" | — | <code>"mt-2 grid h-8 w-full place-items-center rounded-lg text-[#9ca3af] hover:bg-white/5 hover:text-white"</code> |

## frontend/src/components/layout/ThemeToggle.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 10 / Button | {theme === "light" ? &lt;Moon size={18} /&gt; : &lt;Sun size={18} /&gt;} ; aria-label="Basculer le theme" | variant="ghost" ; size="icon" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/components/layout/TopbarInterne.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 43 / button | aria-label="Ouvrir la navigation" | — | <code>"grid h-9 w-9 flex-shrink-0 place-items-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)] hover:text-[var(--color-brand)] lg:hidden"</code> |
| 54 / button | Rechercher un partenaire, une convention… ⌘K | — | <code>"hidden h-9 min-w-[320px] items-center gap-2.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] bg-[var(--color-page-bg)] px-3 text-left text-[13px] text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] md:flex"</code> |
| 65 / button | aria-label="Rechercher" | — | <code>"grid h-9 w-9 place-items-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)] hover:text-[var(--color-brand)] md:hidden"</code> |
| 76 / button | aria-label="Ouvrir les notifications" | — | <code>"relative grid h-9 w-9 place-items-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)] hover:text-[var(--color-brand)]"</code> |
| 87 / button | Nouveau projet | — | <code>"flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-brand)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-hover)]"</code> |

## frontend/src/components/layout/TopbarPublique.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 44 / Link | Projets &amp; Partenariats UF Université de Fianarantsoa ; aria-label="Université de Fianarantsoa, accueil" | — | <code>"vt-brandmark"</code> |
| 56 / button | {menuOuvert ? &lt;X size={20} aria-hidden="true" /&gt; : &lt;Menu size={20} aria-hidden="true" /&gt;} ; aria-label={menuOuvert ? "Fermer le menu" : "Ouvrir le menu"} | — | <code>"vt-menu-btn"</code> |
| 69 / Link | {lien.label} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/components/shared/ActionsLigneTableau.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 30 / Link | aria-label={`Voir ${nom}`} ; title="Voir" | — | <code>{`${CLASSE_ACTION} hover:text-[var(--color-brand)]`}</code> |
| 34 / Link | aria-label={`Modifier ${nom}`} ; title="Modifier" | — | <code>{`${CLASSE_ACTION} hover:text-[var(--color-brand)]`}</code> |
| 39 / button | aria-label={`Archiver ${nom}`} ; title="Archiver" | — | <code>{`${CLASSE_ACTION} hover:text-[var(--status-expire-fg)]`}</code> |

## frontend/src/components/shared/ConfirmDialog.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 64 / button | {libelleAnnulation} | — | <code>"rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3.5 py-2 text-[13px] font-semibold hover:bg-[var(--color-chrome-hover)] disabled:opacity-60"</code> |
| 72 / button | {enCours ? &lt;Loader2 className="h-4 w-4 animate-spin" /&gt; : null} {actionLabel} | — | <code>{`flex items-center gap-2 rounded-[var(--radius-sm)] border px-3.5 py-2 text-[13px] font-semibold text-white disabled:opacity-60 ${destructif ? 'border-[var(--status-expire-fg)] bg-[var(--status-expire-fg)] hover:opacity-90' : 'border-[var(--color-brand)] bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)]'}`}</code> |

## frontend/src/components/shared/DataTable.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 97 / button | {colonnes.map((colonne) =&gt; ( &lt;div key={colonne.id} className={cn( "flex items-start justify-between gap-3", colonne.primaire &amp;&amp; "font-heading font-semibold" )} &gt; &lt;span className="text-xs text-muted-foreground"&gt;{colonne.header}&lt;/span&gt; &lt;span className={cn("text-right text-sm", colonne.primaire &amp;&amp; "text-sm")}&gt; {colonne.cell(ligne)} &lt;/span&gt; &lt;/div&gt; ))} | — | <code>"flex flex-col gap-1.5 rounded-xl border border-border bg-card p-3 text-left"</code> |
| 126 / Button | aria-label="Page precedente" | variant="outline" ; size="icon-sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 135 / Button | aria-label="Page suivante" | variant="outline" ; size="icon-sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/components/shared/DestructiveConfirmDialog.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 76 / button | Annuler | — | <code>"rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-chrome-hover)] disabled:opacity-60"</code> |
| 84 / button | {enCours ? &lt;Loader2 className="h-4 w-4 animate-spin" /&gt; : null} {libelleFinale} | — | <code>{cn( 'flex items-center gap-2 rounded-[var(--radius-sm)] border px-3.5 py-2 text-[13px] font-semibold text-white', 'border-[var(--status-expire-fg)] bg-[var(--status-expire-fg)] hover:opacity-90', (!correspond &#124;&#124; enCours) &amp;&amp; 'cursor-not-allowed opacity-50 hover:opacity-50', )}</code> |

## frontend/src/components/shared/Dropzone.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 70 / Button | Retirer | variant="ghost" ; size="sm" | <code>"ml-auto text-muted-foreground"</code> |

## frontend/src/components/shared/ErrorBoundary.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 42 / Button | Réessayer | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 46 / Button | Retour à l'accueil | variant="outline" ; asChild=true | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 47 / a | Retour à l'accueil | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/components/shared/FacetedFilters.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 57 / Button | Reinitialiser | variant="ghost" ; size="sm" | <code>"justify-start px-2 text-muted-foreground"</code> |

## frontend/src/components/shared/FilterChips.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 33 / button | {option.libelle} {typeof option.compteur === 'number' ? ( &lt;span className="font-mono text-[11.5px] opacity-90"&gt;{option.compteur}&lt;/span&gt; ) : null} | — | <code>{actif ? CLASSES_BOUTON_ACTIF : CLASSES_BOUTON_INACTIF}</code> |
| 60 / button | {children} {typeof compteur === 'number' ? ( &lt;span className="font-mono text-[11.5px] opacity-90"&gt;{compteur}&lt;/span&gt; ) : null} | — | <code>{actif ? CLASSES_BOUTON_ACTIF : CLASSES_BOUTON_INACTIF}</code> |

## frontend/src/components/shared/HybridCarousel.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 84 / Button | aria-label="Élément précédent" | variant="secondary" ; size="icon" | <code>"absolute left-2 top-1/2 -translate-y-1/2 rounded-full shadow-md"</code> |
| 94 / Button | aria-label="Élément suivant" | variant="secondary" ; size="icon" | <code>"absolute right-2 top-1/2 -translate-y-1/2 rounded-full shadow-md"</code> |
| 110 / button | aria-label={`Aller à l'élément ${i + 1}`} | — | <code>{cn( "h-1.5 w-1.5 rounded-full bg-background/60 transition-all", i === index &amp;&amp; "w-4 bg-background" )}</code> |

## frontend/src/components/shared/LienDetailContextuel.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 21 / Link | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/components/shared/LogoUploader.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 144 / button | {mutation.isPending ? ( &lt;Loader2 className="h-4 w-4 animate-spin" /&gt; ) : ( &lt;ImagePlus className="h-4 w-4" /&gt; )} {logoConfirme ? "Remplacer le logo" : "Ajouter un logo"} | — | <code>"inline-flex h-10 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"</code> |
| 158 / button | Retirer le logo | — | <code>"text-sm font-medium text-red-600 hover:underline disabled:cursor-not-allowed disabled:opacity-40 dark:text-red-400"</code> |
| 207 / button | {mutation.isPending ? ( &lt;Loader2 className="h-4 w-4 animate-spin" /&gt; ) : ( &lt;ImagePlus className="h-4 w-4" /&gt; )} {logoConfirme ? "Remplacer le logo" : "Ajouter un logo"} | — | <code>"inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 py-2 text-xs font-semibold hover:border-[var(--color-brand)] disabled:opacity-60"</code> |
| 221 / button | Retirer le logo | — | <code>"ml-2 rounded-[var(--radius-sm)] px-2 py-2 text-xs font-semibold text-[var(--status-expire-fg)] hover:bg-[var(--color-chrome-hover)] disabled:opacity-60"</code> |

## frontend/src/components/shared/TablePagination.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 25 / button | aria-label="Page précédente" | — | <code>"grid h-8 w-8 place-items-center rounded-[var(--radius-sm)] border border-[var(--color-border)] disabled:cursor-not-allowed disabled:opacity-40"</code> |
| 37 / button | aria-label="Page suivante" | — | <code>"grid h-8 w-8 place-items-center rounded-[var(--radius-sm)] border border-[var(--color-border)] disabled:cursor-not-allowed disabled:opacity-40"</code> |

## frontend/src/components/shared/TableToolbar.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 33 / button | aria-label="Effacer la recherche" | — | <code>"flex-shrink-0 text-[var(--color-text-secondary)] hover:text-[var(--color-brand)]"</code> |
| 59 / button | {enfants} {typeof nombre === 'number' ? ( &lt;span className="font-mono text-[11.5px] opacity-80"&gt;{nombre}&lt;/span&gt; ) : null} | — | <code>{ actif ? 'inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-brand)] bg-[var(--color-brand)] px-3 py-[5px] text-[12.5px] font-semibold text-white' : 'inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-[5px] text-[12.5px] font-semibold text-[var(--color-text-secondary)]' }</code> |

## frontend/src/components/ui/accordion.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 39 / AccordionPrimitive.Trigger | {children} | — | <code>{cn( "group/accordion-trigger relative flex flex-1 items-start justify-between rounded-lg border border-transparent py-2.5 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:after:border-ring disabled:pointer-events-none disabled:opacity-50 **:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-4 **:data-[slot=accordion-trigger-icon]:text-muted-foreground", className )}</code> |

## frontend/src/components/ui/dialog.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 17 / DialogPrimitive.Trigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 29 / DialogPrimitive.Close | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 69 / DialogPrimitive.Close | Close | asChild=true | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 70 / Button | Close | variant="ghost" ; size="icon-sm" | <code>"absolute top-2 right-2"</code> |
| 115 / DialogPrimitive.Close | Close | asChild=true | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 116 / Button | Close | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/components/ui/select.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 17 / SelectPrimitive.Trigger | {children} | — | <code>{cn( "flex h-8 w-full items-center justify-between gap-2 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm whitespace-nowrap transition-colors outline-none data-placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 [&amp;&gt;span]:truncate [&amp;_svg]:size-4 [&amp;_svg]:shrink-0", className )}</code> |

## frontend/src/components/ui/tabs.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 27 / TabsPrimitive.Trigger | Dynamique / transmis par props | — | <code>{cn( "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm", className )}</code> |

## frontend/src/features/archives/components/ArchivesFiltres.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 26 / SelectTrigger | Dynamique / transmis par props | — | <code>"h-8 w-48 text-[12.5px]"</code> |

## frontend/src/features/archives/pages/ArchiveDetailPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 330 / Link | Retour aux archives | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 338 / button | {telechargement.isPending ? "Téléchargement…" : "Télécharger"} | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] disabled:opacity-60"</code> |
| 355 / button | Restaurer | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-brand)] hover:border-[var(--color-brand)]"</code> |

## frontend/src/features/archives/pages/ArchivesPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 95 / Link | {LABEL_TYPE[type]} {titre} Archivé le {dateArchive(item)} | — | <code>"flex items-center gap-3 rounded-[var(--radius-sm)] border border-[var(--color-border)] p-3 text-[13px] transition-colors hover:bg-[var(--color-page-bg)] hover:text-[var(--color-brand)]"</code> |
| 117 / Link | {titre} Archivé le {dateArchive(item)} | — | <code>"flex items-center gap-3 rounded-[var(--radius-sm)] border border-[var(--color-border)] p-3 text-[13px] transition-colors hover:bg-[var(--color-page-bg)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/features/auth/components/LoginForm.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 99 / Link | Mot de passe oublié ? | — | <code>"text-[12.5px] font-semibold text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] hover:underline"</code> |
| 107 / button | {isPending ? &lt;Loader2 className="h-4 w-4 animate-spin" /&gt; : &lt;LogIn className="h-4 w-4" /&gt;} {secondesRestantes &gt; 0 ? `Réessayez dans ${secondesRestantes}s` : isPending ? 'Connexion en cours…' : 'Se connecter'} | — | <code>"flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-brand)] bg-[var(--color-brand)] px-3.5 py-[11px] text-[13.5px] font-semibold text-white transition-colors hover:border-[var(--color-brand-hover)] hover:bg-[var(--color-brand-hover)] disabled:cursor-not-allowed disabled:opacity-70"</code> |

## frontend/src/features/auth/pages/MotDePasseOubliePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 95 / button | {demande.isPending ? &lt;Loader2 className="h-4 w-4 animate-spin" /&gt; : &lt;Mail className="h-4 w-4" /&gt;} {secondesRestantes &gt; 0 ? `Réessayez dans ${secondesRestantes}s` : "Renvoyer un lien"} | — | <code>{CLASSE_BOUTON_PRIMAIRE}</code> |
| 105 / Link | Retour à la connexion | — | <code>"flex items-center justify-center gap-2 text-[12.5px] font-semibold text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] hover:underline"</code> |
| 129 / button | {demande.isPending ? &lt;Loader2 className="h-4 w-4 animate-spin" /&gt; : &lt;Mail className="h-4 w-4" /&gt;} {secondesRestantes &gt; 0 ? `Réessayez dans ${secondesRestantes}s` : demande.isPending ? "Envoi en cours…" : "Envoyer le lien"} | — | <code>{`${CLASSE_BOUTON_PRIMAIRE} mb-4`}</code> |
| 138 / Link | Retour à la connexion | — | <code>"flex items-center justify-center gap-2 text-[12.5px] font-semibold text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] hover:underline"</code> |

## frontend/src/features/auth/pages/ResetPasswordPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 96 / Link | Demander un nouveau lien | — | <code>{`${CLASSE_LIEN_RETOUR} mt-6`}</code> |
| 115 / Link | Se connecter | — | <code>{`${CLASSE_BOUTON_PRIMAIRE} mt-6`}</code> |
| 172 / button | {reinitialisation.isPending ? &lt;Loader2 className="h-4 w-4 animate-spin" /&gt; : &lt;Lock className="h-4 w-4" /&gt;} {secondesRestantes &gt; 0 ? `Réessayez dans ${secondesRestantes}s` : reinitialisation.isPending ? "Enregistrement en cours…" : "Définir le mot de passe"} | — | <code>{`${CLASSE_BOUTON_PRIMAIRE} mb-4`}</code> |
| 181 / Link | Retour à la connexion | — | <code>{CLASSE_LIEN_RETOUR}</code> |

## frontend/src/features/comptes/components/FormulaireMotDePasse.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 128 / button | aria-label={ visible ? "Masquer le mot de passe" : "Afficher le mot de passe" } | — | <code>"absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-white/10"</code> |
| 192 / Link | Mot de passe oublié ? | — | <code>"self-start text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"</code> |
| 363 / button | {changement.isPending &amp;&amp; ( &lt;LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /&gt; )} Modifier le mot de passe | — | <code>"inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"</code> |

## frontend/src/features/comptes/pages/ParametresCompte.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 523 / button | Nouveau compte | — | <code>"inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"</code> |
| 703 / button | {creerUtilisateur.isPending ? "Création…" : "Créer le compte"} | — | <code>"inline-flex h-10 items-center rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"</code> |
| 714 / button | Annuler | — | <code>"inline-flex h-10 items-center rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-black/5 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"</code> |
| 874 / button | Enregistrer | — | <code>"h-8 rounded-lg border border-emerald-600 px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-emerald-400 dark:text-emerald-300 dark:hover:bg-emerald-400/10"</code> |
| 910 / button | {suspendu ? "Réactiver" : "Désactiver"} ; title={ estCompteCourant ? "Vous ne pouvez pas désactiver votre propre compte" : undefined } | — | <code>{cn( "h-8 rounded-lg border px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40", suspendu ? "border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-400/30 dark:text-emerald-300 dark:hover:bg-emerald-400/10" : "border-red-200 text-red-600 hover:bg-red-50 dark:border-red-400/30 dark:text-red-400 dark:hover:bg-red-400/10", )}</code> |
| 1004 / button | {texte} | — | <code>{cn( "h-8 rounded-lg px-3 text-xs font-medium transition-colors", actif ? "bg-white text-emerald-700 shadow-sm dark:bg-emerald-500 dark:text-emerald-950" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200", )}</code> |
| 1037 / button | aria-label={libelle} | — | <code>{cn( "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors", coche ? "bg-emerald-600" : "bg-slate-300 dark:bg-white/20", )}</code> |

## frontend/src/features/conventions/components/ConventionFiltres.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 56 / SelectTrigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 85 / Button | Réinitialiser | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 93 / Button | Appliquer | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/conventions/components/ConventionForm.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 247 / SelectTrigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 280 / SelectTrigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 307 / SelectTrigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 334 / SelectTrigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 363 / Button | {enCours &amp;&amp; &lt;LoaderCircle className="animate-spin" /&gt;} {convention ? "Enregistrer les modifications" : "Créer la convention"} | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 367 / Button | Annuler | variant="outline" | <code>"border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)]"</code> |

## frontend/src/features/conventions/pages/ConventionDetailPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 87 / button | Modifier | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 97 / button | Renouveler | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 107 / button | Archiver | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--status-expire-fg)] hover:text-[var(--status-expire-fg)]"</code> |

## frontend/src/features/conventions/pages/ConventionsListePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 80 / Link | Nouvelle convention | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)]"</code> |
| 130 / Link | Nouvelle convention | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)]"</code> |
| 169 / Link | {convention.titre} | — | <code>"text-[13.5px] font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/features/cotutelles/components/CotutelleCard.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 10 / Link | {cotutelle.nom_doctorant} {cotutelle.etat_avancement &amp;&amp; &lt;StatusBadge libelle={obtenirInfoStatut(cotutelle.etat_avancement).libelle} tonalite={obtenirInfoStatut(cotutelle.etat_avancement).tonalite} /&gt;} {cotutelle.specialite &amp;&amp; ( &lt;p className="text-sm text-muted-foreground"&gt;{cotutelle.specialite}&lt;/p&gt; )} {cotutelle.type === "COTUTELLE" ? "Co-tutelle" : "Co-encadrement"} | — | <code>"flex flex-col gap-2 rounded-md border border-border p-4 transition-colors hover:bg-accent"</code> |

## frontend/src/features/cotutelles/components/CotutelleForm.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 114 / SelectTrigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 171 / Button | {enCours &amp;&amp; &lt;LoaderCircle className="animate-spin" /&gt;} {cotutelle ? "Enregistrer les modifications" : "Creer la cotutelle"} | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 175 / Button | Annuler | variant="outline" | <code>"border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)]"</code> |

## frontend/src/features/cotutelles/pages/CotutelleDetailPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 80 / button | Modifier | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 90 / button | Archiver | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--status-expire-fg)] hover:text-[var(--status-expire-fg)]"</code> |

## frontend/src/features/cotutelles/pages/CotutellesListePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 53 / button | Nouvelle cotutelle | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)]"</code> |
| 92 / button | Nouvelle cotutelle | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)]"</code> |
| 124 / Link | {cotutelle.nom_doctorant} | — | <code>"text-[13.5px] font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/features/documents/components/DocumentDropzone.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 201 / Button | Ajouter des documents | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 221 / SelectTrigger | aria-label={`Type du document ${document.fichier.name}`} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 232 / Button | aria-label={`Retirer ${document.fichier.name}`} | variant="ghost" ; size="icon-sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 260 / Button | {envoiEnCours ? `Téléversement en cours… ${progression}%` : `Téléverser ${documentsSelectionnes.length === 1 ? "le document" : "les documents"}`} | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/documents/components/DocumentModifierDialog.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 89 / SelectTrigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 103 / Button | Annuler | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 106 / Button | {modification.isPending ? "Enregistrement…" : "Enregistrer"} | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/documents/components/DocumentVersionsListe.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 44 / Button | Dynamique / transmis par props | variant="ghost" ; size="icon" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/documents/components/ListeDocumentsEntite.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 214 / Button | aria-label={`Modifier ${document.nom_fichier}`} ; title={`Modifier ${document.nom_fichier}`} | variant="ghost" ; size="icon" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 231 / Button | {nouvelleVersion.isPending ? "Envoi…" : "Nouvelle version"} ; aria-label={`Nouvelle version de ${document.nom_fichier}`} | variant="ghost" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 244 / button | aria-label={`Supprimer ${document.nom_fichier}`} ; title={`Supprimer ${document.nom_fichier}`} | — | <code>"rounded-md p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-950/40"</code> |
| 255 / Button | aria-label={`Télécharger ${document.nom_fichier}`} ; title={`Télécharger ${document.nom_fichier}`} | variant="ghost" ; size="icon" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/documents/pages/DocumentDetailPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 96 / button | {telechargement.isPending ? "Téléchargement…" : "Télécharger"} | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)] disabled:opacity-60"</code> |
| 111 / button | Archiver | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--status-expire-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--status-expire-fg)] hover:bg-[var(--status-expire-bg)]"</code> |
| 154 / Link | projet associé | — | <code>"font-semibold text-[var(--color-brand)] hover:underline"</code> |
| 165 / Link | convention associée | — | <code>"font-semibold text-[var(--color-brand)] hover:underline"</code> |
| 176 / Link | cotutelle associée | — | <code>"font-semibold text-[var(--color-brand)] hover:underline"</code> |
| 187 / Link | partenariat associé | — | <code>"font-semibold text-[var(--color-brand)] hover:underline"</code> |

## frontend/src/features/documents/pages/DocumentsListePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 31 / Link | aria-label="Ouvrir le document" | — | <code>"rounded p-1 text-[var(--color-text-secondary)] hover:bg-[var(--color-active-zone)] hover:text-[var(--color-brand-deep)]"</code> |
| 34 / button | aria-label={`Télécharger ${document.nom_fichier}`} | — | <code>"rounded p-1 text-[var(--color-text-secondary)] hover:bg-[var(--color-active-zone)] hover:text-[var(--color-brand-deep)] disabled:opacity-50"</code> |
| 103 / Link | Téléverser un document | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)]"</code> |
| 120 / Link | Retour à la fiche {cibleDocuments.libelle} | — | <code>"font-semibold text-[var(--color-brand)] hover:underline"</code> |
| 126 / Link | Afficher tous les documents | — | <code>"font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-brand)] hover:underline"</code> |
| 159 / Link | Téléverser un document | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)]"</code> |

## frontend/src/features/documents/pages/DocumentUploadPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 80 / button | Retour | — | <code>"rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 101 / TabsTrigger | {CONFIGURATION_CIBLES[cle].onglet} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 144 / SelectTrigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/espace-public/components/AppelCollaboration.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 41 / Link | Proposer une collaboration | — | <code>"vt-btn vt-btn-primary"</code> |

## frontend/src/features/espace-public/components/BandeLogos.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 14 / Link | aria-label={copie ? undefined : `Voir le partenaire ${partenaire.nom}`} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/espace-public/components/CartesPubliques.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 48 / Link | {partenaire.nom} | — | <code>"vt-stretch"</code> |
| 58 / a | Site web (ouvre un nouvel onglet) | — | <code>"vt-pt-link"</code> |
| 85 / Link | {(logoPartenaire &#124;&#124; partenariat.partenaires.length &gt; 0) &amp;&amp; ( &lt;div className="vt-card-top"&gt; {logoPartenaire?.logo_url ? ( &lt;span className="vt-card-partner-logo"&gt; &lt;img src={logoPartenaire.logo_url} alt="" loading="lazy" decoding="async" /&gt; &lt;/span&gt; ) : null} {partenariat.partenaires.length &gt; 0 &amp;&amp; &lt;span className="vt-card-partner-count"&gt;{partenariat.partenaires.length} partenaire(s)&lt;/span&gt;} &lt;/div&gt; )} {partenariat.domaine} {partenariat.intitule} {partenariat.objet &amp;&amp; &lt;p&gt;{partenariat.objet}&lt;/p&gt;} {partenariat.etablissements.length &gt; 0 &amp;&amp; ( &lt;ul className="vt-tags" aria-label="Établissements associés"&gt; {partenariat.etablissements.map((etablissement) =&gt; ( &lt;li key={etablissement.id}&gt;{etablissement.sigle ?? etablissement.nom}&lt;/li&gt; ))} &lt;/ul&gt; )} Détail | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 165 / Link | {contenu} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 205 / Link | {projet.domaine &amp;&amp; ( &lt;div className="vt-time-tags"&gt; &lt;span className={classeTagDomaine(projet.domaine)}&gt;{libellerDomaineTimeCard(projet.domaine)}&lt;/span&gt; &lt;/div&gt; )} {projet.nom} {projet.intitule_officiel &amp;&amp; projet.intitule_officiel !== projet.nom &amp;&amp; ( &lt;p className="vt-time-official-title"&gt;{projet.intitule_officiel}&lt;/p&gt; )} {projet.description &amp;&amp; &lt;p className="vt-time-description"&gt;{projet.description}&lt;/p&gt;} {partenairesAffiches.length &gt; 0 &amp;&amp; ( &lt;ul className="vt-time-partners" aria-label="Partenaires du projet"&gt; {partenairesAffiches.map((partenaire) =&gt; &lt;li key={partenaire.id}&gt;{partenaire.nom}&lt;/li&gt;)} {reste &gt; 0 &amp;&amp; &lt;li&gt;+{reste}&lt;/li&gt;} &lt;/ul&gt; )} {projet.etablissement &amp;&amp; ( &lt;span&gt;&lt;Landmark aria-hidden="true" /&gt;{projet.etablissement.sigle ?? projet.etablissement.nom}&lt;/span&gt; )} {variante === "liste" &amp;&amp; &lt;span className="vt-card-action" aria-hidden="true"&gt;&lt;ArrowRight size={20} /&gt;&lt;/span&gt;} | — | <code>{`vt-time-card vt-time-card-${varianteCSS} ${className ?? ""}`}</code> |
| 249 / Link | {imagePrincipale ? ( &lt;motion.img layoutId={`cover-${publication.id}`} src={imagePrincipale} alt={texteAlternatif} className="vt-art-img" loading="lazy" decoding="async" /&gt; ) : ( &lt;ImageDefaut alt="" className="vt-art-img vt-image-defaut" /&gt; )} Actualité {publication.titre} {publication.description_publique &amp;&amp; &lt;p&gt;{publication.description_publique}&lt;/p&gt;} {publication.projet.nom} {publication.date_publication &amp;&amp; ( &lt;span&gt; &lt;CalendarDays aria-hidden="true" /&gt; {new Intl.DateTimeFormat("fr-FR", { month: "short", year: "numeric" }).format(new Date(`${publication.date_publication.slice(0, 10)}T12:00:00`))} &lt;/span&gt; )} Détail | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/espace-public/components/EmptyStateSection.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 25 / a | {actionLibelle} | — | <code>"vt-empty-btn"</code> |

## frontend/src/features/espace-public/components/EnTeteSection.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 40 / Link | {libelleTout} | — | <code>"vt-btn-circle-arrow"</code> |

## frontend/src/features/espace-public/components/FilAriane.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 20 / Link | aria-label={etape.libelle} ; title={etape.libelle} | — | <code>"vt-crumb-accueil"</code> |
| 24 / Link | {etape.libelle} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/espace-public/components/FormulaireContact.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 133 / button | Copier | — | <code>"vt-btn vt-btn-ghost"</code> |
| 139 / button | Envoyer un autre message | — | <code>"vt-btn vt-btn-ghost"</code> |
| 268 / button | {mutation.isPending ? &lt;Loader2 size={16} className="animate-spin" aria-hidden="true" /&gt; : &lt;Send size={16} aria-hidden="true" /&gt;} {mutation.isPending ? "Envoi en cours…" : "Envoyer le message"} | — | <code>"vt-btn vt-btn-primary"</code> |

## frontend/src/features/espace-public/components/HeroAccueil.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 34 / Link | Nos partenaires | — | <code>"vt-btn vt-btn-primary"</code> |
| 35 / Link | Nous contacter | — | <code>"vt-btn vt-btn-outline"</code> |

## frontend/src/features/espace-public/components/ListePartenariatsPubliques.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 68 / button | Tous | — | <code>"vt-filter-pill"</code> |
| 70 / button | {libellerDomaine(valeur)} | — | <code>"vt-filter-pill"</code> |
| 89 / Button | Réessayer | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 112 / Button | Précédent | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 114 / button | {index + 1} ; aria-label={`Page ${index + 1}`} | — | <code>"vt-pager-num"</code> |
| 116 / Button | Suivant | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/espace-public/components/PageIntrouvable.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 22 / Link | Retour à l'accueil | — | <code>"vt-404-btn"</code> |
| 27 / Link | Nos actualités | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 28 / Link | Nos projets | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 29 / Link | Nos partenaires | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 30 / Link | Contact | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/espace-public/components/PartageSocial.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 30 / a | Facebook ; aria-label="Partager sur Facebook" | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 39 / a | LinkedIn ; aria-label="Partager sur LinkedIn" | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 48 / a | Courriel ; aria-label="Partager par courriel" | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 55 / button | {copie ? &lt;Check size={17} aria-hidden="true" /&gt; : &lt;Copy size={17} aria-hidden="true" /&gt;} {copie ? "Lien copié" : "Copier"} ; aria-label="Copier le lien de cette page" | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/espace-public/components/SectionEtablissements.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 23 / Link | Tous les établissements | — | <code>"vt-btn vt-btn-ghost"</code> |
| 34 / Link | {etab.logo_url ? ( &lt;span className="vt-mono"&gt; &lt;img src={etab.logo_url} alt="" loading="lazy" decoding="async" /&gt; &lt;/span&gt; ) : null} {etab.nom} {etab.sigle &amp;&amp; ( &lt;div className="vt-place"&gt; &lt;MapPin size={15} aria-hidden="true" /&gt; {etab.sigle} &lt;/div&gt; )} Fiche de l'établissement et projets publics. Voir la fiche | — | <code>"vt-card-link"</code> |

## frontend/src/features/espace-public/components/SectionPartenaires.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 41 / Link | aria-label={`Voir le partenaire ${partenaire.nom}`} | — | <code>"vt-partner-logo-box"</code> |

## frontend/src/features/espace-public/pages/ActualitesPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 86 / button | Tous | — | <code>"vt-filter-btn"</code> |
| 88 / button | {libelle} | — | <code>"vt-filter-btn"</code> |
| 107 / Button | Réessayer | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 137 / Link | {image ? &lt;img src={image} alt="" loading="lazy" decoding="async" /&gt; : &lt;ImageDefaut alt="" className="vt-image-defaut" /&gt;} {publication.titre} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 153 / Button | Charger plus | variant="outline" | <code>"rounded-md"</code> |
| 158 / Button | Précédent | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 160 / button | {index + 1} ; aria-label={`Page ${index + 1}`} | — | <code>"vt-pager-num"</code> |
| 162 / Button | Suivant | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/espace-public/pages/ProjetsPartenariatsPubliquePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 36 / Button | Précédent | variant="outline" ; size="sm" | <code>"rounded-full"</code> |
| 42 / Button | Suivant | variant="outline" ; size="sm" | <code>"rounded-full"</code> |
| 269 / TabsTrigger | Projets | — | <code>"rounded-full border px-5 py-2 data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"</code> |
| 272 / TabsTrigger | Partenariats | — | <code>"rounded-full border px-5 py-2 data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"</code> |
| 275 / TabsTrigger | Partenaires | — | <code>"rounded-full border px-5 py-2 data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"</code> |
| 278 / TabsTrigger | Publications | — | <code>"rounded-full border px-5 py-2 data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"</code> |

## frontend/src/features/espace-public/pages/PublicationDetailPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 35 / Link | Retour aux actualités | — | <code>"vt-btn vt-btn-ghost"</code> |
| 84 / Link | {publication.projet.nom} → | — | <code>"vt-card-link"</code> |

## frontend/src/features/espace-public/pages/PublicPartenaireDetailPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 27 / button | Réessayer | — | <code>"vt-btn vt-btn-ghost"</code> |
| 75 / a | Visiter le site | — | <code>"vt-external-link"</code> |
| 87 / Link | {partenariat.intitule} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/espace-public/pages/PublicPartenairesListePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 31 / Link | {partenaire.logo_url ? ( &lt;span className="vt-partenaire-logo-image"&gt; &lt;img src={partenaire.logo_url} alt="" loading="lazy" decoding="async" /&gt; &lt;/span&gt; ) : null} {partenaire.nom} {partenaire.pays} ; aria-label={`Voir le partenaire ${partenaire.nom}, ${partenaire.pays}`} | — | <code>"vt-logo-tile vt-partenaire-logo"</code> |
| 130 / Button | Réessayer | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 153 / Button | Précédent | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 157 / Button | Suivant | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/espace-public/pages/PublicPartenariatDetailPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 25 / button | Réessayer | — | <code>"vt-btn vt-btn-ghost"</code> |
| 58 / Link | {partenaire.nom} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/espace-public/pages/PublicPartenariatsListePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 106 / button | Tous les domaines | — | <code>"vt-filter-btn"</code> |
| 108 / button | {libellerDomaine(valeur)} | — | <code>"vt-filter-btn"</code> |
| 115 / button | {option.libelle} | — | <code>"vt-filter-btn"</code> |
| 143 / Button | Réessayer | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 165 / Button | Précédent | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 167 / button | {index + 1} ; aria-label={`Page ${index + 1}`} | — | <code>"vt-pager-num"</code> |
| 169 / Button | Suivant | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/espace-public/pages/PublicProjetDetailPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 29 / button | Réessayer | — | <code>"vt-btn vt-btn-ghost"</code> |
| 79 / Link | {partenaire.nom} | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/espace-public/pages/PublicProjetsListePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 52 / button | {statut.libelle} | — | <code>"vt-filter-btn"</code> |
| 58 / button | Tous les domaines | — | <code>"vt-filter-btn"</code> |
| 60 / button | {libellerDomaine(domaine)} | — | <code>"vt-filter-btn"</code> |
| 128 / Button | Réessayer | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 150 / Button | Précédent | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 152 / button | {index + 1} ; aria-label={`Page ${index + 1}`} | — | <code>"vt-pager-num"</code> |
| 154 / Button | Suivant | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/etablissements/components/FiltreTypeStatistique.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 28 / button | {option.libelle} | — | <code>{cn( "rounded-[calc(var(--radius-sm)-2px)] px-3 py-1.5 text-[12.5px] font-semibold transition-colors", valeur === option.valeur ? "bg-[var(--color-surface)] text-[var(--color-brand)] shadow-[var(--shadow-sm)]" : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]", )}</code> |

## frontend/src/features/etablissements/pages/EtablissementDetailPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 187 / button | {item.libelle} {item.compteur !== undefined ? ( &lt;span className={cn( "rounded-full px-1.5 py-0.5 text-[11px] font-semibold", actif ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500 dark:bg-white/10", )} &gt; {item.compteur} &lt;/span&gt; ) : null} | — | <code>{cn( "flex h-11 min-w-fit flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-medium transition", actif ? "bg-emerald-600 text-white shadow-sm" : "text-slate-600 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10", )}</code> |
| 243 / Link | {projet.nom} | — | <code>"font-semibold text-[var(--color-brand)] hover:underline"</code> |
| 290 / Link | {nomsPartenaires &#124;&#124; partenariat.intitule} | — | <code>"font-semibold text-[var(--color-brand)] hover:underline"</code> |
| 336 / Link | {partenaire.nom} | — | <code>"font-semibold text-[var(--color-brand)] hover:underline"</code> |

## frontend/src/features/etablissements/pages/EtablissementsListePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 207 / Link | {etablissement.logo_url ? ( &lt;LogoMedia src={etablissement.logo_url} nom={etablissement.nom} className="h-full w-full object-contain p-0.5 text-[10px]" loading="lazy" /&gt; ) : ( initiales(etablissement.nom) )} {etablissement.nom} {etablissement.sigle ?? "—"} | — | <code>"flex min-w-0 items-center gap-3"</code> |
| 239 / Link | aria-label={`Ouvrir ${etablissement.nom}`} | — | <code>"inline-grid h-8 w-8 place-items-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/features/export/components/ExportButton.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 20 / Button | Exporter | variant="outline" ; size="sm" | <code>{className}</code> |

## frontend/src/features/export/components/ExportFilters.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 325 / Button | Tout sélectionner | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 338 / Button | Effacer la sélection | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/export/components/ExportHistory.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 120 / Button | Précédent ; aria-label="Page précédente de l’historique" | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 130 / Button | Suivant ; aria-label="Page suivante de l’historique" | variant="outline" ; size="sm" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/export/components/ExportModal.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 68 / button | {f.label} {f.description} | — | <code>{cn( "flex flex-col items-center gap-2 rounded-lg border-2 p-4 text-center transition-colors", format === f.value ? "border-primary bg-primary/5 text-foreground" : "border-border text-muted-foreground hover:bg-accent/50" )}</code> |
| 88 / Button | Annuler | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 91 / Button | {exportMutation.isPending ? ( &lt;&gt; &lt;Loader2 size={16} className="animate-spin" /&gt; Export en cours... &lt;/&gt; ) : ( &lt;&gt; &lt;FileDown size={16} /&gt; Telecharger en {format.toUpperCase()} &lt;/&gt; )} | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/export/components/ExportPreview.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 153 / Button | {telechargementEnCours ? ( &lt;LoaderCircle aria-hidden="true" className="size-4 animate-spin" /&gt; ) : ( &lt;Download aria-hidden="true" className="size-4" /&gt; )} {telechargementEnCours ? 'Génération en cours…' : 'Télécharger l’export'} | default / default implicites | <code>"h-11 w-full gap-2 rounded-lg bg-[var(--color-brand)] text-[var(--color-brand-text)] hover:bg-[var(--color-brand-hover)]"</code> |

## frontend/src/features/messages-contact/pages/MessagesContactPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 114 / button | {option.libelle} | — | <code>{cn( "rounded-[calc(var(--radius-sm)-2px)] px-2.5 py-1 text-[12px] font-semibold transition-colors", filtre === option.valeur ? "bg-[var(--color-surface)] text-[var(--color-brand)] shadow-[var(--shadow-sm)]" : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]", )}</code> |
| 161 / button | {!message.est_lu ? ( &lt;span aria-label="Non lu" className="h-2 w-2 flex-shrink-0 rounded-full bg-[var(--color-brand)]" /&gt; ) : null} {message.nom} {formaterDateListe(message.date_creation)} {message.sujet} {message.message} | — | <code>{cn( "flex w-full flex-col gap-1 border-b border-[var(--color-border)] px-4 py-3.5 text-left transition-colors", actif ? "bg-[var(--color-active-zone)]" : "hover:bg-[var(--color-page-bg)]", )}</code> |
| 216 / a | aria-label="Répondre" ; title="Répondre" | — | <code>"grid h-8 w-8 place-items-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)] hover:text-[var(--color-brand)]"</code> |
| 224 / button | aria-label="Supprimer le message" ; title="Supprimer" | — | <code>"grid h-8 w-8 place-items-center rounded-[var(--radius-sm)] text-[var(--status-expire-fg)] hover:bg-[var(--color-page-bg)]"</code> |
| 247 / a | &amp;lt; {selection.email} &amp;gt; | — | <code>"break-all text-[13px] text-[var(--color-text-secondary)] hover:underline"</code> |
| 260 / a | {selection.telephone} | — | <code>"hover:underline"</code> |
| 286 / button | aria-label="Actualiser les messages" ; title="Actualiser" | — | <code>"fixed bottom-6 right-6 z-40 grid h-12 w-12 place-items-center rounded-full bg-[var(--color-brand)] text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand)]"</code> |

## frontend/src/features/notifications/components/NotificationItem.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 59 / button | {notification.titre} {!notification.est_lue ? ( &lt;span aria-label="Non lue" className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-primary" /&gt; ) : null} {contenu ? ( &lt;div className="mt-2 flex min-w-0 flex-col gap-2"&gt; &lt;dl className="flex min-w-0 flex-col gap-1 text-[13px] leading-5"&gt; {contenu.champs.map((champ) =&gt; ( &lt;div key={champ.libelle} className="flex min-w-0 gap-2"&gt; &lt;dt className="w-[78px] flex-shrink-0 text-muted-foreground"&gt;{champ.libelle}&lt;/dt&gt; &lt;dd className="min-w-0 break-words font-medium text-foreground [overflow-wrap:anywhere]"&gt; {champ.valeur} &lt;/dd&gt; &lt;/div&gt; ))} &lt;/dl&gt; {contenu.corps ? ( &lt;blockquote className="min-w-0 break-words whitespace-pre-wrap rounded-lg border-l-2 border-primary/60 bg-muted/50 px-3 py-2 text-[13px] leading-6 text-foreground [overflow-wrap:anywhere] line-clamp-6"&gt; {contenu.corps} &lt;/blockquote&gt; ) : null} &lt;/div&gt; ) : ( &lt;p className="mt-1.5 whitespace-pre-wrap break-words text-[13px] leading-5 text-muted-foreground [overflow-wrap:anywhere] line-clamp-4"&gt; {notification.message} &lt;/p&gt; )} {formaterDateNotification(notification.date_creation)} | — | <code>"block w-full min-w-0 px-4 py-3.5 text-left"</code> |
| 114 / button | Supprimer le message | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-60"</code> |

## frontend/src/features/notifications/pages/NotificationsPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 24 / button | Tout marquer comme lu | — | <code>"rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/features/partenaires/components/ContactDialog.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 159 / button | aria-label={`Retirer l'adresse e-mail ${index + 2}`} | — | <code>"mt-2 rounded p-2 text-[var(--color-text-secondary)] hover:text-destructive"</code> |
| 163 / button | Ajouter une adresse e-mail | — | <code>"mb-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-brand)]"</code> |
| 178 / button | aria-label={`Retirer le numéro ${index + 2}`} | — | <code>"mt-2 rounded p-2 text-[var(--color-text-secondary)] hover:text-destructive"</code> |
| 182 / button | Ajouter un numéro | — | <code>"mb-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-brand)]"</code> |
| 192 / button | Annuler | — | <code>"rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3.5 py-2 text-[13px] font-semibold hover:bg-[var(--color-chrome-hover)] disabled:opacity-60"</code> |
| 200 / button | {enCours ? &lt;Loader2 className="h-4 w-4 animate-spin" /&gt; : &lt;Save className="h-4 w-4" /&gt;} Enregistrer | — | <code>"flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-brand)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-hover)] disabled:cursor-not-allowed disabled:opacity-50"</code> |

## frontend/src/features/partenaires/components/ContactForm.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 122 / Button | Annuler | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 125 / Button | {enCours &amp;&amp; &lt;LoaderCircle className="animate-spin" /&gt;} {contact ? "Enregistrer" : "Ajouter le contact"} | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/partenaires/components/ContactsSection.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 96 / button | Ajouter | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 py-1.5 text-[12.5px] font-semibold hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 115 / button | Ajouter un contact | — | <code>"flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-brand)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-hover)]"</code> |
| 153 / button | aria-label={`Modifier ${contact.nom}`} | — | <code>"rounded-md p-1.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-active-zone)] hover:text-[var(--color-brand-deep)]"</code> |
| 161 / button | aria-label={`Supprimer ${contact.nom}`} | — | <code>"rounded-md p-1.5 text-[var(--color-text-secondary)] hover:bg-[var(--status-expire-bg)] hover:text-[var(--status-expire-fg)]"</code> |

## frontend/src/features/partenaires/components/PartenaireCard.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 18 / button | {partenaire.nom} {partenaire.type} - {partenaire.pays} {partenaire.site_web &amp;&amp; ( &lt;span className="flex items-center gap-1"&gt; &lt;Globe size={12} /&gt; Site web &lt;/span&gt; )} {partenaire.est_strategique &amp;&amp; ( &lt;span className="flex items-center gap-1 text-accent-foreground"&gt; &lt;Star size={12} className="fill-current" /&gt; Strategique &lt;/span&gt; )} {partenaire.contacts &amp;&amp; partenaire.contacts.length &gt; 0 &amp;&amp; ( &lt;span className="flex items-center gap-1"&gt; &lt;Building2 size={12} /&gt; {partenaire.contacts.length} contact{partenaire.contacts.length &gt; 1 ? "s" : ""} &lt;/span&gt; )} | — | <code>"w-full text-left"</code> |

## frontend/src/features/partenaires/components/PartenaireCoordonnees.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 54 / a | {ligne.valeur} | — | <code>{CLASSE_LIEN}</code> |

## frontend/src/features/partenaires/components/PartenaireForm.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 198 / button | {logoFichier ? 'Remplacer le logo' : 'Ajouter un logo'} | — | <code>"inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 py-2 text-xs font-semibold hover:border-[var(--color-brand)]"</code> |
| 207 / button | Retirer | — | <code>"ml-2 inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-2 text-xs font-semibold text-[var(--status-expire-fg)] hover:bg-[var(--color-chrome-hover)]"</code> |
| 303 / button | aria-label={`Retirer le numéro ${index + 2}`} | — | <code>"mt-2 rounded p-2 text-[var(--color-text-secondary)] hover:text-destructive"</code> |
| 306 / button | Ajouter un numéro | — | <code>"inline-flex items-center gap-1 self-start text-xs font-semibold text-[var(--color-brand)]"</code> |
| 312 / button | aria-label={`Retirer l'adresse e-mail ${index + 2}`} | — | <code>"mt-2 rounded p-2 text-[var(--color-text-secondary)] hover:text-destructive"</code> |
| 315 / button | Ajouter une adresse e-mail | — | <code>"inline-flex items-center gap-1 self-start text-xs font-semibold text-[var(--color-brand)]"</code> |
| 376 / button | {enCours ? &lt;Loader2 className="h-4 w-4 animate-spin" /&gt; : &lt;Save className="h-4 w-4" /&gt;} Enregistrer | — | <code>"flex items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-brand)] bg-[var(--color-brand)] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-hover)] disabled:cursor-not-allowed disabled:opacity-70"</code> |
| 385 / button | Annuler | — | <code>"inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] hover:text-[var(--color-text-primary)]"</code> |

## frontend/src/features/partenaires/components/RenouvellementPartenaireDialog.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 246 / Button | Annuler | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 249 / Button | {renouvellement.isPending ? "Enregistrement…" : "Renouveler"} | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/partenaires/pages/PartenaireCreatePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 85 / Link | Ouvrir la fiche de {partenaire.nom} | — | <code>"inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-brand)] underline underline-offset-2"</code> |
| 110 / Link | {partenaire.nom} | — | <code>"font-semibold text-[var(--color-brand)] underline underline-offset-2"</code> |
| 293 / Button | Vérifier le nom | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 296 / Button | Annuler | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 311 / DialogClose | Dynamique / transmis par props | asChild=true | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 312 / button | aria-label="Fermer la vérification du partenaire" | — | <code>"absolute right-3 top-3 rounded-md p-2 text-muted-foreground hover:bg-muted"</code> |
| 377 / Button | Annuler | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 384 / Button | Continuer | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/partenaires/pages/PartenaireDetailPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 122 / button | Renouveler | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] hover:text-[var(--color-text-primary)]"</code> |
| 135 / button | Rendre visible | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-brand)]"</code> |
| 152 / button | Archiver | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--status-expire-fg)] hover:text-[var(--status-expire-fg)]"</code> |

## frontend/src/features/partenaires/pages/PartenairesListePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 154 / Link | {partenaire.nom} | — | <code>"flex items-center gap-3 font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/features/partenariats/components/PartenariatForm.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 179 / button | {enCours ? &lt;Loader2 className="h-4 w-4 animate-spin" /&gt; : &lt;Save className="h-4 w-4" /&gt;} Enregistrer | — | <code>"flex items-center justify-center gap-2 self-start rounded-[var(--radius-sm)] border border-[var(--color-brand)] bg-[var(--color-brand)] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-hover)] disabled:opacity-70"</code> |
| 187 / button | Annuler | — | <code>"rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)] disabled:cursor-not-allowed disabled:opacity-60"</code> |

## frontend/src/features/partenariats/components/PartenariatInformations.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 89 / LienDetailContextuel | {partenaire.nom} | — | <code>"flex items-center gap-2.5 font-semibold text-[var(--color-brand)] hover:underline"</code> |

## frontend/src/features/partenariats/components/PartenariatWizard.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 237 / button | Précédent | — | <code>"flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3.5 py-2 text-[13px] font-semibold hover:bg-[var(--color-chrome-hover)] disabled:cursor-not-allowed disabled:opacity-50"</code> |
| 249 / button | {isPending ? &lt;Loader2 className="h-4 w-4 animate-spin" /&gt; : &lt;Save className="h-4 w-4" /&gt;} Créer le partenariat | — | <code>"flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-brand)] bg-[var(--color-brand)] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-hover)] disabled:opacity-70"</code> |
| 259 / button | Suivant | — | <code>"flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-brand)] bg-[var(--color-brand)] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-hover)] disabled:cursor-not-allowed disabled:opacity-50"</code> |
| 269 / button | Annuler | — | <code>"rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)] disabled:cursor-not-allowed disabled:opacity-60"</code> |

## frontend/src/features/partenariats/components/SelectionPartenaires.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 52 / button | Nouveau partenaire | — | <code>"inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-[var(--color-brand-deep)]"</code> |

## frontend/src/features/partenariats/pages/PartenariatDetailPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 111 / button | Ajouter à la vitrine | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-brand)]"</code> |
| 125 / button | Renouveler | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 135 / button | Archiver | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--status-expire-fg)] hover:text-[var(--status-expire-fg)]"</code> |

## frontend/src/features/partenariats/pages/PartenariatsListePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 134 / Link | Nouveau partenariat | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)]"</code> |
| 186 / button | Réinitialiser | — | <code>"inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 text-[12.5px] font-semibold text-[var(--color-brand)] hover:bg-[var(--color-active-zone)]"</code> |
| 250 / Link | {partenariat.intitule} | — | <code>"line-clamp-2 break-words font-semibold leading-5 text-[var(--color-text-primary)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/features/projets/components/ProjetFiltres.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 59 / SelectTrigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 101 / Button | Réinitialiser | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 110 / Button | Appliquer | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/projets/components/ProjetForm.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 140 / SelectTrigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 195 / Button | Annuler | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 196 / Button | {enCours &amp;&amp; &lt;LoaderCircle className="animate-spin" /&gt;} {projet ? "Enregistrer les modifications" : "Créer le projet"} | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/projets/components/ProjetOngletsFiche.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 12 / TabsTrigger | Informations | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 13 / TabsTrigger | Documents | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/projets/components/ProjetWizard.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 356 / SelectTrigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 566 / Button | Précédent | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 575 / Button | {(creation.isPending &#124;&#124; uploadDocument.isPending) &amp;&amp; &lt;LoaderCircle className="animate-spin" /&gt;} {derniereEtape ? "Créer le projet" : "Suivant"} | default / default implicites | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 583 / Button | Annuler | variant="outline" | <code>"border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)]"</code> |

## frontend/src/features/projets/components/SelectionBailleurs.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 89 / button | Créer « {terme} » | — | <code>"flex items-center gap-1.5 self-start rounded-md border border-dashed border-[var(--color-brand)] px-2.5 py-1.5 text-[12.5px] font-semibold text-[var(--color-brand)] transition-colors hover:bg-[var(--color-brand)]/5 disabled:opacity-60"</code> |

## frontend/src/features/projets/components/SelectionBeneficiaires.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 89 / button | Créer « {terme} » | — | <code>"flex items-center gap-1.5 self-start rounded-md border border-dashed border-[var(--color-brand)] px-2.5 py-1.5 text-[12.5px] font-semibold text-[var(--color-brand)] transition-colors hover:bg-[var(--color-brand)]/5 disabled:opacity-60"</code> |

## frontend/src/features/projets/components/SelectionPorteur.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 89 / button | Nouveau porteur | — | <code>{`rounded-[var(--radius-sm)] border px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${ !modeExistant ? "border-[var(--color-brand)] bg-[var(--color-brand)]/5 text-[var(--color-brand)]" : "border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-brand)]" }`}</code> |
| 107 / button | Porteur existant | — | <code>{`rounded-[var(--radius-sm)] border px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${ modeExistant ? "border-[var(--color-brand)] bg-[var(--color-brand)]/5 text-[var(--color-brand)]" : "border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-brand)]" }`}</code> |
| 130 / SelectTrigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 265 / SelectTrigger | Dynamique / transmis par props | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/projets/components/SelectionSites.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 89 / button | Créer « {terme} » | — | <code>"flex items-center gap-1.5 self-start rounded-md border border-dashed border-[var(--color-brand)] px-2.5 py-1.5 text-[12.5px] font-semibold text-[var(--color-brand)] transition-colors hover:bg-[var(--color-brand)]/5 disabled:opacity-60"</code> |

## frontend/src/features/projets/pages/ProjetDetailPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 121 / Link | Modifier | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 131 / button | Publier | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 149 / button | Renouveler | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 159 / button | Archiver | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--status-expire-fg)] hover:text-[var(--status-expire-fg)]"</code> |
| 199 / Link | Gérer la publication | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3.5 py-2 text-[13px] font-semibold hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/features/projets/pages/ProjetsListePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 101 / Link | Nouveau projet | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)]"</code> |
| 211 / Link | {projet.nom} | — | <code>"text-[13.5px] font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/features/publications/components/GaleriePhotosReordonnable.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 152 / button | {modification.isPending ? ( &lt;LoaderCircle size={16} className="animate-spin" /&gt; ) : ( &lt;Save size={16} /&gt; )} ; aria-label={`Enregistrer les informations de la photo ${photo.ordre + 1}`} ; title="Enregistrer la légende et l'ordre" | — | <code>"rounded p-2 text-[var(--color-brand)] hover:bg-accent disabled:opacity-50"</code> |
| 166 / button | aria-label={`Supprimer la photo ${photo.ordre + 1}`} ; title="Supprimer la photo" | — | <code>"rounded p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"</code> |
| 182 / button | {modification.isPending ? ( &lt;LoaderCircle className="h-4 w-4 animate-spin" /&gt; ) : ( &lt;Save className="h-4 w-4" /&gt; )} Enregistrer le nouvel ordre | — | <code>"inline-flex items-center gap-2 self-start rounded-md border border-[var(--color-brand)] px-3 py-2 text-xs font-semibold text-[var(--color-brand)] disabled:opacity-50"</code> |

## frontend/src/features/publications/components/ImageCouvertureEditeur.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 103 / Button | {televersement.isPending ? ( &lt;LoaderCircle className="animate-spin" aria-hidden="true" /&gt; ) : ( &lt;ImagePlus aria-hidden="true" /&gt; )} {publication.image_couverture_url ? "Remplacer" : "Ajouter une couverture"} | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 117 / Button | Supprimer | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/publications/components/ModaleStatutPublication.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 104 / button | Annuler | — | <code>"inline-flex h-10 items-center rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-black/5 disabled:opacity-60 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"</code> |
| 113 / button | {enCours ? &lt;Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /&gt; : null} {config.libelleBouton} | — | <code>{`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold disabled:opacity-60 ${config.classeBouton}`}</code> |

## frontend/src/features/publications/components/PhotosSelection.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 114 / Button | aria-label={`Retirer ${fichier.name}`} | variant="ghost" ; size="icon" | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/publications/components/PublicationEditeur.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 119 / Button | Publier ; title={ isDirty ? "Enregistrez les modifications avant de publier." : undefined } | variant="outline" | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 176 / Button | {enCours &amp;&amp; &lt;LoaderCircle className="animate-spin" /&gt;} {publication ? "Enregistrer" : "Créer la publication"} | default / default implicites | <code>"self-start"</code> |

## frontend/src/features/publications/pages/PublicationsListePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 178 / button | {segment.libelle} {segment.nombre} | — | <code>{`inline-flex h-7 items-center gap-1.5 rounded-[var(--radius-sm)] px-3 text-xs font-semibold ${ actif ? "bg-[var(--color-brand)] text-white" : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]" }`}</code> |
| 261 / Link | {urlVignette ? ( &lt;img src={urlVignette} alt="" loading="lazy" className="h-9 w-9 flex-shrink-0 rounded-lg border border-[var(--color-border)] object-cover" /&gt; ) : ( &lt;span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-page-bg)]"&gt; &lt;ImageIcon className="h-4 w-4 text-[var(--color-text-secondary)]" aria-hidden="true" /&gt; &lt;/span&gt; )} {publication.titre} {nbPhotos} {pluriel(nbPhotos, "photo", "photos")} ; aria-label={ estPubliee ? `Ouvrir le détail de la publication ${publication.titre}` : `Ouvrir l'éditeur de la publication ${publication.titre}` } | — | <code>"flex items-center gap-3 text-[var(--color-text-primary)] hover:text-[var(--color-brand)]"</code> |
| 311 / a | aria-label={`Voir « ${publication.titre} » sur l'espace public`} ; title="Voir sur l'espace public" | — | <code>{`${classeIconeAction} hover:text-[var(--color-brand)]`}</code> |
| 324 / Link | aria-label={`Modifier « ${publication.titre} »`} ; title="Modifier" | — | <code>{`${classeIconeAction} hover:text-[var(--color-brand)]`}</code> |
| 335 / button | Retirer ; aria-label={`Retirer « ${publication.titre} » de l'espace public`} ; title="Retirer de l'espace public" | — | <code>"inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-2.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-[var(--status-expire-fg)] hover:text-[var(--status-expire-fg)]"</code> |
| 348 / button | aria-label={`Publier « ${publication.titre} »`} ; title="Publier" | — | <code>{`${classeIconeAction} hover:text-[var(--status-actif-fg)]`}</code> |

## frontend/src/features/recherche/pages/RecherchePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 111 / button | {r.type} {r.titre} {r.description &amp;&amp; &lt;p className="mt-0.5 text-xs text-[var(--color-text-secondary)] line-clamp-1"&gt;{r.description}&lt;/p&gt;} | — | <code>"flex items-start gap-3 rounded-[var(--radius-sm)] border border-[var(--color-border)] p-3 text-left transition-colors hover:bg-[var(--color-page-bg)]"</code> |

## frontend/src/features/referentiels/pages/ReferentielsPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 108 / button | Ajouter | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)]"</code> |
| 151 / button | aria-label={`Modifier ${element.nom}`} | — | <code>"rounded p-1 text-[var(--color-text-secondary)] hover:bg-[var(--color-active-zone)] hover:text-[var(--color-brand-deep)]"</code> |
| 159 / button | aria-label={`Supprimer ${element.nom}`} | — | <code>"rounded p-1 text-[var(--color-text-secondary)] hover:bg-[var(--status-expire-bg)] hover:text-[var(--status-expire-fg)]"</code> |
| 194 / button | {elementSelectionne ? "Enregistrer" : "Créer"} | — | <code>"rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)] disabled:cursor-not-allowed disabled:opacity-50"</code> |
| 202 / button | Annuler | — | <code>"rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-chrome-hover)] disabled:cursor-not-allowed disabled:opacity-60"</code> |
| 330 / TabsTrigger | Porteurs | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 331 / TabsTrigger | Bailleurs | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 332 / TabsTrigger | Bénéficiaires | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |
| 333 / TabsTrigger | Sites | — | <code>Aucune classe locale ; héritage / composant / CSS</code> |

## frontend/src/features/synthese/components/SyntheseListePartenairesStrategiques.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 69 / Link | {etablissement.etablissement_nom} | — | <code>"flex items-center gap-1.5 text-[12px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/features/synthese/components/SyntheseNarratif.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 209 / button | {enregistrementEnCours ? ( &lt;Loader2 className="h-3.5 w-3.5 animate-spin" /&gt; ) : ( &lt;CheckCircle2 className="h-3.5 w-3.5" /&gt; )} Enregistrer | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[var(--color-brand-hover)] disabled:opacity-60"</code> |
| 223 / button | Annuler | — | <code>{CLASSE_BOUTON_SECONDAIRE}</code> |
| 249 / button | Modifier | — | <code>{CLASSE_BOUTON_SECONDAIRE}</code> |
| 257 / button | Supprimer | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3 py-1.5 text-[12.5px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--status-expire-fg)] hover:text-[var(--status-expire-fg)]"</code> |
| 267 / button | Renseigner | — | <code>{CLASSE_BOUTON_SECONDAIRE}</code> |

## frontend/src/features/synthese/components/SyntheseNarratifConsolide.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 69 / Link | {etablissement.etablissement_nom} | — | <code>"flex items-center gap-2 text-[13.5px] font-bold hover:text-[var(--color-brand)]"</code> |
| 86 / Link | Compléter | — | <code>"inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--color-brand)] hover:text-[var(--color-brand-deep)]"</code> |

## frontend/src/features/synthese/components/SynthesePartenairesStrategiques.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 138 / button | aria-label={`Retirer ${partenaire.partenaire_nom ?? 'ce partenaire'}`} | — | <code>"grid h-7 w-7 flex-shrink-0 place-items-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--status-expire-bg)] hover:text-[var(--status-expire-fg)]"</code> |
| 153 / button | Désigner un partenaire | — | <code>"inline-flex items-center gap-1.5 self-start rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[var(--color-brand-hover)]"</code> |
| 244 / button | Annuler | — | <code>{CLASSE_BOUTON_SECONDAIRE}</code> |
| 252 / button | {creation.isPending ? &lt;Loader2 className="h-3.5 w-3.5 animate-spin" /&gt; : null} Désigner | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[var(--color-brand-hover)] disabled:opacity-60"</code> |

## frontend/src/features/synthese/components/SyntheseTableauEtablissements.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 90 / Link | {ligne.etablissement_nom} | — | <code>"flex items-center gap-2.5 text-[13.5px] font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-brand)]"</code> |
| 133 / Link | Consulter ; aria-label={`Consulter la synthèse de ${ligne.etablissement_nom}`} | — | <code>"inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--color-brand)] hover:text-[var(--color-brand-deep)]"</code> |

## frontend/src/features/synthese/pages/SyntheseEtablissementPage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 64 / button | Réessayer | — | <code>"rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-hover)]"</code> |
| 71 / Link | Retour aux synthèses | — | <code>"rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3.5 py-2 text-[13px] font-semibold hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 96 / Link | Toutes les synthèses | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/features/synthese/pages/SynthesePage.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 125 / button | Réessayer | — | <code>"rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-hover)]"</code> |

## frontend/src/features/tableau-de-bord/components/CarteIndicateur.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 54 / Link | {lien.libelle} | — | <code>{cn('font-medium hover:underline', couleurLien)}</code> |

## frontend/src/features/tableau-de-bord/components/ConventionsPrioritaires.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 61 / button | aria-label="Voir les conventions précédentes" | — | <code>"rounded-md border border-[var(--color-border)] p-1.5 text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 69 / button | aria-label="Voir les conventions suivantes" | — | <code>"rounded-md border border-[var(--color-border)] p-1.5 text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 114 / Link | Ouvrir la convention | — | <code>"mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-[var(--color-brand)] hover:underline"</code> |

## frontend/src/features/tableau-de-bord/components/EcheancierListe.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 181 / Link | aria-label="Ouvrir la convention" | — | <code>"inline-flex rounded-md p-1 text-[var(--color-text-secondary)] hover:bg-[var(--color-active-zone)] hover:text-[var(--color-brand-deep)]"</code> |

## frontend/src/features/tableau-de-bord/pages/TableauDeBordEtablissement.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 80 / Link | Nouveau partenariat | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 138 / Link | Tout voir | — | <code>"rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3.5 py-2 text-[13px] font-semibold hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |
| 209 / Link | aria-label="Ouvrir le projet" | — | <code>"inline-flex rounded-md p-1 text-[var(--color-text-secondary)] hover:bg-[var(--color-active-zone)] hover:text-[var(--color-brand-deep)]"</code> |

## frontend/src/features/tableau-de-bord/pages/TableauDeBordPresidence.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 24 / Link | Exporter | — | <code>"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-brand)] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[var(--color-brand-deep)]"</code> |
| 60 / Link | Tout voir | — | <code>"rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3.5 py-2 text-[13px] font-semibold hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"</code> |

## frontend/src/router.tsx

| Ligne / élément | Libellé source / accessibilité | Variante / taille | Classes actuelles (expression source) |
|---|---|---|---|
| 169 / a | Aller au contenu | — | <code>"vt-skip"</code> |
| 241 / button | aria-label="Fermer la navigation" | — | <code>"absolute -right-10 top-4 z-10 grid h-8 w-8 place-items-center rounded-full bg-[var(--color-surface)] text-[var(--color-text-secondary)] shadow-[var(--shadow-md)]"</code> |

## Définitions des classes, variantes et configurations

Ces initialisations sont conservées sans évaluer le JavaScript. Elles complètent les références CLASSE_ACTION, CLASSES_BOUTON_*, buttonVariants, CONFIGURATION, etc.

### frontend/src/components/layout/SidebarInterne.tsx:133 — classeItem

```tsx
(actif: boolean) =>
    cn(
      'relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150',
      actif
        ? 'bg-[#282a36] text-[#00c853] ring-1 ring-inset ring-[#00c853]/30'
        : 'text-[#9ca3af] hover:bg-white/5 hover:text-white',
      reduit && 'justify-center px-0',
    )
```

### frontend/src/components/shared/ActionsLigneTableau.tsx:12 — CLASSE_ACTION

```tsx
'grid h-8 w-8 place-items-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)]'
```

### frontend/src/components/shared/FilterChips.tsx:21 — CLASSES_BOUTON_ACTIF

```tsx
'inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-brand)] bg-[var(--color-brand)] px-3 py-[5px] text-[12.5px] font-semibold text-white transition-colors'
```

### frontend/src/components/shared/FilterChips.tsx:23 — CLASSES_BOUTON_INACTIF

```tsx
'inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] bg-[var(--color-surface)] px-3 py-[5px] text-[12.5px] font-semibold text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-chrome-hover)] hover:text-[var(--color-brand)]'
```

### frontend/src/components/shared/KpiCard.tsx:27 — CLASSES_DELTA

```tsx
{
  neutre: 'text-[var(--color-text-secondary)]',
  up: 'text-[var(--color-brand)]',
  warn: 'text-[#8A5A00]',
}
```

### frontend/src/components/shared/RepartitionBars.tsx:14 — CLASSES_TON

```tsx
{
  brand: 'bg-[var(--chart-brand)]',
  warning: 'bg-[var(--chart-warning)]',
  circuit: 'bg-[var(--chart-circuit)]',
  error: 'bg-[var(--chart-error)]',
}
```

### frontend/src/components/shared/StatusBadge.tsx:13 — CLASSES_TONALITE

```tsx
{
  brouillon: 'bg-[var(--status-brouillon-bg)] text-[var(--status-brouillon-fg)]',
  attente: 'bg-[var(--status-attente-bg)] text-[var(--status-attente-fg)]',
  actif: 'bg-[var(--status-actif-bg)] text-[var(--status-actif-fg)]',
  expire: 'bg-[var(--status-expire-bg)] text-[var(--status-expire-fg)]',
  archive: 'bg-[var(--status-archive-bg)] text-[var(--status-archive-fg)]',
  circuit: 'bg-[var(--status-circuit-bg)] text-[var(--status-circuit-fg)]',
}
```

### frontend/src/components/shared/StatusStrip.tsx:19 — CLASSES_TONALITE

```tsx
{
  attention: 'bg-[var(--status-attente-bg)] text-[var(--status-attente-fg)]',
  info: 'bg-[var(--status-info-bg)] text-[var(--status-info-fg)]',
  ok: 'bg-[var(--status-actif-bg)] text-[var(--status-actif-fg)]',
}
```

### frontend/src/components/ui/badge.tsx:6 — badgeVariants

```tsx
cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-md border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-transparent bg-destructive/10 text-destructive",
        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)
```

### frontend/src/components/ui/button.tsx:6 — buttonVariants

```tsx
cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)
```

### frontend/src/features/auth/pages/MotDePasseOubliePage.tsx:22 — CLASSE_BOUTON_PRIMAIRE

```tsx
"flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-brand)] bg-[var(--color-brand)] px-3.5 py-[11px] text-[13.5px] font-semibold text-white transition-colors hover:border-[var(--color-brand-hover)] hover:bg-[var(--color-brand-hover)] disabled:cursor-not-allowed disabled:opacity-70"
```

### frontend/src/features/auth/pages/ResetPasswordPage.tsx:21 — CLASSE_BOUTON_PRIMAIRE

```tsx
"flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-brand)] bg-[var(--color-brand)] px-3.5 py-[11px] text-[13.5px] font-semibold text-white transition-colors hover:border-[var(--color-brand-hover)] hover:bg-[var(--color-brand-hover)] disabled:cursor-not-allowed disabled:opacity-70"
```

### frontend/src/features/auth/pages/ResetPasswordPage.tsx:24 — CLASSE_LIEN_RETOUR

```tsx
"flex items-center justify-center gap-2 text-[12.5px] font-semibold text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] hover:underline"
```

### frontend/src/features/comptes/components/FormulaireMotDePasse.tsx:49 — CLASSE_CHAMP

```tsx
"h-10 w-full rounded-xl border bg-white px-3.5 pr-11 text-sm text-slate-900 outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 disabled:opacity-60 dark:bg-white/5 dark:text-slate-100"
```

### frontend/src/features/comptes/pages/ParametresCompte.tsx:955 — CLASSE_CARTE

```tsx
"rounded-2xl border border-black/5 bg-white dark:border-white/10 dark:bg-white/[.04]"
```

### frontend/src/features/comptes/pages/ParametresCompte.tsx:958 — CLASSE_CHAMP

```tsx
"h-10 w-full rounded-xl border bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 dark:bg-white/5 dark:text-slate-100"
```

### frontend/src/features/comptes/pages/ParametresCompte.tsx:961 — CLASSE_CHAMP_TABLE

```tsx
"h-9 rounded-xl border bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 dark:bg-white/5 dark:text-slate-100"
```

### frontend/src/features/espace-public/components/CarteLaterale.tsx:20 — classeVariante

```tsx
variante === "information"
    ? "vt-carte-info"
    : variante === "fiche"
      ? "vt-carte-fiche"
      : ""
```

### frontend/src/features/export/components/ExportFilters.tsx:55 — CLASSE_SELECT

```tsx
"h-10 w-full appearance-none rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 pr-10 text-sm text-[var(--color-text-primary)] outline-none transition focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] disabled:cursor-not-allowed disabled:opacity-60"
```

### frontend/src/features/export/components/ExportFilters.tsx:57 — CLASSE_CHAMP

```tsx
"mb-2 block text-sm font-semibold text-[var(--color-text-primary)]"
```

### frontend/src/features/export/components/ExportFilters.tsx:59 — CLASSE_SECTION

```tsx
"rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5"
```

### frontend/src/features/partenaires/components/PartenaireCoordonnees.tsx:19 — CLASSE_LIEN

```tsx
'break-all text-[var(--color-brand)] hover:underline'
```

### frontend/src/features/partenariats/components/PartenariatChampsGeneraux.tsx:15 — CLASSE_LIBELLE

```tsx
'mb-1.5 block text-[12.5px] font-medium text-[var(--color-text-secondary)]'
```

### frontend/src/features/partenariats/components/PartenariatChampsGeneraux.tsx:16 — CLASSE_CHAMP

```tsx
'w-full rounded-[var(--radius-sm)] border bg-[var(--color-surface)] px-3 py-2.5 text-[13.5px] outline-none placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-brand)]'
```

### frontend/src/features/publications/components/ModaleStatutPublication.tsx:17 — CONFIGURATION

```tsx
{
  RETIRER: {
    icone: EyeOff,
    pastille: "bg-red-100 text-red-600 dark:bg-red-400/15 dark:text-red-400",
    titre: "Retirer de l'espace public ?",
    texte:
      "La publication ne sera plus visible par le public. Elle reste enregistrée en brouillon et pourra être republiée à tout moment.",
    libelleBouton: "Retirer",
    classeBouton:
      "bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-400",
  },
  PUBLIER: {
    icone: Globe,
    pastille:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300",
    titre: "Publier sur l'espace public ?",
    texte: "La publication deviendra visible par tous les visiteurs de l'espace public.",
    libelleBouton: "Publier",
    classeBouton:
      "bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400",
  },
} as const
```

### frontend/src/features/publications/pages/PublicationsListePage.tsx:147 — classeIconeAction

```tsx
"grid h-8 w-8 place-items-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)]"
```

### frontend/src/features/synthese/components/SyntheseNarratif.tsx:31 — CLASSE_BOUTON_SECONDAIRE

```tsx
"inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3 py-1.5 text-[12.5px] font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] disabled:opacity-60"
```

### frontend/src/features/synthese/components/SynthesePartenairesStrategiques.tsx:30 — CLASSE_BOUTON_SECONDAIRE

```tsx
'inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-chrome-border)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] disabled:opacity-60'
```

## CSS associé (vitrine et règles globales)

Règles sources dont le sélecteur correspond aux classes vt-* relevées ou à une famille de contrôles. Ce relevé ne résout ni cascade, ni héritage, ni media queries ; consulter le fichier source pour le contexte des règles imbriquées. Les tokens sont détaillés dans le rapport.

### frontend/src/styles/globals.css:109

```css
html[data-density="COMPACTE"] input,
html[data-density="COMPACTE"] select,
html[data-density="COMPACTE"] textarea,
html[data-density="COMPACTE"] button {
  line-height: 1.2;
}
```

### frontend/src/styles/vitrine.css:87

```css
.vt-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 20px;
  border-radius: var(--r-sm);
  font: 600 15px var(--font-body);
  text-decoration: none;
  border: 1px solid transparent;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}
```

### frontend/src/styles/vitrine.css:101

```css
.vt-btn-primary {
  background: var(--brand);
  color: #fff;
}
```

### frontend/src/styles/vitrine.css:105

```css
.vt-btn-primary:hover {
  background: var(--brand-hover);
}
```

### frontend/src/styles/vitrine.css:108

```css
.vt-btn-ghost {
  background: transparent;
  color: var(--brand-deep);
  border-color: var(--line);
}
```

### frontend/src/styles/vitrine.css:113

```css
.vt-btn-ghost:hover {
  background: var(--brand-tint);
  border-color: var(--brand);
}
```

### frontend/src/styles/vitrine.css:117

```css
.vt-btn-light {
  background: #fff;
  color: var(--brand-deep);
}
```

### frontend/src/styles/vitrine.css:121

```css
.vt-btn-light:hover {
  background: var(--brand-tint);
}
```

### frontend/src/styles/vitrine.css:124

```css
.vt-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
```

### frontend/src/styles/vitrine.css:171

```css
.vt-brandmark {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  min-width: 0;
}
```

### frontend/src/styles/vitrine.css:198

```css
.vt-menu-btn {
  display: none;
  margin-left: auto;
  width: 44px;
  height: 44px;
  border: 1px solid var(--line);
  background: #fff;
  border-radius: var(--r-sm);
  cursor: pointer;
  color: var(--text);
  place-items: center;
}
```

### frontend/src/styles/vitrine.css:210

```css
.vt-nav {
  flex: 1;
  margin-left: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}
```

### frontend/src/styles/vitrine.css:218

```css
.vt-nav a {
  padding: 10px 12px;
  border-radius: var(--r-sm);
  text-decoration: none;
  font-size: 14.5px;
  font-weight: 500;
  color: var(--muted);
}
```

### frontend/src/styles/vitrine.css:226

```css
.vt-nav a:hover {
  color: var(--text);
  background: var(--bg);
}
```

### frontend/src/styles/vitrine.css:230

```css
.vt-nav a[aria-current="page"] {
  color: var(--brand-deep);
  background: var(--brand-tint);
}
```

### frontend/src/styles/vitrine.css:318

```css
.vt-dots {
  display: flex;
  gap: 8px;
}
```

### frontend/src/styles/vitrine.css:322

```css
.vt-dot {
  width: 34px;
  height: 44px;
  border: 0;
  background: transparent;
  cursor: pointer;
  display: grid;
  place-items: center;
  padding: 0;
}
```

### frontend/src/styles/vitrine.css:332

```css
.vt-dot::after {
  content: "";
  width: 34px;
  height: 5px;
  border-radius: 3px;
  background: var(--line);
}
```

### frontend/src/styles/vitrine.css:339

```css
.vt-dot[aria-selected="true"]::after {
  background: var(--brand);
}
```

### frontend/src/styles/vitrine.css:342

```css
.vt-icon-btn {
  width: 44px;
  height: 44px;
  border-radius: var(--r-sm);
  border: 1px solid var(--line);
  background: #fff;
  cursor: pointer;
  display: grid;
  place-items: center;
  color: var(--text);
}
```

### frontend/src/styles/vitrine.css:353

```css
.vt-icon-btn:hover {
  background: var(--brand-tint);
}
```

### frontend/src/styles/vitrine.css:591

```css
.vt-card-link {
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 100%;
  padding: 22px;
  color: inherit;
  text-decoration: none;
}
```

### frontend/src/styles/vitrine.css:740

```css
.vt-pt-link {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--brand-deep);
}
```

### frontend/src/styles/vitrine.css:932

```css
.vitrine .vt-empty-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 28px;
  border-radius: 6px;
  background: #2F7D5D;
  color: #fff;
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
  transition: background .2s ease, transform .2s ease;
}
```

### frontend/src/styles/vitrine.css:945

```css
.vitrine .vt-empty-btn:hover {
  background: #245E46;
  transform: translateY(-2px);
}
```

### frontend/src/styles/vitrine.css:949

```css
.vitrine .vt-empty-btn:focus-visible {
  outline: 3px solid #F2B233;
  outline-offset: 3px;
}
```

### frontend/src/styles/vitrine.css:956

```css
.vitrine .vt-empty-btn { padding: 12px 22px; font-size: .95rem; }
```

### frontend/src/styles/vitrine.css:959

```css
.vitrine .vt-empty-icon,
  .vitrine .vt-empty-btn { transition: none; }
```

### frontend/src/styles/vitrine.css:961

```css
.vitrine .vt-empty-btn:hover { transform: none; }
```

### frontend/src/styles/vitrine.css:1247

```css
.vt-menu-btn {
    display: grid;
  }
```

### frontend/src/styles/vitrine.css:1253

```css
.vt-nav {
    flex: initial;
    width: auto;
    margin-left: 0;
    justify-content: initial;
    display: none;
    position: absolute;
    left: 0;
    right: 0;
    top: 68px;
    background: #fff;
    border-bottom: 1px solid var(--line);
    flex-direction: column;
    align-items: stretch;
    padding: 12px 16px 16px;
    gap: 4px;
  }
```

### frontend/src/styles/vitrine.css:1270

```css
.vt-nav[data-open="true"] {
    display: flex;
  }
```

### frontend/src/styles/vitrine.css:1273

```css
.vt-nav a {
    padding: 14px 12px;
  }
```

### frontend/src/styles/vitrine.css:1353

```css
.vitrine .vt-btn {
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
}
```

### frontend/src/styles/vitrine.css:1356

```css
.vitrine .vt-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 18px -10px rgba(27, 77, 52, 0.55);
}
```

### frontend/src/styles/vitrine.css:1360

```css
.vitrine .vt-btn:active {
  transform: translateY(0) scale(0.98);
}
```

### frontend/src/styles/vitrine.css:1363

```css
.vitrine .vt-btn:disabled:hover {
  transform: none;
  box-shadow: none;
}
```

### frontend/src/styles/vitrine.css:1367

```css
.vitrine .vt-btn svg {
  transition: transform 0.2s ease;
}
```

### frontend/src/styles/vitrine.css:1370

```css
.vitrine .vt-btn:hover svg {
  transform: translateX(3px);
}
```

### frontend/src/styles/vitrine.css:1380

```css
.vitrine .vt-art-img,
  .vitrine .vt-card,
  .vitrine .vt-pub,
  .vitrine .vt-pt,
  .vitrine .vt-btn,
  .vitrine .vt-btn svg {
    transition: none !important;
    transform: none !important;
  }
```

### frontend/src/styles/vitrine.css:1406

```css
.vitrine .vt-brandmark:hover .vt-fanion {
  transform: translateY(-2px);
}
```

### frontend/src/styles/vitrine.css:1427

```css
.vitrine .vt-contact-flottant {
  position: fixed;
  right: 20px;
  bottom: max(20px, env(safe-area-inset-bottom));
  z-index: 40;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 48px;
  padding: 0 20px;
  border: 1px solid var(--brand);
  border-radius: 999px;
  background: var(--brand);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 8px 22px rgba(27, 77, 52, 0.25);
  transition: background 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}
```

### frontend/src/styles/vitrine.css:1448

```css
.vitrine .vt-contact-flottant:hover {
  background: var(--brand-hover);
  box-shadow: 0 10px 26px rgba(27, 77, 52, 0.3);
  transform: translateY(-2px);
}
```

### frontend/src/styles/vitrine.css:1453

```css
.vitrine .vt-totop {
  position: fixed;
  right: 20px;
  bottom: 84px;
  z-index: 45;
  width: 44px;
  height: 44px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: #fff;
  color: var(--brand-deep);
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: var(--sh-md);
  opacity: 0;
  transform: translateY(12px);
  pointer-events: none;
  transition: opacity 0.25s ease, transform 0.25s ease, background 0.2s ease;
}
```

### frontend/src/styles/vitrine.css:1473

```css
.vitrine .vt-totop[data-visible="true"] {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}
```

### frontend/src/styles/vitrine.css:1478

```css
.vitrine .vt-totop:hover {
  background: var(--brand-tint);
}
```

### frontend/src/styles/vitrine.css:1500

```css
.vitrine .vt-contact-flottant {
    right: 16px;
    padding-inline: 16px;
  }
```

### frontend/src/styles/vitrine.css:1504

```css
.vitrine .vt-totop {
    right: 16px;
    bottom: 84px;
  }
```

### frontend/src/styles/vitrine.css:1511

```css
.vitrine .vt-fanion,
  .vitrine .vt-top,
  .vitrine .vt-top .vt-wrap,
  .vitrine .vt-totop,
  .vitrine .vt-contact-flottant {
    transition: none !important;
  }
```

### frontend/src/styles/vitrine.css:1521

```css
.vitrine .vt-skip {
  position: absolute;
  left: 16px;
  top: -60px;
  z-index: 60;
  background: var(--brand);
  color: #fff;
  padding: 10px 16px;
  border-radius: var(--r-sm);
  font-weight: 600;
  transition: top 0.2s ease;
}
```

### frontend/src/styles/vitrine.css:1533

```css
.vitrine .vt-skip:focus {
  top: 12px;
}
```

### frontend/src/styles/vitrine.css:1558

```css
.vitrine .vt-stretch::after {
  content: "";
  position: absolute;
  inset: 0;
}
```

### frontend/src/styles/vitrine.css:1590

```css
.vitrine .vt-crumb .vt-crumb-accueil {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
}
```

### frontend/src/styles/vitrine.css:1597

```css
.vitrine .vt-crumb .vt-crumb-accueil:hover {
  background: var(--brand-tint);
}
```

### frontend/src/styles/vitrine.css:1740

```css
.vitrine .vt-pager-num {
  min-width: 40px;
  min-height: 40px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: #fff;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}
```

### frontend/src/styles/vitrine.css:1750

```css
.vitrine .vt-pager-num:hover {
  background: var(--brand-tint);
}
```

### frontend/src/styles/vitrine.css:1753

```css
.vitrine .vt-pager-num[aria-current="page"] {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
}
```

### frontend/src/styles/vitrine.css:2022

```css
.vitrine .vt-nav[data-open="true"] {
    position: fixed;
    inset: 0;
    top: 0;
    z-index: 50;
    padding: 96px 24px 32px;
    background: #fff;
    font-size: 18px;
  }
```

### frontend/src/styles/vitrine.css:2031

```css
.vitrine .vt-nav[data-open="true"] a {
    padding: 14px 0;
    border-bottom: 1px solid var(--line);
  }
```

### frontend/src/styles/vitrine.css:2044

```css
.vitrine .vt-nav a[aria-current="page"] {
  position: relative;
  color: var(--brand-deep);
  background: transparent;
}
```

### frontend/src/styles/vitrine.css:2049

```css
.vitrine .vt-nav a[aria-current="page"]::after {
  position: absolute;
  right: 12px;
  bottom: 4px;
  left: 12px;
  height: 2px;
  border-radius: 2px;
  background: #d88a16;
  content: "";
}
```

### frontend/src/styles/vitrine.css:2100

```css
.vitrine .vt-btn-outline {
  border-color: #fff;
  background: #fff;
  color: var(--brand-deep);
}
```

### frontend/src/styles/vitrine.css:2105

```css
.vitrine .vt-btn-outline:hover {
  background: var(--brand-tint);
}
```

### frontend/src/styles/vitrine.css:2151

```css
.vitrine .vt-art,
.vitrine .vt-card,
.vitrine .vt-pub,
.vitrine .vt-pt,
.vitrine .vt-panel,
.vitrine .vt-detail-cover,
.vitrine .vt-detail-logo,
.vitrine .vt-icon-btn,
.vitrine .vt-menu-btn,
.vitrine .vt-totop {
  border-radius: 6px;
}
```

### frontend/src/styles/vitrine.css:2178

```css
.vitrine .vt-nav a {
  position: relative;
  border-radius: 4px;
  transition: color 0.2s ease, background 0.2s ease;
}
```

### frontend/src/styles/vitrine.css:2183

```css
.vitrine .vt-nav a::after {
  position: absolute;
  right: 12px;
  bottom: 4px;
  left: 12px;
  height: 2px;
  border-radius: 2px;
  background: #d88a16;
  content: "";
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.2s ease;
}
```

### frontend/src/styles/vitrine.css:2196

```css
.vitrine .vt-nav a:hover::after,
.vitrine .vt-nav a[aria-current="page"]::after {
  transform: scaleX(1);
}
```

### frontend/src/styles/vitrine.css:2200

```css
.vitrine .vt-nav[data-open="true"] a[aria-current="page"] {
  border-bottom-color: transparent;
}
```

### frontend/src/styles/vitrine.css:2203

```css
.vitrine .vt-btn {
  border-radius: 6px;
}
```

### frontend/src/styles/vitrine.css:2211

```css
.vitrine .vt-btn,
.vitrine .vt-btn svg {
  transition-duration: 0.2s;
}
```

### frontend/src/styles/vitrine.css:2239

```css
.vitrine .vt-nav a::after {
    transition: none;
  }
```

### frontend/src/styles/vitrine.css:2285

```css
.vitrine .vt-home-hero .vt-btn {
  min-height: 48px;
  padding-inline: 20px;
  border-radius: 6px;
}
```

### frontend/src/styles/vitrine.css:2290

```css
.vitrine .vt-home-hero .vt-btn-outline {
  border-color: rgb(255 255 255 / 78%);
  background: transparent;
  color: #fff;
}
```

### frontend/src/styles/vitrine.css:2295

```css
.vitrine .vt-home-hero .vt-btn-outline:hover {
  background: rgb(255 255 255 / 12%);
}
```

### frontend/src/styles/vitrine.css:2429

```css
.vitrine .vt-logo-tile {
  display: grid;
  width: 100%;
  aspect-ratio: 1;
  place-items: center;
  overflow: hidden;
  border: 1px solid #e5e9e5;
  border-radius: 6px;
  background: #fff;
  color: #8c9b8f;
  box-shadow: 0 2px 8px rgb(24 42 30 / 4%);
  transition: border-color .2s ease, box-shadow .2s ease, transform .2s ease, color .2s ease;
}
```

### frontend/src/styles/vitrine.css:2442

```css
.vitrine .vt-logo-tile img {
  display: block;
  width: 76%;
  height: 76%;
  object-fit: contain;
  filter: grayscale(1);
  opacity: .74;
  transition: filter .2s ease, opacity .2s ease;
}
```

### frontend/src/styles/vitrine.css:2451

```css
.vitrine .vt-logo-tile:hover,
.vitrine .vt-logo-tile:focus-visible {
  border-color: #abc5af;
  color: var(--brand);
  box-shadow: 0 8px 20px rgb(24 42 30 / 9%);
  transform: translateY(-2px);
}
```

### frontend/src/styles/vitrine.css:2458

```css
.vitrine .vt-logo-tile:hover img,
.vitrine .vt-logo-tile:focus-visible img {
  filter: grayscale(0);
  opacity: 1;
}
```

### frontend/src/styles/vitrine.css:2527

```css
.vitrine .vt-nav a {
  display: inline-flex;
  align-items: center;
}
```

### frontend/src/styles/vitrine.css:2542

```css
.vitrine .vt-contact-flottant {
  border-radius: 6px;
  box-shadow: 0 8px 22px rgb(27 77 52 / 24%);
}
```

### frontend/src/styles/vitrine.css:2546

```css
.vitrine .vt-totop {
  border-radius: 6px;
}
```

### frontend/src/styles/vitrine.css:2602

```css
.vitrine .vt-home-hero .vt-btn {
    min-width: 188px;
  }
```

### frontend/src/styles/vitrine.css:2610

```css
.vitrine .vt-pub,
  .vitrine .vt-logo-tile,
  .vitrine .vt-logo-tile img,
  .vitrine .vt-contact-flottant,
  .vitrine .vt-nav a,
  .vitrine .vt-nav a::after {
    transition: none !important;
  }
```

### frontend/src/styles/vitrine.css:2618

```css
.vitrine .vt-pub:hover,
  .vitrine .vt-logo-tile:hover {
    transform: none;
  }
```

### frontend/src/styles/vitrine.css:2631

```css
.vitrine .vt-chip,
.vitrine .vt-select,
.vitrine .vt-search input,
.vitrine .vt-menu-btn,
.vitrine .vt-pt,
.vitrine .vt-card,
.vitrine .vt-pub,
.vitrine .vt-detail-head-carte,
.vitrine .vt-detail-cover,
.vitrine .vt-logo {
  border-radius: 6px;
}
```

### frontend/src/styles/vitrine.css:2726

```css
.vitrine .vt-nav {
  margin-left: auto;
  gap: 12px;
}
```

### frontend/src/styles/vitrine.css:2730

```css
.vitrine .vt-nav a {
  align-self: stretch;
  justify-content: center;
  padding: 10px 8px 7px;
  border: 0;
  border-bottom: 3px solid transparent;
  border-radius: 0;
  background: transparent;
  color: var(--text-main);
  font-size: .95rem;
  font-weight: 500;
  transition: color .2s ease, border-color .2s ease;
}
```

### frontend/src/styles/vitrine.css:2743

```css
.vitrine .vt-nav a:hover,
.vitrine .vt-nav a[aria-current="page"] {
  border-bottom-color: var(--accent-yellow);
  background: transparent;
  color: var(--primary-green);
}
```

### frontend/src/styles/vitrine.css:2749

```css
.vitrine .vt-nav a::after {
  display: none;
}
```

### frontend/src/styles/vitrine.css:2752

```css
.vitrine .vt-menu-btn {
  display: none;
  width: 44px;
  height: 44px;
  margin-left: auto;
  border-radius: 6px;
}
```

### frontend/src/styles/vitrine.css:2807

```css
.vitrine .vt-home-hero .vt-btn {
  min-height: 48px;
  padding: 12px 25px;
  border: 2px solid transparent;
  border-radius: 6px;
  transition: background-color .2s ease, border-color .2s ease, color .2s ease, transform .2s ease;
}
```

### frontend/src/styles/vitrine.css:2814

```css
.vitrine .vt-home-hero .vt-btn-primary {
  border-color: var(--primary-green);
  background: var(--primary-green);
  color: var(--white);
}
```

### frontend/src/styles/vitrine.css:2819

```css
.vitrine .vt-home-hero .vt-btn-primary:hover {
  border-color: var(--primary-green-hover);
  background: var(--primary-green-hover);
  transform: translateY(-2px);
}
```

### frontend/src/styles/vitrine.css:2824

```css
.vitrine .vt-home-hero .vt-btn-outline {
  border-color: var(--white);
  background: transparent;
  color: var(--white);
}
```

### frontend/src/styles/vitrine.css:2829

```css
.vitrine .vt-home-hero .vt-btn-outline:hover {
  background: var(--white);
  color: var(--text-main);
  transform: translateY(-2px);
}
```

### frontend/src/styles/vitrine.css:3076

```css
.vitrine .vt-partner-logo-box {
  display: flex;
  height: 100px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-light);
  box-shadow: none;
  transition: filter .2s ease, opacity .2s ease, border-color .2s ease, background .2s ease, box-shadow .2s ease;
}
```

### frontend/src/styles/vitrine.css:3088

```css
.vitrine .vt-partner-logo-box img {
  max-width: 80%;
  max-height: 72px;
  object-fit: contain;
  filter: grayscale(100%);
  opacity: .7;
  transition: filter .2s ease, opacity .2s ease;
}
```

### frontend/src/styles/vitrine.css:3096

```css
.vitrine .vt-partner-logo-box:hover {
  border-color: var(--primary-green);
  background: var(--white);
  box-shadow: var(--shadow-sm);
}
```

### frontend/src/styles/vitrine.css:3101

```css
.vitrine .vt-partner-logo-box:hover img,
.vitrine .vt-partner-logo-box:focus-visible img {
  filter: grayscale(0%);
  opacity: 1;
}
```

### frontend/src/styles/vitrine.css:3110

```css
.vitrine .vt-logo-tile {
  display: flex;
  height: 100px;
  aspect-ratio: auto;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: var(--bg-light);
  filter: grayscale(100%);
  opacity: .7;
  transition: filter .2s ease, opacity .2s ease, border-color .2s ease, background .2s ease, box-shadow .2s ease;
}
```

### frontend/src/styles/vitrine.css:3122

```css
.vitrine .vt-logo-tile:hover,
.vitrine .vt-logo-tile:focus-visible {
  border-color: var(--primary-green);
  background: var(--white);
  box-shadow: var(--shadow-sm);
  filter: grayscale(0%);
  opacity: 1;
  transform: none;
}
```

### frontend/src/styles/vitrine.css:3131

```css
.vitrine .vt-logo-tile img {
  width: 80%;
  height: 72px;
  filter: none;
  opacity: 1;
}
```

### frontend/src/styles/vitrine.css:3203

```css
.vitrine .vt-contact-flottant {
  right: 30px;
  bottom: max(30px, env(safe-area-inset-bottom));
  z-index: 999;
  gap: 10px;
  min-height: 0;
  padding: 15px 25px;
  border: 0;
  border-radius: 50px;
  background: var(--primary-green);
  color: var(--white);
  box-shadow: 0 10px 25px rgba(47, 125, 93, .4);
  font-weight: 700;
  transition: background .2s ease, transform .2s ease, box-shadow .2s ease;
}
```

### frontend/src/styles/vitrine.css:3218

```css
.vitrine .vt-contact-flottant:hover {
  background: var(--primary-green-hover);
  box-shadow: 0 14px 30px rgba(47, 125, 93, .5);
  transform: translateY(-5px) scale(1.02);
}
```

### frontend/src/styles/vitrine.css:3245

```css
.vitrine .vt-menu-btn {
    display: grid;
  }
```

### frontend/src/styles/vitrine.css:3248

```css
.vitrine .vt-nav {
    display: none;
    position: absolute;
    top: 100%;
    right: 5%;
    left: 5%;
    z-index: 50;
    width: auto;
    margin: 0;
    padding: 12px 20px;
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    background: var(--white);
    box-shadow: var(--shadow-md);
  }
```

### frontend/src/styles/vitrine.css:3266

```css
.vitrine .vt-nav[data-open="true"] {
    display: flex;
    position: absolute;
    inset: auto 5% auto;
    top: 100%;
    padding: 12px 20px;
    background: var(--white);
  }
```

### frontend/src/styles/vitrine.css:3274

```css
.vitrine .vt-nav a {
    min-height: 46px;
    justify-content: flex-start;
    border-bottom: 1px solid var(--border-color);
    padding: 10px 4px;
  }
```

### frontend/src/styles/vitrine.css:3324

```css
.vitrine .vt-home-hero .vt-btn {
    width: 100%;
  }
```

### frontend/src/styles/vitrine.css:3346

```css
.vitrine .vt-contact-flottant {
    right: 20px;
    bottom: max(20px, env(safe-area-inset-bottom));
    padding: 14px 22px;
    font-size: .9rem;
  }
```

### frontend/src/styles/vitrine.css:3357

```css
.vitrine .vt-pub,
  .vitrine .vt-pub .card-img-wrapper > img,
  .vitrine .vt-pub .card-img-wrapper > svg,
  .vitrine .vt-partner-logo-box,
  .vitrine .vt-partner-logo-box img,
  .vitrine .vt-logo-tile,
  .vitrine .vt-logo-tile img,
  .vitrine .vt-contact-flottant {
    transition: none !important;
  }
```

### frontend/src/styles/vitrine.css:3367

```css
.vitrine .vt-pub:hover,
  .vitrine .vt-contact-flottant:hover {
    transform: none;
  }
```

### frontend/src/styles/vitrine.css:3616

```css
.vitrine .vt-card-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--brand-deep);
  font-weight: 700;
  text-decoration: none;
}
```

### frontend/src/styles/vitrine.css:3625

```css
.vitrine .vt-card-link:hover,
.vitrine .vt-detail-link-list a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
```

### frontend/src/styles/vitrine.css:3655

```css
.vitrine .vt-detail-facts a,
.vitrine .vt-external-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--brand-deep);
  text-decoration: none;
}
```

### frontend/src/styles/vitrine.css:3751

```css
.vitrine .vt-partage-social-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
```

### frontend/src/styles/vitrine.css:3756

```css
.vitrine .vt-partage-social-actions > a,
.vitrine .vt-partage-social-actions > button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 38px;
  padding: 7px 10px;
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  background: var(--surface);
  color: var(--text);
  font: 600 12px var(--font-body);
  text-decoration: none;
  cursor: pointer;
}
```

### frontend/src/styles/vitrine.css:3772

```css
.vitrine .vt-partage-social-actions > a:hover,
.vitrine .vt-partage-social-actions > button:hover {
  border-color: var(--brand);
  color: var(--brand-deep);
}
```

### frontend/src/styles/vitrine.css:3777

```css
.vitrine .vt-partage-social-actions svg {
  flex: 0 0 auto;
  color: var(--brand);
}
```

### frontend/src/styles/vitrine.css:3831

```css
.vitrine .vt-detail-section,
  .vitrine .vt-carte-laterale,
  .vitrine .vt-partage-social,
  .vitrine .vt-detail-hero-image,
  .vitrine .vt-partage-social-actions > a,
  .vitrine .vt-partage-social-actions > button {
    scroll-behavior: auto !important;
    animation: none !important;
    transition: none !important;
  }
```

### frontend/src/styles/vitrine.css:4062

```css
.vitrine .vt-filter-pill {
  min-height: 38px;
  padding: 7px 15px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--text);
  font: 600 13px/1.3 var(--font-body);
  white-space: nowrap;
  cursor: pointer;
  transition: background .18s ease, border-color .18s ease, color .18s ease;
}
```

### frontend/src/styles/vitrine.css:4074

```css
.vitrine .vt-filter-pill:hover {
  border-color: var(--brand);
  color: var(--brand-deep);
}
```

### frontend/src/styles/vitrine.css:4078

```css
.vitrine .vt-filter-pill[aria-pressed="true"] {
  border-color: var(--brand);
  background: var(--brand);
  color: #fff;
}
```

### frontend/src/styles/vitrine.css:4174

```css
.vitrine .vt-time-card {
  display: flex;
  width: 100%;
  max-width: 1100px;
  min-width: 0;
  overflow: hidden;
  margin-inline: auto;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  box-shadow: var(--shadow-sm);
  color: var(--text);
  text-decoration: none;
  transition: box-shadow .22s ease, transform .22s ease, border-color .22s ease;
}
```

### frontend/src/styles/vitrine.css:4191

```css
.vitrine .vt-time-card:hover,
.vitrine .vt-time-card:focus-visible {
  transform: translateX(8px);
  border-color: transparent;
  box-shadow: var(--shadow-lg);
}
```

### frontend/src/styles/vitrine.css:4197

```css
.vitrine .vt-time-card:focus-visible { outline: 3px solid var(--brand); outline-offset: 3px; }
```

### frontend/src/styles/vitrine.css:4331

```css
.vitrine .vt-time-card:hover .vt-card-action,
.vitrine .vt-time-card:focus-visible .vt-card-action {
  transform: translateX(5px);
  color: var(--primary-green);
}
```

### frontend/src/styles/vitrine.css:4486

```css
.vitrine .vt-news-archive-list button {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 7px 0;
  border: 0;
  background: transparent;
  color: var(--text);
  font: 500 13px var(--font-body);
  text-align: left;
  cursor: pointer;
}
```

### frontend/src/styles/vitrine.css:4500

```css
.vitrine .vt-news-archive-list button > span:first-child { display: inline-flex; align-items: center; gap: 7px; }
```

### frontend/src/styles/vitrine.css:4501

```css
.vitrine .vt-news-archive-list button[aria-pressed="true"],
.vitrine .vt-news-archive-list button:hover { color: var(--brand); }
```

### frontend/src/styles/vitrine.css:4541

```css
.vitrine .vt-card-partenariat,
  .vitrine .vt-time-card,
  .vitrine .vt-news-list-item,
  .vitrine .vt-filter-pill {
    transition: none !important;
    animation: none !important;
  }
```

### frontend/src/styles/vitrine.css:4548

```css
.vitrine .vt-card-partenariat:hover,
  .vitrine .vt-time-card:hover,
  .vitrine .vt-news-list-item:hover { transform: none !important; }
```

### frontend/src/styles/vitrine.css:4684

```css
.vitrine .vt-time-card,
  .vitrine .vt-time-card-list {
    flex-direction: column;
  }
```

### frontend/src/styles/vitrine.css:4713

```css
.vitrine .vt-time-card:hover,
  .vitrine .vt-time-card:focus-visible { transform: translateY(-5px); }
```

### frontend/src/styles/vitrine.css:4717

```css
.vitrine .vt-time-card,
  .vitrine .vt-card-action { transition: none !important; }
```

### frontend/src/styles/vitrine.css:4719

```css
.vitrine .vt-time-card:hover,
  .vitrine .vt-time-card:focus-visible,
  .vitrine .vt-time-card:hover .vt-card-action,
  .vitrine .vt-time-card:focus-visible .vt-card-action { transform: none !important; }
```

### frontend/src/styles/vitrine.css:4769

```css
.vitrine .vt-404-btn {
  display: inline-flex;
  min-height: 52px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px 32px;
  border-radius: 8px;
  background: var(--primary-green);
  color: #fff;
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
  box-shadow: 0 4px 10px rgb(47 125 93 / 20%);
  transition: background .2s ease, transform .2s ease, box-shadow .2s ease;
}
```

### frontend/src/styles/vitrine.css:4786

```css
.vitrine .vt-404-btn:hover {
  transform: translateY(-2px);
  background: var(--primary-green-hover);
  box-shadow: 0 6px 15px rgb(47 125 93 / 30%);
}
```

### frontend/src/styles/vitrine.css:4818

```css
.vitrine .vt-404-btn:focus-visible,
.vitrine .vt-404-liens a:focus-visible {
  outline: 3px solid var(--accent-yellow);
  outline-offset: 4px;
}
```

### frontend/src/styles/vitrine.css:4848

```css
.vitrine .vt-404-btn {
    width: 100%;
  }
```

### frontend/src/styles/vitrine.css:4858

```css
.vitrine .vt-404-btn,
  .vitrine .vt-404-liens a {
    transition: none;
  }
```

### frontend/src/styles/vitrine.css:4863

```css
.vitrine .vt-404-btn:hover,
  .vitrine .vt-404-liens a:hover {
    transform: none;
  }
```

### frontend/src/styles/vitrine.css:4969

```css
.vitrine .vt-filter-btn {
  min-height: 40px;
  padding: 8px 16px;
  border: 1px solid #E5E7EB;
  border-radius: 10px;
  background: transparent;
  color: #6B7280;
  font-family: var(--font-body);
  font-size: .9rem;
  font-weight: 600;
  line-height: 1.3;
  cursor: pointer;
  transition: background-color .2s ease, border-color .2s ease, color .2s ease;
}
```

### frontend/src/styles/vitrine.css:4984

```css
.vitrine .vt-filter-btn:hover,
.vitrine .vt-filter-btn:focus-visible {
  border-color: #2F7D5D;
  color: #2F7D5D;
}
```

### frontend/src/styles/vitrine.css:4990

```css
.vitrine .vt-filter-btn[aria-pressed="true"],
.vitrine .vt-filter-btn.active {
  border-color: #2F7D5D;
  background: #2F7D5D;
  color: #fff;
}
```

### frontend/src/styles/vitrine.css:5166

```css
.vitrine .vt-partenaire-logo {
  display: flex;
  min-width: 0;
  aspect-ratio: auto;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  padding: 20px 16px;
  color: #1F2937;
  text-align: center;
}
```

### frontend/src/styles/vitrine.css:5194

```css
.vitrine .vt-partenaire-logo strong {
  color: #1F2937;
  font-size: .95rem;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
```

### frontend/src/styles/vitrine.css:5201

```css
.vitrine .vt-partenaire-logo .vt-partenaire-pays {
  color: #6B7280;
  font-size: .85rem;
}
```

### frontend/src/styles/vitrine.css:5287

```css
.vitrine .vt-filter-btn,
  .vitrine .vt-partenaire-logo,
  .vitrine .vt-news-list-item,
  .vitrine .vt-time-card,
  .vitrine .vt-card-partenariat {
    transition: none !important;
    animation: none !important;
  }
```

### frontend/src/styles/vitrine.css:5296

```css
.vitrine .vt-partenaire-logo:hover,
  .vitrine .vt-news-list-item:hover,
  .vitrine .vt-time-card:hover,
  .vitrine .vt-card-partenariat:hover {
    transform: none !important;
  }
```

### frontend/src/styles/vitrine.css:5339

```css
.vitrine .vt-timeline-dot {
  width: 30px;
  height: 30px;
  flex: 0 0 30px;
  margin-bottom: 25px;
  border: 4px solid #2F7D5D;
  border-radius: 50%;
  background: #fff;
  transition: transform .3s ease, box-shadow .3s ease;
}
```

### frontend/src/styles/vitrine.css:5350

```css
.vitrine .vt-timeline-stat:nth-child(2) .vt-timeline-dot {
  border-color: #F2B233;
}
```

### frontend/src/styles/vitrine.css:5354

```css
.vitrine .vt-timeline-stat:nth-child(3) .vt-timeline-dot {
  border-color: #3B82F6;
}
```

### frontend/src/styles/vitrine.css:5358

```css
.vitrine .vt-timeline-stat:nth-child(4) .vt-timeline-dot {
  border-color: #8B5CF6;
}
```

### frontend/src/styles/vitrine.css:5385

```css
.vitrine .vt-timeline-stat:hover .vt-timeline-dot {
  transform: scale(1.3);
  box-shadow: 0 0 0 8px rgba(47, 125, 93, 0.1);
}
```

### frontend/src/styles/vitrine.css:5413

```css
.vitrine .vt-timeline-dot {
    flex-shrink: 0;
    margin-bottom: 0;
  }
```

### frontend/src/styles/vitrine.css:5435

```css
.vitrine .vt-timeline-dot,
  .vitrine .vt-timeline-number {
    transition: none;
  }
```

### frontend/src/styles/vitrine.css:5440

```css
.vitrine .vt-timeline-stat:hover .vt-timeline-dot,
  .vitrine .vt-timeline-stat:hover .vt-timeline-number {
    transform: none;
    box-shadow: none;
  }
```

### frontend/src/styles/vitrine.css:5453

```css
.vitrine .vt-btn-circle-arrow {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 5px;
  padding: 0 0 5px;
  border: none;
  background: transparent;
  color: #1F2937;
  cursor: pointer;
  font-size: .95rem;
  font-weight: 700;
  text-decoration: none;
  transition: color .3s ease, gap .3s ease;
}
```

### frontend/src/styles/vitrine.css:5469

```css
.vitrine .vt-accueil-header-with-cta > .vt-btn-circle-arrow {
  position: absolute;
  top: 30px;
  right: 0;
}
```

### frontend/src/styles/vitrine.css:5490

```css
.vitrine .vt-btn-circle-arrow:hover {
  color: #2F7D5D;
  text-decoration: none;
}
```

### frontend/src/styles/vitrine.css:5495

```css
.vitrine .vt-btn-circle-arrow:hover .vt-arrow-circle {
  transform: translateX(5px);
  border-color: #2F7D5D;
  background: #2F7D5D;
  color: #fff;
  box-shadow: 0 4px 10px rgba(47, 125, 93, .3);
}
```

### frontend/src/styles/vitrine.css:5503

```css
.vitrine .vt-btn-circle-arrow:focus-visible {
  border-radius: 8px;
  outline: 3px solid rgb(47 125 93 / 35%);
  outline-offset: 4px;
}
```

### frontend/src/styles/vitrine.css:5510

```css
.vitrine .vt-accueil-header-with-cta > .vt-btn-circle-arrow {
    position: static;
    align-self: flex-end;
  }
```

### frontend/src/styles/vitrine.css:5517

```css
.vitrine .vt-accueil-header-with-cta > .vt-btn-circle-arrow {
    width: 100%;
    align-self: stretch;
    justify-content: space-between;
    margin-bottom: 0;
    padding: 15px;
    border: 1px solid #E5E7EB;
    border-radius: 8px;
    background: #fff;
  }
```

### frontend/src/styles/vitrine.css:5530

```css
.vitrine .vt-btn-circle-arrow,
  .vitrine .vt-arrow-circle {
    transition: none;
  }
```

### frontend/src/styles/vitrine.css:5535

```css
.vitrine .vt-btn-circle-arrow:hover .vt-arrow-circle {
    transform: none;
    box-shadow: 0 1px 3px rgba(0, 0, 0, .1);
  }
```
