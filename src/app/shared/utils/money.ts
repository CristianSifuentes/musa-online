export const CURRENCY = 'USD';

const number = new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

// "USD 1,450". The code goes in front of every price: a bare "$" means
// another currency in several of the countries Musa ships to.
export function formatMoney(usd: number): string {
  return `${CURRENCY} ${number.format(usd)}`;
}
