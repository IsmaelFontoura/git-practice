// Modelos de dados compartilhados entre cliente e servidor.

export interface SiteForm {
  business: string;
  segment: string;
  headline: string;
  about: string;
  services: string;
  cta: string;
  contact: string;
  phone: string;
  vibe: string;
}

export interface SiteImages {
  logo: string | null;
  shots: string[];
}

export interface Site {
  name: string;
  domain: string;
  views: number;
  leads: number;
  conv: string;
}

export interface Lead {
  name: string;
  msg: string;
  when: string;
}

export interface GenerateResult {
  html: string;
  ai: boolean;
}
