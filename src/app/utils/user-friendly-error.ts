type ErrorContext = 'load' | 'details' | 'create' | 'update' | 'delete' | 'general';

interface ErrorShape {
  status?: number;
  code?: string;
  message?: string;
  error?: { message?: string; code?: string };
}

export function userFriendlyError(value: unknown, context: ErrorContext = 'general'): string {
  const error = (value ?? {}) as ErrorShape;
  const status = Number(error.status ?? 0);
  const code = String(error.code ?? error.error?.code ?? '').toUpperCase();
  const message = String(error.error?.message ?? error.message ?? '').toLowerCase();

  if (status === 0) return 'We could not reach the store. Check your connection and try again.';
  if (status === 413 || code === 'LIMIT_FILE_SIZE' || message.includes('file too large')) {
    return 'That image is too large. Choose a smaller image and try again.';
  }
  if (status === 409 || message.includes('duplicate') || message.includes('e11000')) {
    return 'A product with this name already exists. Try a different name.';
  }
  if (status === 404) return context === 'details' || context === 'delete' || context === 'update'
    ? 'We could not find that product. It may have been removed.'
    : 'We could not find what you were looking for.';
  if (status === 401 || status === 403) return 'You do not have permission to do that. Contact the store owner for help.';
  if (status === 400) {
    if (message.includes('name')) return 'Enter a product name between 3 and 30 characters.';
    if (message.includes('price')) return 'Enter a price of at least 1 EGP.';
    if (message.includes('category')) return 'Choose one of the available product categories.';
    if (message.includes('description')) return 'Add a product description with at least 10 characters.';
    if (message.includes('image')) return 'Choose an image for this product.';
    return 'Some product details need attention. Check the form and try again.';
  }

  const fallback: Record<ErrorContext, string> = {
    load: 'We could not load the products. Please try again in a moment.',
    details: 'We could not load this product. Please try again in a moment.',
    create: 'We could not add this product. Check the details and try again.',
    update: 'We could not save your changes. Please try again.',
    delete: 'We could not delete this product. Please try again.',
    general: 'Something went wrong. Please try again in a moment.',
  };
  return fallback[context];
}
