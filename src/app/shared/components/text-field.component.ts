import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

let nextId = 0;

// A labelled text input in the house style: one bottom border, and a label
// that rests inside the field and floats up into label caps once you type.
// Errors appear underneath in red.
@Component({
  selector: 'app-text-field',
  templateUrl: './text-field.component.html',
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
