import type { Lang } from '../i18n/ui';

export interface ProjectData {
  id: string;
  badge: string;
  name: string;
  role: string;
  category: string;
  description: string;
  problem: string;
  solution: string;
  impact: string;
  /** Live site. Absent when there is nothing online to open (the Satori Dojo pilot). */
  url?: string;
  /** How it is deployed and watched. Only the project told as a case has it. */
  architecture?: string;
  tech: string[];
  featured?: boolean;
}

export const projectsContent: Record<Lang, ProjectData[]> = {
  es: [
    {
      id: 'nodosur',
      badge: 'Software Factory & Cloud',
      name: 'NodoSur',
      role: 'Fundador & Desarrollador Principal',
      category: 'Sistemas Propios & Consultoría IT',
      description: 'Plataforma institucional y espacio de trabajo cooperativo para desplegar software a medida, sistemas de gestión y automatizaciones de negocio.',
      problem: 'Empresas y comercios operaban con software genérico desintegrado y altos costos de licenciamiento.',
      solution: 'Desarrollo de sistemas propietarios desplegados en infraestructura cloud propia (Linux, Docker, GitHub Actions) con integraciones fiscales.',
      impact: 'Productos propios como NodoFit sobre infraestructura cloud propia, con monitoreo y control de versiones centralizado.',
      url: 'https://nodosur.dev',
      tech: ['Linux', 'Docker', 'Nginx', 'GitHub Actions'],
      featured: true
    },
    {
      id: 'nodofit',
      badge: 'SaaS en Producción',
      name: 'NodoFit',
      role: 'Creador & Arquitecto Full Stack',
      category: 'Gestión para Gyms, Dojos, Entrenadores & Clubes con Canchas',
      description: 'Sistema integral nacido de la experiencia con Satori Dojo, al ver que el producto tenía que crecer. Gestiona gimnasios, entrenadores personales, dojos y clubes con reservas de canchas (fútbol, pádel, tenis), con control de ingresos y gestor de cuotas.',
      problem: 'Cobros que se pierden, cuotas y accesos anotados en planillas y canchas reservadas sin control.',
      solution: 'Un solo sistema para varios gimnasios y sedes: socios, cuotas, accesos, reservas de canchas, ventas, compras, caja y avisos de vencimiento.',
      impact: 'Dos gimnasios lo usan y lo pagan por suscripción mensual. Reúne en un solo sistema los cobros, las cuotas, los accesos y las reservas que antes se llevaban a mano.',
      url: 'https://nodofit.com.ar',
      architecture: 'Publicado con Coolify en mi propio servidor. Antes de cada versión, GitHub corre las pruebas y actualiza la base de datos; los errores llegan a Sentry.',
      tech: ['Next.js', 'PostgreSQL', 'Supabase', 'Drizzle', 'Better-Auth', 'Tailwind', 'Coolify', 'REST APIs'],
      featured: false
    },
    {
      id: 'satori',
      badge: 'Prueba piloto',
      name: 'Satori Dojo',
      role: 'Desarrollador (prueba piloto)',
      category: 'Plataforma para Artes Marciales',
      description: 'Sistema personalizado para dojo de artes marciales: gestión académica, graduaciones, aranceles y presencia institucional.',
      problem: 'Falta de centralización entre el progreso técnico de los practicantes, cobros de cuotas y difusión de eventos.',
      solution: 'Portal unificado con seguimiento pedagógico marcial, control de asistencia y pasarela de comunicación con las familias.',
      impact: 'Prueba piloto en un dojo: me dio la base para construir NodoFit y nodosur.dev.',
      tech: ['Next.js', 'Supabase', 'Supabase Edge', 'Cron Jobs'],
      featured: false
    }
  ],
  en: [
    {
      id: 'nodosur',
      badge: 'Software Factory & Cloud',
      name: 'NodoSur',
      role: 'Founder & Lead Developer',
      category: 'Proprietary Systems & IT Consulting',
      description: 'Institutional platform and cooperative workspace to deploy custom software, business systems, and business automation.',
      problem: 'Companies and shops operated with disconnected generic software and high licensing costs.',
      solution: 'Proprietary systems deployed on our own cloud infrastructure (Linux, Docker, GitHub Actions) with fiscal integrations.',
      impact: 'In-house products such as NodoFit on my own cloud infrastructure, with centralized versioning and monitoring.',
      url: 'https://nodosur.dev',
      tech: ['Linux', 'Docker', 'Nginx', 'GitHub Actions'],
      featured: true
    },
    {
      id: 'nodofit',
      badge: 'Production SaaS',
      name: 'NodoFit',
      role: 'Creator & Full Stack Architect',
      category: 'Management for Gyms, Dojos, Trainers & Clubs with Courts',
      description: 'An integral system born from the Satori Dojo experience, which showed the product had to grow. It manages gyms, personal trainers, dojos, and clubs with court bookings (football, padel, tennis), with revenue control and a dues manager.',
      problem: 'Payments that slip through, dues and check-ins kept in spreadsheets, and court bookings nobody controls.',
      solution: 'One system for several gyms and sites: members, dues, check-ins, court bookings, sales, purchases, cash and expiry alerts.',
      impact: 'Two gyms use it and pay for it with a monthly subscription. It brings payments, dues, access, and bookings that used to be handled by hand into a single system.',
      url: 'https://nodofit.com.ar',
      architecture: 'Deployed with Coolify on my own server. Before each release, GitHub runs the tests and updates the database; errors land in Sentry.',
      tech: ['Next.js', 'PostgreSQL', 'Supabase', 'Drizzle', 'Better-Auth', 'Tailwind', 'Coolify', 'REST APIs'],
      featured: false
    },
    {
      id: 'satori',
      badge: 'Pilot project',
      name: 'Satori Dojo',
      role: 'Developer (pilot)',
      category: 'Martial Arts Platform',
      description: 'Custom-built system for a martial arts dojo: academic management, belt advancements, dues, and institutional presence.',
      problem: "Lack of centralization between practitioners' technical progress, fee collection, and event promotion.",
      solution: 'Unified portal with martial pedagogical tracking, attendance control, and a communication channel with families.',
      impact: 'Pilot at a dojo: it gave me the groundwork to build NodoFit and nodosur.dev.',
      tech: ['Next.js', 'Supabase', 'Supabase Edge', 'Cron Jobs'],
      featured: false
    }
  ],
  pt: [
    {
      id: 'nodosur',
      badge: 'Software Factory & Cloud',
      name: 'NodoSur',
      role: 'Fundador & Desenvolvedor Principal',
      category: 'Sistemas Próprios & Consultoria IT',
      description: 'Plataforma institucional e espaço de trabalho cooperativo para implantar software sob medida, sistemas de gestão e automações de negócio.',
      problem: 'Empresas e comércios operavam com software genérico desintegrado e altos custos de licenciamento.',
      solution: 'Sistemas proprietários implantados em infraestrutura cloud própria (Linux, Docker, GitHub Actions) com integrações fiscais.',
      impact: 'Produtos próprios como o NodoFit em infraestrutura cloud própria, com monitoramento e controle de versões centralizado.',
      url: 'https://nodosur.dev',
      tech: ['Linux', 'Docker', 'Nginx', 'GitHub Actions'],
      featured: true
    },
    {
      id: 'nodofit',
      badge: 'SaaS em Produção',
      name: 'NodoFit',
      role: 'Criador & Arquiteto Full Stack',
      category: 'Gestão para Academias, Dojos, Treinadores & Clubes com Quadras',
      description: 'Sistema integral nascido da experiência com o Satori Dojo, que mostrou que o produto precisava crescer. Gerencia academias, personal trainers, dojos e clubes com reservas de quadras (futebol, padel, tênis), com controle de receitas e gestor de mensalidades.',
      problem: 'Cobranças que se perdem, mensalidades e acessos anotados em planilhas e quadras reservadas sem controle.',
      solution: 'Um só sistema para várias academias e unidades: alunos, mensalidades, acessos, reservas de quadras, vendas, compras, caixa e avisos de vencimento.',
      impact: 'Duas academias usam e pagam por assinatura mensal. Reúne em um só sistema as cobranças, as mensalidades, os acessos e as reservas que antes eram feitos à mão.',
      url: 'https://nodofit.com.ar',
      architecture: 'Publicado com Coolify no meu próprio servidor. Antes de cada versão, o GitHub roda os testes e atualiza o banco de dados; os erros chegam ao Sentry.',
      tech: ['Next.js', 'PostgreSQL', 'Supabase', 'Drizzle', 'Better-Auth', 'Tailwind', 'Coolify', 'REST APIs'],
      featured: false
    },
    {
      id: 'satori',
      badge: 'Projeto piloto',
      name: 'Satori Dojo',
      role: 'Desenvolvedor (projeto piloto)',
      category: 'Plataforma para Artes Marciais',
      description: 'Sistema personalizado para dojo de artes marciais: gestão acadêmica, graduações, mensalidades e presença institucional.',
      problem: 'Falta de centralização entre o progresso técnico dos praticantes, cobrança de mensalidades e divulgação de eventos.',
      solution: 'Portal unificado com acompanhamento pedagógico marcial, controle de frequência e canal de comunicação com as famílias.',
      impact: 'Projeto piloto em um dojo: me deu a base para construir o NodoFit e o nodosur.dev.',
      tech: ['Next.js', 'Supabase', 'Supabase Edge', 'Cron Jobs'],
      featured: false
    }
  ]
};

