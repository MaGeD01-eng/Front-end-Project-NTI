import { Injectable, signal } from '@angular/core';

export type ToastKind = 'success' | 'error';

export interface ToastMessage {
  id: number;
  kind: ToastKind;
  title: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly items = signal<ToastMessage[]>([]);
  private nextId = 0;
  readonly toasts = this.items.asReadonly();

  success(message: string, title = 'Completed'): void {
    this.show('success', message, title);
  }

  error(message: string, title = 'Please try again'): void {
    this.show('error', message, title);
  }

  dismiss(id: number): void {
    this.items.update((items) => items.filter((item) => item.id !== id));
  }

  private show(kind: ToastKind, message: string, title: string): void {
    const id = ++this.nextId;
    this.items.update((items) => [...items, { id, kind, title, message }]);
    setTimeout(() => this.dismiss(id), 5000);
  }
}
