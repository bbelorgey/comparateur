import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  template: `
    <!-- ═══════════════════════ BRAND HEADER ═══════════════════════ -->
    <header class="w-full shadow-lg"
            style="background: linear-gradient(135deg, #0c4a6e 0%, #0369a1 40%, #0ea5e9 100%)">
      <div class="max-w-4xl mx-auto px-5 py-3 flex items-center justify-between">

        <!-- Logo + Titre -->
        <div class="flex items-center gap-3">
          <!-- Heart + pulse icon -->
          <div class="w-10 h-10 rounded-xl flex items-center justify-center drop-shadow-md"
               style="background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.25)">
            <svg class="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </div>
          <div>
            <div class="text-white font-bold text-xl leading-tight tracking-tight">Santé+</div>
            <div class="text-sky-200 text-xs tracking-wide font-medium">Comparateur mutuelles · Angular 17</div>
          </div>
        </div>

        <!-- Badges + bouton architecture -->
        <div class="flex items-center gap-2.5">
          <span class="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-white/85 text-xs font-mono"
                style="background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18)">
            <span class="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse"></span>
            Angular v17
          </span>
          <span class="hidden sm:inline-flex px-2.5 py-1 rounded-full text-white/80 text-xs font-medium"
                style="background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.15)">
            Tailwind CSS
          </span>
          <span class="hidden md:inline-flex px-2.5 py-1 rounded-full text-white/80 text-xs font-medium"
                style="background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.15)">
            TypeScript Strict
          </span>
          <button (click)="toggleSchema()"
                  class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-white text-sm font-semibold transition-all duration-200 hover:scale-[1.02] active:scale-[.98]"
                  style="background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.22)">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="3" y="3" width="7" height="7" rx="1.5"/>
              <rect x="14" y="3" width="7" height="7" rx="1.5"/>
              <rect x="3" y="14" width="7" height="7" rx="1.5"/>
              <rect x="14" y="14" width="7" height="7" rx="1.5"/>
            </svg>
            Architecture
            <svg class="w-3.5 h-3.5 transition-transform duration-300"
                 [style.transform]="schemaOpen() ? 'rotate(180deg)' : 'rotate(0deg)'"
                 viewBox="0 0 24 24" fill="currentColor">
              <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- ═══════════════════════ SCHEMA PANEL ═══════════════════════ -->
    @if (schemaOpen()) {
      <div class="w-full border-b border-slate-700/60" style="background:#0f172a">
        <div class="max-w-4xl mx-auto px-5 py-8">

          <!-- Titre section -->
          <div class="text-center mb-8">
            <p class="text-slate-500 text-[10px] font-bold tracking-widest uppercase mb-2">Stack technique</p>
            <h2 class="text-white text-base font-bold">Flux de données · Du profil aux offres</h2>
          </div>

          <!-- ─── Flow diagram ─── -->
          <div class="flex items-stretch justify-center gap-0 overflow-x-auto pb-2">

            <!-- Node 1 : Formulaire Angular -->
            <div class="flex flex-col items-center min-w-[140px] px-2">
              <div class="text-[9px] font-bold tracking-widest text-slate-500 uppercase mb-2.5">SAISIE</div>
              <div class="flex-1 w-full rounded-xl p-4 flex flex-col items-center gap-3"
                   style="background:rgba(14,165,233,.07);border:1px solid rgba(14,165,233,.32)">
                <div class="w-9 h-9 rounded-full flex items-center justify-center"
                     style="background:rgba(14,165,233,.15)">
                  <svg class="w-5 h-5 text-sky-400" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
                  </svg>
                </div>
                <span class="text-white text-sm font-bold">Angular 17</span>
                <div class="flex flex-col gap-1 w-full">
                  <span class="text-[10px] text-sky-300 rounded-md px-1.5 py-0.5 text-center font-mono"
                        style="background:rgba(14,165,233,.14)">Standalone</span>
                  <span class="text-[10px] text-sky-300 rounded-md px-1.5 py-0.5 text-center font-mono"
                        style="background:rgba(14,165,233,.14)">Signals</span>
                  <span class="text-[10px] text-sky-300 rounded-md px-1.5 py-0.5 text-center font-mono"
                        style="background:rgba(14,165,233,.14)">Tailwind CSS</span>
                </div>
              </div>
            </div>

            <!-- Arrow 1 -->
            <div class="flex flex-col items-center justify-center gap-1.5 self-center pt-5 px-1">
              <span class="text-[9px] text-violet-400 font-semibold whitespace-nowrap">update()</span>
              <div class="flex items-center">
                <div class="w-7 h-px" style="background:rgba(139,92,246,.5)"></div>
                <svg class="w-3 h-3 text-slate-500" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </div>
            </div>

            <!-- Node 2 : State / Signals -->
            <div class="flex flex-col items-center min-w-[140px] px-2">
              <div class="text-[9px] font-bold tracking-widest text-slate-500 uppercase mb-2.5">STATE</div>
              <div class="flex-1 w-full rounded-xl p-4 flex flex-col items-center gap-3"
                   style="background:rgba(139,92,246,.07);border:1px solid rgba(139,92,246,.32)">
                <div class="w-9 h-9 rounded-full flex items-center justify-center text-xl"
                     style="background:rgba(139,92,246,.15)">⚡</div>
                <span class="text-white text-sm font-bold">ProfileService</span>
                <div class="flex flex-col gap-1 w-full">
                  <span class="text-[10px] text-violet-300 rounded-md px-1.5 py-0.5 text-center font-mono"
                        style="background:rgba(139,92,246,.14)">signal()</span>
                  <span class="text-[10px] text-violet-300 rounded-md px-1.5 py-0.5 text-center font-mono"
                        style="background:rgba(139,92,246,.14)">computed()</span>
                  <span class="text-[10px] text-violet-300 rounded-md px-1.5 py-0.5 text-center font-mono"
                        style="background:rgba(139,92,246,.14)">localStorage</span>
                </div>
              </div>
            </div>

            <!-- Arrow 2 -->
            <div class="flex flex-col items-center justify-center gap-1.5 self-center pt-5 px-1">
              <span class="text-[9px] text-emerald-400 font-semibold whitespace-nowrap">GET /communes</span>
              <div class="flex items-center">
                <div class="w-7 h-px" style="background:rgba(16,185,129,.5)"></div>
                <svg class="w-3 h-3 text-slate-500" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </div>
            </div>

            <!-- Node 3 : API publique -->
            <div class="flex flex-col items-center min-w-[140px] px-2">
              <div class="text-[9px] font-bold tracking-widest text-slate-500 uppercase mb-2.5">API PUBLIQUE</div>
              <div class="flex-1 w-full rounded-xl p-4 flex flex-col items-center gap-3"
                   style="background:rgba(16,185,129,.07);border:1px solid rgba(16,185,129,.32)">
                <div class="w-9 h-9 rounded-full flex items-center justify-center text-xl"
                     style="background:rgba(16,185,129,.15)">🗺️</div>
                <span class="text-white text-sm font-bold">geo.api.gouv.fr</span>
                <div class="flex flex-col gap-1 w-full">
                  <span class="text-[10px] text-emerald-300 rounded-md px-1.5 py-0.5 text-center font-mono"
                        style="background:rgba(16,185,129,.12)">HttpClient</span>
                  <span class="text-[10px] text-emerald-300 rounded-md px-1.5 py-0.5 text-center font-mono"
                        style="background:rgba(16,185,129,.12)">debounce 300ms</span>
                  <span class="text-[10px] text-emerald-300 rounded-md px-1.5 py-0.5 text-center font-mono"
                        style="background:rgba(16,185,129,.12)">No API key</span>
                </div>
              </div>
            </div>

            <!-- Arrow 3 -->
            <div class="flex flex-col items-center justify-center gap-1.5 self-center pt-5 px-1">
              <span class="text-[9px] text-amber-400 font-semibold whitespace-nowrap">filter/sort</span>
              <div class="flex items-center">
                <div class="w-7 h-px" style="background:rgba(245,158,11,.5)"></div>
                <svg class="w-3 h-3 text-slate-500" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </div>
            </div>

            <!-- Node 4 : Offres -->
            <div class="flex flex-col items-center min-w-[140px] px-2">
              <div class="text-[9px] font-bold tracking-widest text-slate-500 uppercase mb-2.5">OFFRES</div>
              <div class="flex-1 w-full rounded-xl p-4 flex flex-col items-center gap-3"
                   style="background:rgba(245,158,11,.07);border:1px solid rgba(245,158,11,.32)">
                <div class="w-9 h-9 rounded-full flex items-center justify-center text-xl"
                     style="background:rgba(245,158,11,.15)">📋</div>
                <span class="text-white text-sm font-bold">OffersService</span>
                <div class="flex flex-col gap-1 w-full">
                  <span class="text-[10px] text-amber-300 rounded-md px-1.5 py-0.5 text-center font-mono"
                        style="background:rgba(245,158,11,.12)">Mock JSON</span>
                  <span class="text-[10px] text-amber-300 rounded-md px-1.5 py-0.5 text-center font-mono"
                        style="background:rgba(245,158,11,.12)">12 assureurs</span>
                  <span class="text-[10px] text-amber-300 rounded-md px-1.5 py-0.5 text-center font-mono"
                        style="background:rgba(245,158,11,.12)">shareReplay</span>
                </div>
              </div>
            </div>

          </div>

          <!-- Légende -->
          <div class="mt-7 flex flex-wrap justify-center gap-6 text-[10px]">
            <span class="flex items-center gap-1.5 text-slate-500">
              <span class="w-5 h-px bg-slate-600 inline-block"></span>Flux de données
            </span>
            <span class="flex items-center gap-1.5 text-slate-500">
              <span class="w-2 h-2 rounded-full bg-sky-500 inline-block"></span>Frontend · localhost:4200
            </span>
            <span class="flex items-center gap-1.5 text-slate-500">
              <span class="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>API gouvernementale · gratuite
            </span>
            <span class="flex items-center gap-1.5 text-slate-500">
              <span class="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>Données mockées · 12 offres
            </span>
          </div>

        </div>
      </div>
    }
  `,
})
export class AppHeaderComponent {
  readonly schemaOpen = signal(false);

  toggleSchema(): void {
    this.schemaOpen.update(v => !v);
  }
}
