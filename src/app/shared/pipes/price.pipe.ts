import { Pipe, PipeTransform } from '@angular/core';
import { formatMoney } from '../../core/locale';

// A price as Musa has it: "USD 1,450".
@Pipe({ name: 'price' })
export class PricePipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return value == null ? '' : formatMoney(value);
  }
}
