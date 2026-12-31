import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

let nextId = 0;

// A labelled text input in the house style: one bottom border, and a label
// that rests inside the field and floats up into label caps once you type.
// Errors appear underneath in red.
@Component({
  selector: 'app-text-field',
  template: `
    <div class="relative">
      <input
        [id]="id"
        class="input-line peer pb-2.5 pt-6"
        [class.border-error]="error()"
        [type]="type()"
        [attr.autocomplete]="autocomplete()"
        [attr.aria-invalid]="error() ? true : null"
        [attr.aria-describedby]="error() ? id + '-error' : null"
        placeholder=" "
        [value]="value()"
        (input)="value.set($any($event.target).value)"
      />
      <label
        [for]="id"
        class="label-caps pointer-events-none absolute left-0 top-1 text-muted transition-all duration-200 peer-[:placeholder-shown:not(:focus)]:top-[1.4rem] peer-[:placeholder-shown:not(:focus)]:text-sm peer-[:placeholder-shown:not(:focus)]:font-normal peer-[:placeholder-shown:not(:focus)]:normal-case peer-[:placeholder-shown:not(:focus)]:tracking-normal"
      >{{ label() }}</label>
    </div>
    @if (error()) {
      <p [id]="id + '-error'" class="mt-2 text-xs text-error">{{ error() }}</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TextFieldComponent {
  readonly label = input.required<string>();
  readonly value = model('');
  readonly type = input<'text' | 'email'>('text');
  readonly autocomplete = input<string | null>(null);
  // Shown under the field; empty when the value is fine.
  readonly error = input('');

  protected readonly id = `field-${nextId++}`;
}
