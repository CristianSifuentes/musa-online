import { ChangeDetectionStrategy, Component } from '@angular/core';

interface ServiceLink {
  readonly title: string;
  readonly text: string;
  readonly icon: 'bag' | 'question' | 'chat';
}

// The three things a buyer needs to know here, above the footer.
@Component({
  selector: 'app-service-links',
  templateUrl: './service-links.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ServiceLinksComponent {
  protected readonly links: ReadonlyArray<ServiceLink> = [
    { title: $localize`:@@service.guest:Buy as a guest`, text: $localize`:@@service.guestText:No account and no password`, icon: 'bag' },
    { title: $localize`:@@service.demo:This is a demonstration`, text: $localize`:@@service.demoText:Pieces, artists and photos are invented. Nothing is charged or shipped`, icon: 'question' },
    { title: $localize`:@@service.track:Follow your order`, text: $localize`:@@service.trackText:You get a private link when you buy`, icon: 'chat' }
  ];
}
