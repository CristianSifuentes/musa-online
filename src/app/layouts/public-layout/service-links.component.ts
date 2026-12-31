import { ChangeDetectionStrategy, Component } from '@angular/core';

interface ServiceLink {
  readonly title: string;
  readonly text: string;
  readonly icon: 'bag' | 'question' | 'chat';
}

// The three things a buyer needs to know here, above the footer.
@Component({
  selector: 'app-service-links',
  template: `
    <section class="border-t border-line" aria-label="About this store" i18n-aria-label="@@service.label">
      <ul class="page-container grid gap-px py-10 sm:grid-cols-3">
        @for (link of links; track link.title) {
          <li>
            <div class="flex items-start gap-4 p-4">
              <svg class="mt-0.5 h-6 w-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                @switch (link.icon) {
                  @case ('bag') { <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18M16 10a4 4 0 0 1-8 0" /> }
                  @case ('question') { <circle cx="12" cy="12" r="10" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" /> }
                  @case ('chat') { <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /> }
                }
              </svg>
              <span>
                <span class="label-caps block">{{ link.title }}</span>
                <span class="mt-1 block text-sm text-muted">{{ link.text }}</span>
              </span>
            </div>
          </li>
        }
      </ul>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ServiceLinksComponent {
  protected readonly links: ReadonlyArray<ServiceLink> = [
    { title: $localize`:@@service.guest:Buy as a guest`, text: $localize`:@@service.guestText:No account and no password`, icon: 'bag' },
    { title: $localize`:@@service.demo:This is a demonstration`, text: $localize`:@@service.demoText:Pieces, artists and photos are invented. Nothing is charged or shipped`, icon: 'question' },
    { title: $localize`:@@service.track:Follow your order`, text: $localize`:@@service.trackText:You get a private link when you buy`, icon: 'chat' }
  ];
}
