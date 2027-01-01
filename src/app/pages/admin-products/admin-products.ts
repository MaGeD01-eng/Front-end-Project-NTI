import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product-service';
import { ToastService } from '../../services/toast.service';
import { userFriendlyError } from '../../utils/user-friendly-error';
import { Iproduct } from '../../models/iproduct';
import type { ProductCategory } from '../../models/iproduct';

interface ProductDraft { name: string; price: number | null; category: ProductCategory; description: string; }

@Component({
  imports: [CurrencyPipe, FormsModule],
  selector: 'app-admin-products',
  styleUrl: './admin-products.css',
  templateUrl: './admin-products.html',
})
export class AdminProducts implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly toast = inject(ToastService);
  readonly products = signal<Iproduct[]>([]);
  readonly loading = signal(true);
  readonly loadFailed = signal(false);
  readonly saving = signal(false);
  readonly editingId = signal<string | null>(null);
  draft: ProductDraft = this.emptyDraft();
  selectedImage: File | null = null;

  ngOnInit(): void { this.loadProducts(); }

  private emptyDraft(): ProductDraft { return { name: '', price: null, category: 'skincare', description: '' }; }

  loadProducts(): void {
    this.loading.set(true);
    this.loadFailed.set(false);
    this.productService.getProducts(1, 100).subscribe({
      next: (response) => { this.products.set(response.data ?? []); this.loading.set(false); },
      error: (err: unknown) => {
        this.loadFailed.set(true);
        this.toast.error(userFriendlyError(err, 'load'));
        this.loading.set(false);
      },
    });
  }

  chooseImage(event: Event): void {
    this.selectedImage = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  edit(product: Iproduct): void {
    this.editingId.set(product._id);
    this.draft = { name: product.name, price: product.price, category: product.category, description: product.description };
    this.selectedImage = null;
    document.querySelector('.product-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  resetForm(): void {
    this.editingId.set(null);
    this.draft = this.emptyDraft();
    this.selectedImage = null;
  }

  save(): void {
    if (!this.editingId() && !this.selectedImage) {
      this.toast.error('Choose an image for the new product.');
      return;
    }
    const isEditing = !!this.editingId();
    const form = new FormData();
    form.append('name', this.draft.name.trim());
    form.append('price', String(this.draft.price ?? ''));
    form.append('category', this.draft.category);
    form.append('description', this.draft.description.trim());
    if (this.selectedImage) form.append('image', this.selectedImage);
    this.saving.set(true);
    const request = isEditing
      ? this.productService.updateProduct(this.editingId()!, form)
      : this.productService.createProduct(form);
    request.subscribe({
      next: () => {
        this.resetForm();
        this.toast.success(isEditing ? 'Your changes have been saved.' : 'The product has been added.');
        this.loadProducts();
        this.saving.set(false);
      },
      error: (err: unknown) => {
        this.toast.error(userFriendlyError(err, isEditing ? 'update' : 'create'));
        this.saving.set(false);
      },
    });
  }

  remove(product: Iproduct): void {
    if (!window.confirm('Are you sure you want to delete “' + product.name + '”?')) return;
    this.productService.deleteProduct(product._id).subscribe({
      next: () => { this.toast.success('The product has been deleted.'); this.loadProducts(); },
      error: (err: unknown) => this.toast.error(userFriendlyError(err, 'delete')),
    });
  }
}
