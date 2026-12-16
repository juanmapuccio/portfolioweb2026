import type { Lang } from '../i18n/ui';

export interface ContactChannel {
  id: string;
  name: string;
  label: string;
  value: string;
  url: string;
  primary?: boolean;
}

export interface ContactData {
  badge: string;
  title: string;
  subtitle: string;
  /** The close's availability line: hours, modality and mobility, next to Juan's own projects. */
  availability: string;
  ctaButtonText: string;
  channels: ContactChannel[];
}

export const contactData: Record<Lang, ContactData> = {
  es: {
    badge: 'DISPONIBILIDAD & CONTRATACIÓN',
    title: 'Coordinemos una entrevista.',
    subtitle: 'Detecto tareas repetitivas y las convierto en sistemas que reducen tiempos y costos en la operación diaria.',
    availability: 'Además de NodoSur y NodoFit, tengo disponibilidad full time o part time, presencial, remoto o híbrido, y movilidad propia.',
    ctaButtonText: 'Conversar por WhatsApp',
    channels: [
      {
        id: 'whatsapp',
        name: 'WhatsApp',
        label: '+54 9 341 319-2179',
        value: '+5493413192179',
        url: 'https://wa.me/5493413192179',
        primary: true
      },
      {
        id: 'email',
        name: 'Email',
        label: 'juan.pucciom@gmail.com',
        value: 'juan.pucciom@gmail.com',
        url: 'mailto:juan.pucciom@gmail.com'
      },
      {
        id: 'linkedin',
        name: 'LinkedIn',
        label: 'in/jmpuc92',
        value: 'linkedin.com/in/jmpuc92',
        url: 'https://www.linkedin.com/in/jmpuc92'
      },
      {
        id: 'github',
        name: 'GitHub',
        label: 'github.com/juanmapuccio',
        value: 'github.com/juanmapuccio',
        url: 'https://github.com/juanmapuccio'
      },
      {
        id: 'nodosur',
        name: 'NodoSur',
        label: 'nodosur.dev',
        value: 'nodosur.dev',
        url: 'https://nodosur.dev/'
      }
    ]
  },
  en: {
    badge: 'AVAILABILITY & HIRING',
    title: "Let's schedule an interview.",
    subtitle: 'I spot repetitive tasks and turn them into systems that cut time and costs in daily operations.',
    availability: 'Alongside NodoSur and NodoFit, I am available full time or part time, on-site, remote or hybrid, and have my own transportation.',
    ctaButtonText: 'Chat on WhatsApp',
    channels: [
      {
        id: 'whatsapp',
        name: 'WhatsApp',
        label: '+54 9 341 319-2179',
        value: '+5493413192179',
        url: 'https://wa.me/5493413192179',
        primary: true
      },
      {
        id: 'email',
        name: 'Email',
        label: 'juan.pucciom@gmail.com',
        value: 'juan.pucciom@gmail.com',
        url: 'mailto:juan.pucciom@gmail.com'
      },
      {
        id: 'linkedin',
        name: 'LinkedIn',
        label: 'in/jmpuc92',
        value: 'linkedin.com/in/jmpuc92',
        url: 'https://www.linkedin.com/in/jmpuc92'
      },
      {
        id: 'github',
        name: 'GitHub',
        label: 'github.com/juanmapuccio',
        value: 'github.com/juanmapuccio',
        url: 'https://github.com/juanmapuccio'
      },
      {
        id: 'nodosur',
        name: 'NodoSur',
        label: 'nodosur.dev',
        value: 'nodosur.dev',
        url: 'https://nodosur.dev/'
      }
    ]
  },
  pt: {
    badge: 'DISPONIBILIDADE & CONTRATAÇÃO',
    title: 'Vamos marcar uma entrevista.',
    subtitle: 'Identifico tarefas repetitivas e as transformo em sistemas que reduzem tempo e custos na operação diária.',
    availability: 'Além da NodoSur e do NodoFit, tenho disponibilidade em tempo integral ou meio período, presencial, remoto ou híbrido, e transporte próprio.',
    ctaButtonText: 'Conversar pelo WhatsApp',
    channels: [
      {
        id: 'whatsapp',
        name: 'WhatsApp',
        label: '+54 9 341 319-2179',
        value: '+5493413192179',
        url: 'https://wa.me/5493413192179',
        primary: true
      },
      {
        id: 'email',
        name: 'E-mail',
        label: 'juan.pucciom@gmail.com',
        value: 'juan.pucciom@gmail.com',
        url: 'mailto:juan.pucciom@gmail.com'
      },
      {
        id: 'linkedin',
        name: 'LinkedIn',
        label: 'in/jmpuc92',
        value: 'linkedin.com/in/jmpuc92',
        url: 'https://www.linkedin.com/in/jmpuc92'
      },
      {
        id: 'github',
        name: 'GitHub',
        label: 'github.com/juanmapuccio',
        value: 'github.com/juanmapuccio',
        url: 'https://github.com/juanmapuccio'
      },
      {
        id: 'nodosur',
        name: 'NodoSur',
        label: 'nodosur.dev',
        value: 'nodosur.dev',
        url: 'https://nodosur.dev/'
      }
    ]
  }
};

/**
 * The channels listed in the close (KyongYe). WhatsApp lives in the primary CTA and NodoSur in the colophon,
 * so the list stays at three channels (Email, LinkedIn, GitHub) plus the CV link: a 2x2 grid on phones.
 */
export const CLOSE_CHANNEL_IDS = ['email', 'linkedin', 'github'] as const;

export const closeChannels = (lang: Lang): ContactChannel[] =>
  CLOSE_CHANNEL_IDS.flatMap((id) => contactData[lang].channels.filter((c) => c.id === id));
