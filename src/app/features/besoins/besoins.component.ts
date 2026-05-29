import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Needs } from '../../core/models/profile.model';
import { ProfileService } from '../../core/services/profile.service';

interface LevelOption<T> {
  value: T;
  label: string;
  description: string;
  hint: string;
}

@Component({
  selector: 'app-besoins',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fade-in">
      <h2 class="text-2xl font-bold text-slate-900 mb-2">Vos besoins</h2>
      <p class="text-slate-500 mb-8">
        Affinez les garanties qui comptent vraiment pour vous.
      </p>

      <!-- Hospitalisation -->
      <section class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <h3 class="text-lg font-semibold text-slate-800 mb-1">Hospitalisation</h3>
        <p class="text-sm text-slate-500 mb-4">
          Le niveau de prise en charge de vos frais d'hospitalisation.
        </p>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button
            *ngFor="let opt of hospiOptions"
            type="button"
            (click)="updateNeeds({ hospiLevel: opt.value })"
            class="border-2 rounded-lg p-4 text-left transition-all hover:shadow-sm"
            [ngClass]="needs().hospiLevel === opt.value ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white hover:border-blue-300'"
          >
            <div class="text-lg font-bold text-slate-800">{{ opt.label }}</div>
            <div class="text-xs text-slate-500 mt-1">{{ opt.description }}</div>
            <div class="text-xs text-blue-600 mt-2 font-medium">{{ opt.hint }}</div>
          </button>
        </div>
      </section>

      <!-- Dentaire -->
      <section class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <h3 class="text-lg font-semibold text-slate-800 mb-1">Dentaire</h3>
        <p class="text-sm text-slate-500 mb-4">
          Le niveau de remboursement pour les soins, prothèses et orthodontie.
        </p>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button
            *ngFor="let opt of dentalOptions"
            type="button"
            (click)="updateNeeds({ dentalLevel: opt.value })"
            class="border-2 rounded-lg p-4 text-left transition-all hover:shadow-sm"
            [ngClass]="needs().dentalLevel === opt.value ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white hover:border-blue-300'"
          >
            <div class="text-lg font-bold text-slate-800">{{ opt.label }}</div>
            <div class="text-xs text-slate-500 mt-1">{{ opt.description }}</div>
            <div class="text-xs text-blue-600 mt-2 font-medium">{{ opt.hint }}</div>
          </button>
        </div>
      </section>

      <!-- Options supplémentaires -->
      <section class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <h3 class="text-lg font-semibold text-slate-800 mb-4">Options complémentaires</h3>
        <div class="space-y-4">
          <div class="flex items-center justify-between gap-4 py-2">
            <div>
              <div class="text-sm font-medium text-slate-800">Chambre particulière</div>
              <div class="text-xs text-slate-500">Confort lors d'une hospitalisation.</div>
            </div>
            <button
              type="button"
              (click)="updateNeeds({ hasPrivateRoom: !needs().hasPrivateRoom })"
              class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
              [ngClass]="needs().hasPrivateRoom ? 'bg-blue-600' : 'bg-slate-300'"
              [attr.aria-pressed]="needs().hasPrivateRoom"
            >
              <span
                class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                [ngClass]="needs().hasPrivateRoom ? 'translate-x-6' : 'translate-x-1'"
              ></span>
            </button>
          </div>

          <div class="flex items-center justify-between gap-4 py-2 border-t border-slate-100 pt-4">
            <div>
              <div class="text-sm font-medium text-slate-800">Optique</div>
              <div class="text-xs text-slate-500">Lunettes, lentilles et chirurgie réfractive.</div>
            </div>
            <button
              type="button"
              (click)="updateNeeds({ hasOptical: !needs().hasOptical })"
              class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
              [ngClass]="needs().hasOptical ? 'bg-blue-600' : 'bg-slate-300'"
              [attr.aria-pressed]="needs().hasOptical"
            >
              <span
                class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                [ngClass]="needs().hasOptical ? 'translate-x-6' : 'translate-x-1'"
              ></span>
            </button>
          </div>

          <div class="flex items-center justify-between gap-4 py-2 border-t border-slate-100 pt-4">
            <div>
              <div class="text-sm font-medium text-slate-800">Médecine douce</div>
              <div class="text-xs text-slate-500">Ostéopathie, acupuncture, naturopathie...</div>
            </div>
            <button
              type="button"
              (click)="updateNeeds({ hasAlternativeMedicine: !needs().hasAlternativeMedicine })"
              class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
              [ngClass]="needs().hasAlternativeMedicine ? 'bg-blue-600' : 'bg-slate-300'"
              [attr.aria-pressed]="needs().hasAlternativeMedicine"
            >
              <span
                class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                [ngClass]="needs().hasAlternativeMedicine ? 'translate-x-6' : 'translate-x-1'"
              ></span>
            </button>
          </div>
        </div>
      </section>

      <div class="flex justify-between mt-8">
        <button
          type="button"
          (click)="back()"
          class="bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-lg font-medium transition-colors"
        >
          Retour
        </button>
        <button
          type="button"
          (click)="continue()"
          class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
        >
          Voir les offres
        </button>
      </div>
    </div>
  `,
})
export class BesoinsComponent {
  private readonly profileService = inject(ProfileService);
  private readonly router = inject(Router);

  readonly needs = computed(() => this.profileService.profile().needs);

  readonly hospiOptions: LevelOption<100 | 150 | 200 | 300>[] = [
    {
      value: 100,
      label: '100%',
      description: 'Base Sécurité Sociale',
      hint: 'Économique',
    },
    {
      value: 150,
      label: '150%',
      description: 'Confort standard',
      hint: 'Équilibré',
    },
    {
      value: 200,
      label: '200%',
      description: 'Confort renforcé',
      hint: 'Recommandé',
    },
    {
      value: 300,
      label: '300%',
      description: 'Couverture maximale',
      hint: 'Premium',
    },
  ];

  readonly dentalOptions: LevelOption<100 | 150 | 200 | 250>[] = [
    {
      value: 100,
      label: '100%',
      description: 'Soins de base',
      hint: 'Économique',
    },
    {
      value: 150,
      label: '150%',
      description: 'Soins + prothèses',
      hint: 'Équilibré',
    },
    {
      value: 200,
      label: '200%',
      description: 'Soins + prothèses + ortho',
      hint: 'Recommandé',
    },
    {
      value: 250,
      label: '250%',
      description: 'Couverture maximale',
      hint: 'Premium',
    },
  ];

  updateNeeds(partial: Partial<Needs>): void {
    const current = this.profileService.profile().needs;
    this.profileService.update({ needs: { ...current, ...partial } });
  }

  back(): void {
    this.router.navigate(['/profil']);
  }

  continue(): void {
    this.profileService.save();
    this.router.navigate(['/offres']);
  }
}
