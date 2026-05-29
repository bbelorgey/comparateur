import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Composition } from '../../core/models/profile.model';
import { ProfileService } from '../../core/services/profile.service';

interface CompositionOption {
  value: Composition;
  emoji: string;
  title: string;
  subtitle: string;
}

@Component({
  selector: 'app-composition',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fade-in">
      <h2 class="text-2xl font-bold text-slate-900 mb-2">Qui souhaitez-vous assurer&nbsp;?</h2>
      <p class="text-slate-500 mb-8">
        Sélectionnez la composition de votre foyer pour démarrer la comparaison.
      </p>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          *ngFor="let option of options"
          type="button"
          (click)="select(option.value)"
          class="bg-white rounded-xl shadow-sm border-2 p-6 text-left transition-all hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          [ngClass]="{
            'border-blue-600 ring-2 ring-blue-100': selected() === option.value,
            'border-slate-100 hover:border-blue-300': selected() !== option.value
          }"
        >
          <div class="text-4xl mb-3">{{ option.emoji }}</div>
          <div class="text-lg font-semibold text-slate-800">{{ option.title }}</div>
          <div class="text-sm text-slate-500 mt-1">{{ option.subtitle }}</div>
        </button>
      </div>

      <div class="mt-8 flex justify-end">
        <button
          type="button"
          (click)="continue()"
          [disabled]="!selected()"
          class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
        >
          Continuer
        </button>
      </div>
    </div>
  `,
})
export class CompositionComponent {
  private readonly profileService = inject(ProfileService);
  private readonly router = inject(Router);

  readonly selected = signal<Composition | null>(
    this.profileService.profile().composition ?? null
  );

  readonly options: CompositionOption[] = [
    { value: 'seul', emoji: '👤', title: 'Seul', subtitle: 'Une personne à assurer' },
    { value: 'couple', emoji: '👥', title: 'Couple', subtitle: 'Vous et votre conjoint(e)' },
    {
      value: 'famille',
      emoji: '👨‍👩‍👧',
      title: 'Famille',
      subtitle: 'Vous, votre conjoint(e) et vos enfants',
    },
  ];

  select(value: Composition): void {
    this.selected.set(value);
    this.profileService.update({ composition: value });
  }

  continue(): void {
    const value = this.selected();
    if (!value) return;
    this.profileService.update({ composition: value });
    this.router.navigate(['/profil']);
  }
}
