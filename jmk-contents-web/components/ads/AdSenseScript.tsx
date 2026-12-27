import { ADSENSE_CLIENT } from '@/lib/adsense'

// Keep ownership verification independent of ad serving during editorial review.
export function AdSenseHead() {
  return ADSENSE_CLIENT ? <meta name="google-adsense-account" content={ADSENSE_CLIENT} /> : null
}
