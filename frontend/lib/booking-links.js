export function bookingHref(service) {
  return typeof service === 'string' && service ? `/book?${new URLSearchParams({ service })}` : '/book';
}

export function bookingAuthHref(path, service) {
  const params = new URLSearchParams({ next: 'book' });
  if (typeof service === 'string' && service) params.set('service', service);
  return `${path}?${params}`;
}
