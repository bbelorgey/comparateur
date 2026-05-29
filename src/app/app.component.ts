import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AppHeaderComponent } from './shared/app-header/app-header.component';
import { StepperComponent } from './shared/stepper/stepper.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, StepperComponent, AppHeaderComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private readonly router = inject(Router);
  private readonly currentUrl = signal<string>(this.router.url || '/composition');

  readonly currentStep = computed(() => this.mapUrlToStep(this.currentUrl()));

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.currentUrl.set(event.urlAfterRedirects || event.url));
  }

  private mapUrlToStep(url: string): number {
    if (url.startsWith('/profil')) return 2;
    if (url.startsWith('/besoins')) return 3;
    if (url.startsWith('/offres')) return 4;
    return 1;
  }
}
