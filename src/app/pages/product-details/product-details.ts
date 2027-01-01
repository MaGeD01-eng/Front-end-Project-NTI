import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, distinctUntilChanged, filter, map, of, switchMap, tap } from 'rxjs';
import { ProductService } from '../../services/product-service';
import { ToastService } from '../../services/toast.service';
import { userFriendlyError } from '../../utils/user-friendly-error';
import { Iproduct } from '../../models/iproduct';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-product-details',
  styleUrl: './product-details.css',
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  readonly product = signal<Iproduct | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  categoryLabel(category: Iproduct['category']): string {
    return {
      skincare: 'Skin care',
      makeup: 'Makeup',
      fragrance: 'Fragrance',
      haircare: 'Hair care',
    }[category];
  }

  ngOnInit(): void {
    this.route.paramMap.pipe(
      map((params) => params.get('id')),
      filter((id): id is string => !!id),
      distinctUntilChanged(),
      tap(() => { this.loading.set(true); this.error.set(''); this.product.set(null); }),
      switchMap((id) => this.productService.getProduct(id).pipe(catchError((err: unknown) => {
        const message = userFriendlyError(err, 'details');
        this.error.set(message);
        this.toast.error(message);
        return of(null);
      }))),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((response) => {
      this.product.set(response?.data ?? null);
      this.loading.set(false);
    });
  }
}
