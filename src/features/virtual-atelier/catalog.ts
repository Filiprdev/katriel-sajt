/** Virtual Atelier helpers for pages (build time). The try-on prompt is never exposed here. */
import { getProducts, type Product } from '../../lib/catalog';
import type { Lang } from '../../i18n';
import { isAtelierEnabled } from './config';

export const hasTryOn = (p: Product) => Boolean(p.data.tryOn?.enabled);

/** Show the button, card badge and home section only when the atelier works and the piece is switched on. */
export const showTryOn = (p: Product) => hasTryOn(p) && isAtelierEnabled();

export const atelierUrl = (lang: Lang, slug?: string) =>
  `${lang === 'sr' ? '/sr' : ''}/virtual-atelier/${slug ? `${slug}/` : ''}`;

export async function getTryOnProducts(): Promise<Product[]> {
  return (await getProducts()).filter(hasTryOn);
}

/** getStaticPaths for /virtual-atelier/<slug>/ (English and Serbian). */
export async function tryOnPaths() {
  return (await getTryOnProducts()).map((product) => ({ params: { slug: product.id }, props: { product } }));
}
