import { CommonModule } from '@angular/common';
import { Component, Input, signal } from '@angular/core';
import { Offer } from '../../../core/models/offer.model';
import { Profile } from '../../../core/models/profile.model';

const COMPANY_COLORS: Record<string, string> = {
  alptis: 'bg-purple-100 text-purple-700',
  april: 'bg-emerald-100 text-emerald-700',
  neoliane: 'bg-sky-100 text-sky-700',
  henner: 'bg-amber-100 text-amber-700',
  generali: 'bg-red-100 text-red-700',
  malakoff: 'bg-blue-100 text-blue-700',
  apicil: 'bg-orange-100 text-orange-700',
  spvie: 'bg-pink-100 text-pink-700',
  sollyazar: 'bg-teal-100 text-teal-700',
  zenioo: 'bg-indigo-100 text-indigo-700',
  modulassur: 'bg-cyan-100 text-cyan-700',
  cegema: 'bg-fuchsia-100 text-fuchsia-700',
};

@Component({
  selector: 'app-offer-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <article
      class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 transition-all hover:shadow-md relative"
    >
      <div
        *ngIf="offer.isRecommended"
        class="absolute -top-3 left-6 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide"
      >
        Recommandé
      </div>

      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div class="flex items-start gap-4">
          <div
            class="px-3 py-2 rounded-lg font-bold text-sm flex-shrink-0"
            [ngClass]="companyBadgeClass()"
          >
            {{ offer.companyName }}
          </div>
          <div>
            <div class="text-lg font-semibold text-slate-800">{{ offer.formulaName }}</div>
            <div class="flex items-center gap-1 mt-1">
              <svg
                *ngFor="let s of stars; let i = index"
                class="w-4 h-4"
                [ngClass]="i < offer.stars ? 'text-amber-400' : 'text-slate-200'"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.446a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.446a1 1 0 00-1.175 0l-3.368 2.446c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.05 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div class="text-right">
          <div class="text-3xl font-bold text-slate-900">
            {{ offer.rate | number: '1.2-2' : 'fr-FR' }}€
          </div>
          <div class="text-xs text-slate-500">par mois</div>
        </div>
      </div>

      <div class="mt-6 grid grid-cols-2 md:grid-cols-5 gap-3">
        <div class="bg-slate-50 rounded-lg p-3">
          <div class="text-xs text-slate-500">Hospi</div>
          <div class="text-sm font-bold text-slate-800">{{ offer.coverages.hospi }}%</div>
        </div>
        <div class="bg-slate-50 rounded-lg p-3">
          <div class="text-xs text-slate-500">Dentaire</div>
          <div class="text-sm font-bold text-slate-800">{{ offer.coverages.dental }}%</div>
        </div>
        <div class="bg-slate-50 rounded-lg p-3">
          <div class="text-xs text-slate-500">Chambre</div>
          <div class="text-sm font-bold text-slate-800">
            {{ offer.coverages.privateRoom }}€/j
          </div>
        </div>
        <div class="bg-slate-50 rounded-lg p-3">
          <div class="text-xs text-slate-500">Optique</div>
          <div class="text-sm font-bold text-slate-800">
            {{ offer.coverages.optical }}€/an
          </div>
        </div>
        <div class="bg-slate-50 rounded-lg p-3">
          <div class="text-xs text-slate-500">Méd. douce</div>
          <div class="text-sm font-bold text-slate-800">
            {{ offer.coverages.alternativeMedicine > 0 ? offer.coverages.alternativeMedicine + '€' : '—' }}
          </div>
        </div>
      </div>

      <div class="mt-6 flex justify-end">
        <button
          type="button"
          (click)="requestQuote()"
          class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
        >
          Obtenir un devis
        </button>
      </div>

      <!-- Modal -->
      <div
        *ngIf="showModal()"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        (click)="showModal.set(false)"
      >
        <div
          class="bg-white rounded-xl shadow-xl max-w-md w-full p-6"
          (click)="$event.stopPropagation()"
        >
          <h4 class="text-lg font-semibold text-slate-800 mb-2">Demande envoyée</h4>
          <p class="text-sm text-slate-600 mb-4">
            Votre demande de devis pour <strong>{{ offer.companyName }} — {{ offer.formulaName }}</strong> a bien été enregistrée.
            Un conseiller vous contactera prochainement.
          </p>
          <p class="text-xs text-slate-400 mb-6">(Fonctionnalité à venir — démonstration)</p>
          <div class="flex justify-end">
            <button
              type="button"
              (click)="showModal.set(false)"
              class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </article>
  `,
})
export class OfferCardComponent {
  @Input({ required: true }) offer!: Offer;
  @Input() profile?: Profile;

  readonly stars = [0, 1, 2];
  readonly showModal = signal(false);

  companyBadgeClass(): string {
    return COMPANY_COLORS[this.offer.companyCode] ?? 'bg-slate-100 text-slate-700';
  }

  requestQuote(): void {
    this.showModal.set(true);
  }
}
