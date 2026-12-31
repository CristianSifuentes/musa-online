const STORAGE_KEY = 'musa-online.attempt.v1';

// The key that makes trying again safe: the same purchase keeps its key, and
// Musa answers with the same order instead of making another. Any change is
// another purchase, with another key. It survives a reload in this tab, so a
// connection lost halfway can't buy twice. What is kept is a fingerprint:
// never the buyer's data.
export class PurchaseAttempt {
  constructor(private readonly newKey: () => string = () => crypto.randomUUID()) {}

  async keyFor(purchase: object): Promise<string> {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(purchase)));
    const content = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    const [savedContent, savedKey] = (this.read() ?? '').split(' ');
    if (savedContent === content && savedKey) {
      return savedKey;
    }
    const key = this.newKey();
    this.write(`${content} ${key}`);
    return key;
  }

  // Musa gave a final answer: the next try is another purchase.
  forget(): void {
    this.write('');
  }

  private memory = '';

  private read(): string {
    try {
      return sessionStorage.getItem(STORAGE_KEY) ?? this.memory;
    } catch {
      return this.memory;
    }
  }

  private write(value: string): void {
    this.memory = value;
    try {
      sessionStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Remembered until the page is reloaded.
    }
  }
}