export const automationsContent = {
  es: {
    title: 'Automatizaciones & Bots de Negocio',
    subtitle: 'Resolviendo cuellos de botella reales en empresas y organismos',
    bot1Title: 'Lector & Conciliador de Extractos Bancarios (Python)',
    bot1Desc: 'Procesa PDFs bancarios heterogéneos de múltiples entidades bancarias, identifica alícuotas de IVA y totaliza movimientos automáticamente para liquidaciones contables.',
    bot1Metric: 'En reemplazo del marcado manual.',
    bot2Title: 'Facturación Electrónica Fiscal ARCA (ex AFIP)',
    bot2Desc: 'Integración vía Webservices seguros con el organismo tributario para la emisión automatizada de comprobantes fiscales, con validación humana en el loop.',
    bot2Metric: 'Cumplimiento normativo y trazabilidad contable.'
  },
  en: {
    title: 'Automations & Business Bots',
    subtitle: 'Solving real operational bottlenecks in businesses and organizations',
    bot1Title: 'Bank Statement Parser & Reconciliation Bot (Python)',
    bot1Desc: 'Processes heterogeneous bank PDF statements across multiple banks, identifies VAT rates, and automatically totals transactions for accounting settlements.',
    bot1Metric: 'Replaces manual marking.',
    bot2Title: 'Fiscal Electronic Invoicing ARCA (ex AFIP)',
    bot2Desc: 'Integration via secure webservices with the tax authority for automated issuance of fiscal receipts, with human validation in the loop.',
    bot2Metric: 'Regulatory compliance and accounting traceability.'
  },
  pt: {
    title: 'Automações & Bots de Negócio',
    subtitle: 'Resolvendo gargalos operacionais reais em empresas e organizações',
    bot1Title: 'Leitor & Conciliador de Extratos Bancários (Python)',
    bot1Desc: 'Processa extratos bancários em PDF de múltiplas instituições, identifica alíquotas de IVA e totaliza movimentações automaticamente para liquidações contábeis.',
    bot1Metric: 'Substitui a marcação manual.',
    bot2Title: 'Faturamento Eletrônico Fiscal ARCA (ex AFIP)',
    bot2Desc: 'Integração via Webservices seguros com o órgão tributário para emissão automatizada de comprovantes fiscais, com validação humana no loop.',
    bot2Metric: 'Conformidade normativa e rastreabilidade contábil.'
  }
};
