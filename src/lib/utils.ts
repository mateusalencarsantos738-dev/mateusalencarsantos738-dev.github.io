import { type ClassValue, clsx } from "clsx"

// Plain clsx: tailwind-merge (~7 KB gzip) was only resolving the px-* override
// in MagneticButton, which callers now express with the ! modifier.
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export const WHATSAPP_URL = "https://wa.me/5589994642618?text=Ol%C3%A1%2C%20vim%20pelo%20seu%20portf%C3%B3lio%20e%20gostaria%20de%20conversar%20sobre%20um%20projeto."

export const EMAIL = "mateusalencarsantos738@gmail.com"
