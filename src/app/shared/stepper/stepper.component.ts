import { CommonModule } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { Router } from '@angular/router';

interface Step {
  index: number;
  label: string;
  route: string;
}

@Component({
  selector: 'app-stepper',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white border-b border-slate-200">
      <div class="max-w-4xl mx-auto px-4 py-6">
        <div class="flex items-center justify-between">
          <ng-container *ngFor="let step of steps; let last = last">
            <div
              class="flex flex-col items-center flex-shrink-0 group"
              [class.cursor-pointer]="step.index <= currentStep"
              [class.cursor-default]="step.index > currentStep"
              (click)="navigateTo(step)"
            >
              <div
                class="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all"
                [ngClass]="{
                  'bg-blue-600 text-white ring-4 ring-blue-100': step.index === currentStep,
                  'bg-green-500 text-white group-hover:bg-green-600 ring-2 ring-green-100': step.index < currentStep,
                  'bg-slate-200 text-slate-500': step.index > currentStep
                }"
              >
                <svg
                  *ngIf="step.index < currentStep"
                  class="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="3"
                    d="M5 13l4 4L19 7"
                  ></path>
                </svg>
                <span *ngIf="step.index >= currentStep">{{ step.index }}</span>
              </div>
              <span
                class="mt-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors"
                [ngClass]="{
                  'text-blue-600': step.index === currentStep,
                  'text-green-600 group-hover:text-green-700 underline-offset-2 group-hover:underline': step.index < currentStep,
                  'text-slate-400': step.index > currentStep
                }"
              >
                {{ step.label }}
              </span>
            </div>
            <div
              *ngIf="!last"
              class="flex-1 h-0.5 mx-2 sm:mx-4 mb-6 transition-colors"
              [ngClass]="{
                'bg-green-500': step.index < currentStep,
                'bg-slate-200': step.index >= currentStep
              }"
            ></div>
          </ng-container>
        </div>
      </div>
    </div>
  `,
})
export class StepperComponent {
  @Input() currentStep: number = 1;

  private readonly router = inject(Router);

  readonly steps: Step[] = [
    { index: 1, label: 'Composition', route: '/composition' },
    { index: 2, label: 'Profil', route: '/profil' },
    { index: 3, label: 'Besoins', route: '/besoins' },
    { index: 4, label: 'Offres', route: '/offres' },
  ];

  navigateTo(step: Step): void {
    if (step.index <= this.currentStep) {
      this.router.navigate([step.route]);
    }
  }
}
