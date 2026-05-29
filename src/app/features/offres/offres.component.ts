import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Offer, OfferSortBy } from '../../core/models/offer.model';
import { OffersService } from '../../core/services/offers.service';
import { ProfileService } from '../../core/services/profile.service';
import { OfferCardComponent } from './offer-card/offer-card.component';

@Component({
  selector: 'app-offres',
  standalone: true,
  imports: [CommonModule, OfferCardComponent],
  template: `
    <div class="fade-in">
      <h2 class="text-2xl font-bold text-slate-900 mb-2">Vos offres personnalisées</h2>
      <p class="text-slate-500 mb-6">
        Voici les mutuelles correspondant à votre profil et à vos besoins.
      </p>

      <!-- Profile summary -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-4 mb-6">
        <div class="flex flex-wrap gap-4 text-sm">
          <div class="flex items-center gap-2">
            <span class="text-slate-500">Composition&nbsp;:</span>
            <span class="font-medium text-slate-800 capitalize">{{ profile().composition }}</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-slate-500">Code postal&nbsp;:</span>
            <span class="font-medium text-slate-800">
              {{ profile().location.postalCode }} {{ profile().location.city }}
            </span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-slate-500">Date d'effet&nbsp;:</span>
            <span class="font-medium text-slate-800">
              {{ formatEffectiveDate() }}
            </span>
          </div>
          <button
            type="button"
            (click)="editNeeds()"
            class="ml-auto text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Modifier mes besoins
          </button>
        </div>
      </div>

      <!-- Sort bar -->
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div class="text-sm text-slate-600">
          <span class="font-semibold text-slate-800">{{ displayedOffers().length }}</span>
          offre(s) correspondant à votre recherche
        </div>
        <div class="inline-flex rounded-lg border border-slate-300 overflow-hidden bg-white">
          <button
            type="button"
            (click)="setSort('price')"
            class="px-4 py-2 text-sm font-medium transition-colors"
            [ngClass]="sortBy() === 'price' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-50'"
          >
            Prix croissant
          </button>
          <button
            type="button"
            (click)="setSort('stars')"
            class="px-4 py-2 text-sm font-medium transition-colors border-l border-slate-300"
            [ngClass]="sortBy() === 'stars' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-50'"
          >
            Étoiles
          </button>
        </div>
      </div>

      <!-- Loading -->
      <div *ngIf="loading()" class="flex justify-center py-12">
        <svg
          class="animate-spin h-8 w-8 text-blue-600"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      </div>

      <!-- Empty state -->
      <div
        *ngIf="!loading() && displayedOffers().length === 0"
        class="bg-white rounded-xl shadow-sm border border-slate-100 p-10 text-center"
      >
        <div class="text-4xl mb-3">🔍</div>
        <h3 class="text-lg font-semibold text-slate-800 mb-2">Aucune offre ne correspond</h3>
        <p class="text-sm text-slate-500 mb-4">
          Essayez d'ajuster vos besoins pour découvrir plus de propositions.
        </p>
        <button
          type="button"
          (click)="editNeeds()"
          class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium"
        >
          Modifier mes besoins
        </button>
      </div>

      <!-- Offers list -->
      <div *ngIf="!loading() && displayedOffers().length > 0" class="space-y-4">
        <app-offer-card
          *ngFor="let offer of displayedOffers(); trackBy: trackById"
          [offer]="offer"
          [profile]="profile()"
        ></app-offer-card>
      </div>

      <div class="flex justify-start mt-8">
        <button
          type="button"
          (click)="back()"
          class="bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-lg font-medium transition-colors"
        >
          Retour
        </button>
      </div>
    </div>
  `,
})
export class OffresComponent implements OnInit {
  private readonly profileService = inject(ProfileService);
  private readonly offersService = inject(OffersService);
  private readonly router = inject(Router);

  readonly profile = this.profileService.profile;
  readonly loading = signal(true);
  readonly offers = signal<Offer[]>([]);
  readonly sortBy = signal<OfferSortBy>('price');

  readonly displayedOffers = computed(() =>
    this.offersService.sortOffers(this.offers(), this.sortBy())
  );

  ngOnInit(): void {
    this.loading.set(true);
    this.offersService.getOffers(this.profile()).subscribe({
      next: (offers) => {
        this.offers.set(offers);
        this.loading.set(false);
      },
      error: () => {
        this.offers.set([]);
        this.loading.set(false);
      },
    });
  }

  setSort(by: OfferSortBy): void {
    this.sortBy.set(by);
  }

  editNeeds(): void {
    this.router.navigate(['/besoins']);
  }

  back(): void {
    this.router.navigate(['/besoins']);
  }

  trackById(_: number, offer: Offer): string {
    return offer.id;
  }

  formatEffectiveDate(): string {
    const ed = this.profile().effectiveDate;
    if (!ed?.year) return '—';
    const day = String(ed.day).padStart(2, '0');
    const month = String(ed.month).padStart(2, '0');
    return `${day}/${month}/${ed.year}`;
  }
}
