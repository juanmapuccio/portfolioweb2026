import type { Lang } from '../i18n/ui';

export interface MartialBelt {
  key: 'blanco' | 'amarillo' | 'verde' | 'azul' | 'rojo' | 'negro';
  color: string;
  badgeColor: string;
  line: string;
  gup: string;
  beltName: Record<Lang, string>;
  philosophicalTitle: Record<Lang, string>;
  symbolism: Record<Lang, string>;
}

export const BELTS: Record<string, MartialBelt> = {
  blanco: {
    key: 'blanco',
    color: '#f8f6f0',
    badgeColor: '#e5e0d3',
    line: '#bdb4a4',
    gup: '10º gup',
    beltName: { es: 'Cinturón blanco', en: 'White belt', pt: 'Faixa branca' },
    philosophicalTitle: { es: 'Pensamiento lógico', en: 'Logical thinking', pt: 'Raciocínio lógico' },
    symbolism: { es: 'Aprendiz: el inicio del camino.', en: 'Apprentice: the beginning of the path.', pt: 'Aprendiz: o início do caminho.' }
  },
  amarillo: {
    key: 'amarillo',
    color: 'oklch(0.84 0.15 90)',
    badgeColor: 'oklch(0.78 0.15 90)',
    line: 'oklch(0.78 0.15 90)',
    gup: '8º gup',
    beltName: { es: 'Cinturón amarillo', en: 'Yellow belt', pt: 'Faixa amarela' },
    philosophicalTitle: { es: 'Escucha y negociación', en: 'Listening and negotiation', pt: 'Escuta e negociação' },
    symbolism: { es: 'Iniciado: el trato con las personas.', en: 'Initiate: working with people.', pt: 'Iniciado: o trato com as pessoas.' }
  },
  verde: {
    key: 'verde',
    color: 'oklch(0.58 0.12 150)',
    badgeColor: 'oklch(0.58 0.12 150)',
    line: 'oklch(0.58 0.12 150)',
    gup: '6º gup',
    beltName: { es: 'Cinturón verde', en: 'Green belt', pt: 'Faixa verde' },
    philosophicalTitle: { es: 'Rigor y responsabilidad', en: 'Rigor and responsibility', pt: 'Rigor e responsabilidade' },
    symbolism: { es: 'Practicante: constancia bajo normativa.', en: 'Practitioner: consistency under strict regulations.', pt: 'Praticante: constância sob normas rigorosas.' }
  },
  azul: {
    key: 'azul',
    color: 'oklch(0.5 0.13 255)',
    badgeColor: 'oklch(0.5 0.13 255)',
    line: 'oklch(0.5 0.13 255)',
    gup: '4º gup',
    beltName: { es: 'Cinturón azul', en: 'Blue belt', pt: 'Faixa azul' },
    philosophicalTitle: { es: 'Adaptación y autoformación', en: 'Adaptability and self-learning', pt: 'Adaptação e autoformação' },
    symbolism: { es: 'Avanzado: reinventarse con método.', en: 'Advanced: reinventing myself with method.', pt: 'Avançado: reinventar-se com método.' }
  },
  rojo: {
    key: 'rojo',
    color: 'oklch(0.56 0.17 28)',
    badgeColor: 'oklch(0.56 0.17 28)',
    line: 'oklch(0.56 0.17 28)',
    gup: '2º gup',
    beltName: { es: 'Cinturón rojo', en: 'Red belt', pt: 'Faixa vermelha' },
    philosophicalTitle: { es: 'Mejora de procesos', en: 'Process improvement', pt: 'Melhoria de processos' },
    symbolism: { es: 'Especialista: resolver lo repetitivo.', en: 'Specialist: solving the repetitive.', pt: 'Especialista: resolver o repetitivo.' }
  },
  negro: {
    key: 'negro',
    color: '#1c1a17',
    badgeColor: '#1c1a17',
    line: '#1c1a17',
    gup: '1º dan',
    beltName: { es: 'Cinturón negro', en: 'Black belt', pt: 'Faixa preta' },
    philosophicalTitle: { es: 'Conciencia y cultura de trabajo', en: 'Self-awareness and work culture', pt: 'Consciência e cultura de trabalho' },
    symbolism: {
      es: 'Profesional: no es saberlo todo, es conocer mis herramientas y usarlas bien.',
      en: "Professional: it isn't knowing everything, it's knowing my tools and using them well.",
      pt: 'Profissional: não é saber tudo, é conhecer minhas ferramentas e usá-las bem.'
    }
  }
};

export interface MartialPosition {
  /** Stable id, identical across es/en/pt. Referenced by `tuls.ts` stops. */
  id: string;
  dates: string;
  role: string;
  org: string;
  /** Impact one-liner for the card surface (condensation pass): full detail lives in `description`. */
  teaser: string;
  /** Full "qué hice" detail - rendered by the T2 modal, never on the card surface. */
  description: string;
  transferableCompetency?: string;
}

export interface MartialStage {
  beltKey: 'blanco' | 'amarillo' | 'verde' | 'azul' | 'rojo' | 'negro';
  years: string;
  title: string;
  /** One-line summary shown on the landing (desktop and mobile). */
  line: string;
  /** 2-3 sentence detail, desktop only. */
  detail?: string;
  /** Black belt closing statement, shown after the ensō/bloom. */
  closing?: string;
  lede: string;
  positions: MartialPosition[];
}

export interface MartialExperienceContent {
  competencyLabel: string;
  stages: MartialStage[];
}

export const martialExperienceData: Record<Lang, MartialExperienceContent> = {
  es: {
    competencyLabel: 'Competencia transferible clave:',
    stages: [
      {
        beltKey: 'blanco',
        years: '2011',
        title: 'Formación técnica',
        line: 'Secundario técnico en robótica y programación: mis primeras bases en el mundo tecnológico.',
        detail: 'Instituto Belgrano (ex Escuela Técnica Nº 2060). Ahí entendí que la lógica también se escribe.',
        lede: 'Egresé del Instituto Belgrano (ex Escuela Técnica Nº 2060) con orientación en Robótica y Programación. Primeros cimientos de hardware, circuitos y lógica de control.',
        positions: [
          {
            id: 'secundario-belgrano',
            dates: '2011',
            role: 'Secundario Técnico: Robótica y Programación',
            org: 'Instituto Belgrano (ex Escuela Técnica Nº 2060)',
            teaser: 'Formación técnica inicial: diseño de circuitos, robótica educativa y primeros algoritmos estructurados.',
            description: 'Formación técnica inicial: diseño de circuitos, robótica educativa y primeros algoritmos estructurados.',
            transferableCompetency: 'Pensamiento lógico, estructuración técnica y resolución de problemas desde el hardware.'
          }
        ]
      },
      {
        beltKey: 'amarillo',
        years: '2012 - 2015',
        title: 'Ventas y atención al cliente',
        line: 'Atención al cliente y venta directa: aprendí a escuchar antes de responder.',
        detail: 'Grido, Al Natural, Providus y AS MED. Herramientas de diálogo, negociación cara a cara y comunicación persuasiva.',
        lede: 'Desarrollé negociación directa, empatía con el cliente, capacidad de persuasión y comprensión de la cadena comercial a través de la atención presencial diaria.',
        positions: [
          {
            id: 'grido',
            dates: 'Ene 2012 - Ene 2013',
            role: 'Vendedor y Atención al Público',
            org: 'Grido Helados',
            teaser: 'Atención y venta en local de alto tránsito con arqueo de caja y alta rotación diaria.',
            description: 'Mi primer trabajo formal: atención en local de alto tránsito, arqueo de caja y alta rotación de clientes.',
            transferableCompetency: 'Responsabilidad de caja, velocidad de despacho y empatía.'
          },
          {
            id: 'al-natural',
            dates: 'Feb 2013 - Abr 2013',
            role: 'Gastronómico',
            org: 'Al Natural',
            teaser: 'Atención al público en un local de comida saludable, despacho ágil y trabajo en equipo bajo presión.',
            description: 'Atención al público en un local de comida saludable, despacho ágil y trabajo en equipo bajo presión.',
            transferableCompetency: 'Coordinación operativa y templanza en momentos de pico de atención.'
          },
          {
            id: 'providus',
            dates: 'May 2013 - Ene 2014',
            role: 'Vendedor Viajante de Planes de Ahorro',
            org: 'Providus S.A.',
            teaser: 'Venta directa puerta a puerta de planes de capitalización y ahorro con seguimiento comercial de cartera.',
            description: 'Venta directa puerta a puerta de planes de capitalización y ahorro con seguimiento comercial de cartera.',
            transferableCompetency: 'Persuasión ética, constancia diaria y resiliencia comercial.'
          },
          {
            id: 'as-med',
            dates: 'Mar 2015 - Sep 2015',
            role: 'Vendedor Viajante de Servicios de Salud',
            org: 'AS MED S.A.',
            teaser: 'Venta puerta a puerta de planes y servicios de salud, con negociación directa cara a cara.',
            description: 'Venta puerta a puerta de planes y servicios de salud, con negociación directa cara a cara.',
            transferableCompetency: 'Negociación directa, empatía con el cliente y comunicación cara a cara.'
          }
        ]
      },
      {
        beltKey: 'verde',
        years: '2015 - 2019',
        title: 'Administración pública',
        line: 'Alto volumen diario de expedientes en ANSES bajo normativa previsional y de seguridad social estricta.',
        detail: 'En paralelo entrenaba Taekwon-Do en ACJ Rosario, turno noche. Esa disciplina sostuvo la responsabilidad de cada jornada.',
        lede: 'Me formé en la gestión de expedientes masivos, control documental estricto y legislaciones vigentes en materia previsional y social.',
        positions: [
          {
            id: 'anses-contract',
            dates: 'Dic 2015 - Abr 2019',
            role: 'Administrativo Integral (contratado)',
            org: 'ANSES',
            teaser: 'Administración masiva de expedientes, control documental estricto y normativa previsional.',
            description: 'Primera etapa en ANSES: procesamiento y validación de un alto volumen diario de expedientes, atención al público y soporte técnico de primer nivel. Etapa cerrada por reestructuración de contratos del Estado.',
            transferableCompetency: 'Rigor normativo, gestión documental masiva y servicio al ciudadano en entornos regulados.'
          }
        ]
      },
      {
        beltKey: 'azul',
        years: '2019 - 2024',
        title: 'Reconversión profesional',
        line: 'Emprendí como fotógrafo y filmmaker, me formé en programación y ANSES me volvió a convocar.',
        detail: 'Cubrí eventos de Santander, Federada Salud, ExpoAgro y Rooftop (ex Madame). Usé la pandemia para profundizar en programación. ANSES me volvió a convocar y pasé a planta permanente: puse en funcionamiento puestos de trabajo con el software de la mesa de ayuda y desarrollé un sistema propio de métricas de trámites.',
        lede: 'Frente a la reestructuración estatal, emprendí de forma autónoma en el rubro audiovisual corporativo, y luego ANSES me volvió a convocar a planta permanente, con tareas de soporte técnico y gestión de datos.',
        positions: [
          {
            id: 'freelance-media',
            dates: 'Mar 2019 - Ene 2020',
            role: 'Fotógrafo y Filmmaker Freelance',
            org: 'Emprendimiento propio',
            teaser: 'Producción audiovisual y cobertura corporativa para clientes de primera línea (Santander, Federada Salud, ExpoAgro).',
            description: 'Producción audiovisual y cobertura corporativa para clientes de primera línea (Santander, Federada Salud, ExpoAgro). Profundización autodidacta intensiva en programación moderna durante la pandemia.',
            transferableCompetency: 'Autogestión, resiliencia frente a la incertidumbre y reinvención técnica autodidacta.'
          },
          {
            id: 'anses-permanent',
            dates: 'Dic 2020 - May 2024',
            role: 'Administrativo Integral y Gestión de Datos (planta permanente)',
            org: 'ANSES',
            teaser: 'Planta permanente: puestos de trabajo para la mesa de ayuda y un sistema propio de métricas de trámites.',
            description: 'Reconvocado tras la etapa freelance, pasé a planta permanente. Puse en funcionamiento puestos de trabajo e instalé el software requerido por la mesa de ayuda de Buenos Aires, desarrollé un sistema propio para visualizar métricas individuales de trámites por mes y procesé expedientes con alto volumen diario.',
            transferableCompetency: 'Tolerancia a la alta demanda masiva, infraestructura de red/servidores y rigor normativo.'
          }
        ]
      },
      {
        beltKey: 'rojo',
        years: '2024 - 2025',
        title: 'Automatización de procesos internos',
        line: 'En salud y comercio detecté tareas repetitivas y las resolví con Python.',
        detail: 'Sanatorio Delta, Sanatorio Centro y Repuestos JL. Bot lector de extractos bancarios en reemplazo del marcado manual.',
        lede: 'Trabajar con sistemas de gestión heterogéneos en salud y comercio me mostró cuánto tiempo insume la tarea manual repetitiva y confirmó que mi aporte está en la automatización con software e integraciones.',
        positions: [
          {
            id: 'sanatorio-delta',
            dates: 'May 2024 - Feb 2025',
            role: 'Administrativo, Gestión en Salud',
            org: 'Sanatorio Delta',
            teaser: 'Admisión, turnos, oncología y caja con el sistema Algoritmo y nomenclador nacional de salud.',
            description: 'Admisión general, turnos, admisión de oncología, recepción de laboratorios y caja con el sistema Algoritmo y nomenclador nacional de salud.',
            transferableCompetency: 'Auditoría médica, tolerancia a la alta demanda y visión de optimización de procesos.'
          },
          {
            id: 'aurea-med',
            dates: 'Feb 2025 - Abr 2025',
            role: 'Administrativo, Gestión en Salud',
            org: 'Sanatorio Centro (Aurea Med S.A.)',
            teaser: 'Gestión de pacientes, turnos y facturación con DATATECH bajo estricto cumplimiento normativo.',
            description: 'Continuidad en sanatorios de alta demanda: gestión de pacientes, turnos y facturación con DATATECH, control documental y estricto cumplimiento normativo.',
            transferableCompetency: 'Auditoría administrativa en salud, atención al detalle y manejo de sistemas médicos.'
          },
          {
            id: 'repuestos-jl',
            dates: 'Jul 2025 - Oct 2025',
            role: 'Administrativo Contable y Logística',
            org: 'Repuestos JL SRL',
            teaser: 'Despacho de mercadería, stock, facturación y cobranzas.',
            description: 'Despacho de mercadería, stock, facturación y cobranzas. Desarrollé en Python un lector de extractos bancarios en PDF de distintos bancos que detecta los dos tipos de IVA y suma por separado los montos de cada movimiento, en reemplazo del marcado manual.',
            transferableCompetency: 'Resolución de cuellos de botella administrativos con código en Python e iniciativa de mejora continua.'
          }
        ]
      },
      {
        beltKey: 'negro',
        years: 'Jun 2025 - Presente',
        title: 'Software en producción',
        line: 'Hoy diseño, despliego y sostengo mis propios sistemas, empezando por NodoFit, nacido de una prueba piloto con Satori Dojo.',
        closing: 'En Taekwon-Do, el cinturón negro no es la meta: es el primer grado de quien se toma el camino en serio. Llego con oficio, ganas de seguir aprendiendo en equipo y una cultura de trabajo clara: respeto, profesionalismo, puntualidad, trato cordial, predisposición y actitud proactiva.',
        lede: 'Fundé NodoSur, la marca y software factory bajo la que diseño, despliego y mantengo sistemas propios: NodoFit, un sistema integral con gestión administrativa y contable integrando webservices de ARCA para gimnasios, entrenadores, dojos y clubes con reservas de canchas. La base fue una prueba piloto con Satori Dojo.',
        positions: [
          {
            id: 'nodosur',
            dates: 'Jun 2025 - Presente',
            role: 'Fundador y Desarrollador',
            org: 'NodoSur',
            teaser: 'Software factory propia: soluciones a medida, cloud Linux autoadministrado con Docker y CI/CD.',
            description: 'Software factory de soluciones a medida, servidores cloud autoadministrados en Linux con Docker y flujo CI/CD con GitHub Actions. Producto propio: NodoFit (SaaS), nacido de una prueba piloto con Satori Dojo.',
            transferableCompetency: 'Arquitectura de software en producción, capacidad de entregar y sostener sistemas confiables, liderazgo y disciplina ética.'
          }
        ]
      }
    ]
  },
  en: {
    competencyLabel: 'Key transferable asset:',
    stages: [
      {
        beltKey: 'blanco',
        years: '2011',
        title: 'Technical foundations',
        line: 'Technical high school in robotics and programming: my first foundations in the tech world.',
        detail: 'Instituto Belgrano (formerly Technical School No. 2060). That is where I realized logic can be written, too.',
        lede: 'Graduated from Instituto Belgrano (formerly Technical School No. 2060) with a focus on Robotics and Programming. First foundations in hardware, circuits, and control logic.',
        positions: [
          {
            id: 'secundario-belgrano',
            dates: '2011',
            role: 'Technical High School: Robotics & Programming',
            org: 'Instituto Belgrano (formerly Technical School No. 2060)',
            teaser: 'Foundational engineering: circuit design, educational robotics, and early structured coding.',
            description: 'Foundational engineering: circuit design, educational robotics, and early structured coding.',
            transferableCompetency: 'Logical reasoning, structured problem solving, and hardware-level understanding.'
          }
        ]
      },
      {
        beltKey: 'amarillo',
        years: '2012 - 2015',
        title: 'Sales and customer service',
        line: 'Customer service and direct sales: I learned to listen before answering.',
        detail: 'Grido, Al Natural, Providus and AS MED. Tools for dialogue, face-to-face negotiation and persuasive communication.',
        lede: 'Built direct negotiation skills, client empathy, persuasion, and an understanding of the commercial chain through daily in-person customer service.',
        positions: [
          {
            id: 'grido',
            dates: 'Jan 2012 - Jan 2013',
            role: 'Customer Service & Cashier',
            org: 'Grido Helados',
            teaser: 'Sales and service in a high-traffic shop with daily cash reconciliation and fast customer turnover.',
            description: 'My first formal job: service at a high-traffic shop, cash register reconciliation, and high customer turnover.',
            transferableCompetency: 'Cash register accountability, order dispatch speed, and hospitality.'
          },
          {
            id: 'al-natural',
            dates: 'Feb 2013 - Apr 2013',
            role: 'Food Service Attendant',
            org: 'Al Natural',
            teaser: 'Customer service at a fast-paced health food establishment, working under rush-hour demand.',
            description: 'Customer service at a fast-paced health food establishment, working under rush-hour demand.',
            transferableCompetency: 'Operational coordination and composure during peak service pressure.'
          },
          {
            id: 'providus',
            dates: 'May 2013 - Jan 2014',
            role: 'Field Sales Representative, Savings Plans',
            org: 'Providus S.A.',
            teaser: 'Direct sales of capitalization and savings plans with active pipeline follow-up.',
            description: 'Direct sales of capitalization and savings plans with active pipeline follow-up.',
            transferableCompetency: 'Ethical persuasion, daily discipline, and sales resilience.'
          },
          {
            id: 'as-med',
            dates: 'Mar 2015 - Sep 2015',
            role: 'Field Sales Representative, Healthcare Services',
            org: 'AS MED S.A.',
            teaser: 'Door-to-door sales of healthcare plans, handling face-to-face commercial closing.',
            description: 'Door-to-door sales of healthcare plans, handling face-to-face commercial closing.',
            transferableCompetency: 'Direct negotiation, client empathy, and resilient communication.'
          }
        ]
      },
      {
        beltKey: 'verde',
        years: '2015 - 2019',
        title: 'Public administration',
        line: 'A high daily volume of case files at ANSES under strict pension and social security regulations.',
        detail: 'In parallel I trained Taekwon-Do at ACJ Rosario, night shift. That discipline sustained the responsibility of every working day.',
        lede: 'I trained in mass case-file management, strict document control, and current social security and welfare legislation.',
        positions: [
          {
            id: 'anses-contract',
            dates: 'Dec 2015 - Apr 2019',
            role: 'Operations Administrator (contract)',
            org: 'ANSES',
            teaser: 'Mass case-file administration, strict document control, and pension regulation enforcement.',
            description: 'First stage at ANSES: processing and validating a high daily volume of case files, front-desk service, and first-level technical support. Stage closed due to a restructuring of state contracts.',
            transferableCompetency: 'Regulatory compliance, massive case file handling, and citizen service in regulated environments.'
          }
        ]
      },
      {
        beltKey: 'azul',
        years: '2019 - 2024',
        title: 'Career change',
        line: 'I started as a photographer and filmmaker, trained in programming, and ANSES called me back.',
        detail: 'I covered events for Santander, Federada Salud, ExpoAgro and Rooftop (formerly Madame). I used the pandemic to go deeper into programming. ANSES called me back and I moved to permanent staff: I set up workstations with the help desk software and built my own system for case metrics.',
        lede: 'Faced with state restructuring, I went independent in corporate audiovisual work, then ANSES called me back into a permanent position, doing technical support and data management.',
        positions: [
          {
            id: 'freelance-media',
            dates: 'Mar 2019 - Jan 2020',
            role: 'Freelance Photographer and Filmmaker',
            org: 'Self-employed',
            teaser: 'Audiovisual production and corporate coverage for top-tier clients (Santander, Federada Salud, ExpoAgro).',
            description: 'Audiovisual production and corporate coverage for top-tier clients (Santander, Federada Salud, ExpoAgro). Intensive self-taught study of modern programming during the pandemic.',
            transferableCompetency: 'Autonomous business management, career resilience, and self-directed technical education.'
          },
          {
            id: 'anses-permanent',
            dates: 'Dec 2020 - May 2024',
            role: 'Full-Cycle Administrator & Data Management (permanent staff)',
            org: 'ANSES',
            teaser: 'Permanent staff: workstations for the help desk and my own system for case metrics.',
            description: 'Called back after the freelance stage, I moved to permanent staff. I set up workstations and installed the software required by the Buenos Aires help desk, built my own system to show individual monthly case metrics, and processed a high daily volume of case files.',
            transferableCompetency: 'Resilience under high-volume pressure, server rack infrastructure management, and compliance rigor.'
          }
        ]
      },
      {
        beltKey: 'rojo',
        years: '2024 - 2025',
        title: 'Internal process automation',
        line: 'In healthcare and commerce I spotted repetitive tasks and solved them with Python.',
        detail: 'Sanatorio Delta, Sanatorio Centro and Repuestos JL. A bank-statement reader bot that replaces manual marking.',
        lede: 'Working with varied management systems in healthcare and commerce showed me how much time repetitive manual work takes, and confirmed that my contribution lies in automation with software and integrations.',
        positions: [
          {
            id: 'sanatorio-delta',
            dates: 'May 2024 - Feb 2025',
            role: 'Healthcare Administrator',
            org: 'Sanatorio Delta',
            teaser: 'Admissions, scheduling, oncology intake, and cashier with the Algoritmo system and national fee schedule.',
            description: 'General admissions, scheduling, oncology admissions, laboratory reception, and cashier with the Algoritmo system and the national health fee schedule.',
            transferableCompetency: 'Medical auditing, operational tolerance under heavy patient volume, and systems optimization.'
          },
          {
            id: 'aurea-med',
            dates: 'Feb 2025 - Apr 2025',
            role: 'Healthcare Administrator',
            org: 'Sanatorio Centro (Aurea Med S.A.)',
            teaser: 'Patient management, scheduling, and billing with DATATECH under strict regulatory compliance.',
            description: 'Continuity in high-demand sanatoriums: patient management, scheduling, and billing with DATATECH, document control, and strict regulatory compliance.',
            transferableCompetency: 'Healthcare administrative auditing, regulatory precision, and patient management workflows.'
          },
          {
            id: 'repuestos-jl',
            dates: 'Jul 2025 - Oct 2025',
            role: 'Accounting and Logistics Administrator',
            org: 'Repuestos JL SRL',
            teaser: 'Merchandise dispatch, inventory, invoicing, and collections.',
            description: 'Merchandise dispatch, inventory, invoicing, and collections. Built in Python a reader for bank statement PDFs from different banks that detects the two VAT types and adds up each transaction separately, replacing manual marking.',
            transferableCompetency: 'Automating administrative bottlenecks with Python code and proactive process optimization.'
          }
        ]
      },
      {
        beltKey: 'negro',
        years: 'Jun 2025 - Present',
        title: 'Software in production',
        line: 'Today I design, deploy and maintain my own systems, starting with NodoFit, born from a pilot with Satori Dojo.',
        closing: "In Taekwon-Do, the black belt isn't the finish line: it's the first rank of those who take the path seriously. I bring craft, the will to keep learning on a team and a clear work culture: respect, professionalism, punctuality, courtesy, willingness and a proactive attitude.",
        lede: 'Founded NodoSur, the brand and software factory under which I design, deploy, and maintain custom systems: NodoFit, an integral system with administrative and accounting management using ARCA fiscal APIs for gyms, trainers, dojos, and clubs with court bookings. It grew out of a pilot with Satori Dojo.',
        positions: [
          {
            id: 'nodosur',
            dates: 'Jun 2025 - Present',
            role: 'Founder and Developer',
            org: 'NodoSur',
            teaser: 'Bespoke software factory: self-managed Linux cloud, Docker, and CI/CD pipelines.',
            description: 'Bespoke software factory with self-managed cloud servers on Linux, Docker containers, and GitHub Actions CI/CD. In-house product: NodoFit (SaaS), born from a pilot with Satori Dojo.',
            transferableCompetency: 'Production software architecture, ability to deliver and sustain reliable systems, leadership, and ethical discipline.'
          }
        ]
      }
    ]
  },
  pt: {
    competencyLabel: 'Competência transferível chave:',
    stages: [
      {
        beltKey: 'blanco',
        years: '2011',
        title: 'Formação técnica',
        line: 'Ensino médio técnico em robótica e programação: minhas primeiras bases no mundo da tecnologia.',
        detail: 'Instituto Belgrano (ex Escola Técnica Nº 2060). Ali percebi que a lógica também se escreve.',
        lede: 'Formado no Instituto Belgrano (ex Escola Técnica Nº 2060) com habilitação em Robótica e Programação. Primeiros alicerces de hardware, circuitos e lógica de controle.',
        positions: [
          {
            id: 'secundario-belgrano',
            dates: '2011',
            role: 'Ensino Médio Técnico: Robótica e Programação',
            org: 'Instituto Belgrano (ex Escola Técnica Nº 2060)',
            teaser: 'Formação técnica inicial: projeto de circuitos, robótica educacional e primeiros algoritmos estruturados.',
            description: 'Formação técnica inicial: projeto de circuitos, robótica educacional e primeiros algoritmos estruturados.',
            transferableCompetency: 'Raciocínio lógico, estruturação técnica e resolução prática de problemas desde o hardware.'
          }
        ]
      },
      {
        beltKey: 'amarillo',
        years: '2012 - 2015',
        title: 'Vendas e atendimento ao cliente',
        line: 'Atendimento ao cliente e venda direta: aprendi a escutar antes de responder.',
        detail: 'Grido, Al Natural, Providus e AS MED. Ferramentas de diálogo, negociação presencial e comunicação persuasiva.',
        lede: 'Desenvolvi negociação direta, empatia com o cliente, capacidade de persuasão e compreensão da cadeia comercial no atendimento presencial do dia a dia.',
        positions: [
          {
            id: 'grido',
            dates: 'Jan 2012 - Jan 2013',
            role: 'Atendente e Operador de Caixa',
            org: 'Grido Helados',
            teaser: 'Vendas e atendimento em loja de alto fluxo com fechamento de caixa diário e alta rotação de clientes.',
            description: 'Meu primeiro emprego formal: atendimento em loja de alto fluxo, fechamento de caixa e alta rotação de clientes.',
            transferableCompetency: 'Responsabilidade financeira, agilidade de atendimento e empatia.'
          },
          {
            id: 'al-natural',
            dates: 'Fev 2013 - Abr 2013',
            role: 'Atendente Gastronômico',
            org: 'Al Natural',
            teaser: 'Atendimento ao público em restaurante de alimentação saudável e trabalho em equipe sob pressão.',
            description: 'Atendimento ao público em restaurante de alimentação saudável e trabalho em equipe sob pressão.',
            transferableCompetency: 'Coordenação operacional e equilíbrio em momentos de pico.'
          },
          {
            id: 'providus',
            dates: 'Mai 2013 - Jan 2014',
            role: 'Representante Comercial, Planos de Capitalização',
            org: 'Providus S.A.',
            teaser: 'Venda direta porta a porta de planos de capitalização e poupança, com acompanhamento comercial de carteira.',
            description: 'Venda direta porta a porta de planos de capitalização e poupança, com acompanhamento comercial de carteira.',
            transferableCompetency: 'Persuasão ética, disciplina diária e resiliência comercial.'
          },
          {
            id: 'as-med',
            dates: 'Mar 2015 - Set 2015',
            role: 'Representante Comercial, Serviços de Saúde',
            org: 'AS MED S.A.',
            teaser: 'Vendas presenciais porta a porta de planos de saúde e fechamento comercial direto.',
            description: 'Vendas presenciais porta a porta de planos de saúde e fechamento comercial direto.',
            transferableCompetency: 'Negociação direta, empatia com o cliente e comunicação interpessoal.'
          }
        ]
      },
      {
        beltKey: 'verde',
        years: '2015 - 2019',
        title: 'Administração pública',
        line: 'Alto volume diário de processos no ANSES sob normativa previdenciária e de seguridade social rigorosa.',
        detail: 'Em paralelo, treinava Taekwon-Do na ACJ Rosario, no turno da noite. Essa disciplina sustentou a responsabilidade de cada jornada.',
        lede: 'Formei-me na gestão de processos em massa, controle documental rigoroso e legislação vigente em matéria previdenciária e social.',
        positions: [
          {
            id: 'anses-contract',
            dates: 'Dez 2015 - Abr 2019',
            role: 'Administrativo Operacional (contratado)',
            org: 'ANSES',
            teaser: 'Administração massiva de processos, controle documental rigoroso e normativa previdenciária.',
            description: 'Primeira etapa no ANSES: processamento e validação de um alto volume diário de processos, atendimento ao público e suporte técnico de primeiro nível. Etapa encerrada por reestruturação de contratos do Estado.',
            transferableCompetency: 'Rigor documental, gestão de processos em massa e atendimento público regulado.'
          }
        ]
      },
      {
        beltKey: 'azul',
        years: '2019 - 2024',
        title: 'Reconversão profissional',
        line: 'Empreendi como fotógrafo e filmmaker, me formei em programação e o ANSES me convocou de novo.',
        detail: 'Cobri eventos de Santander, Federada Salud, ExpoAgro e Rooftop (ex-Madame). Usei a pandemia para me aprofundar em programação. O ANSES me convocou de novo e entrei no quadro permanente: coloquei em funcionamento postos de trabalho com o software da central de ajuda e desenvolvi um sistema próprio de métricas de processos.',
        lede: 'Diante da reestruturação estatal, empreendi de forma autônoma na área audiovisual corporativa e depois o ANSES me convocou de novo para o quadro permanente, com suporte técnico e gestão de dados.',
        positions: [
          {
            id: 'freelance-media',
            dates: 'Mar 2019 - Jan 2020',
            role: 'Fotógrafo e Produtor Audiovisual Freelance',
            org: 'Empreendimento próprio',
            teaser: 'Produção audiovisual e cobertura corporativa para clientes de primeira linha (Santander, Federada Salud, ExpoAgro).',
            description: 'Produção audiovisual e cobertura corporativa para clientes de primeira linha (Santander, Federada Salud, ExpoAgro). Aprofundamento autodidata intensivo em programação moderna durante a pandemia.',
            transferableCompetency: 'Autogestão, resiliência profissional e aprendizado técnico autodidata.'
          },
          {
            id: 'anses-permanent',
            dates: 'Dez 2020 - Mai 2024',
            role: 'Administrativo e Gestão de Dados (efetivo)',
            org: 'ANSES',
            teaser: 'Quadro permanente: postos de trabalho para a central de ajuda e um sistema próprio de métricas de processos.',
            description: 'Reconvocado após a etapa freelance, entrei no quadro permanente. Coloquei em funcionamento postos de trabalho e instalei o software exigido pela central de ajuda de Buenos Aires, desenvolvi um sistema próprio para visualizar métricas individuais de processos por mês e processei um alto volume diário de processos.',
            transferableCompetency: 'Resiliência sob alta demanda, suporte a servidores/redes e rigor regulatório.'
          }
        ]
      },
      {
        beltKey: 'rojo',
        years: '2024 - 2025',
        title: 'Automação de processos internos',
        line: 'Em saúde e comércio identifiquei tarefas repetitivas e as resolvi com Python.',
        detail: 'Sanatorio Delta, Sanatorio Centro e Repuestos JL. Bot leitor de extratos bancários que substitui a marcação manual.',
        lede: 'Trabalhar com sistemas de gestão heterogêneos em saúde e comércio mostrou quanto tempo a tarefa manual repetitiva consome e confirmou que minha contribuição está na automação com software e integrações.',
        positions: [
          {
            id: 'sanatorio-delta',
            dates: 'Mai 2024 - Fev 2025',
            role: 'Administrativo Hospitalar',
            org: 'Sanatorio Delta',
            teaser: 'Admissão, agendamentos, oncologia e caixa com o sistema Algoritmo e nomenclador nacional de saúde.',
            description: 'Admissão geral, agendamentos, admissão de oncologia, recepção de laboratórios e caixa com o sistema Algoritmo e nomenclador nacional de saúde.',
            transferableCompetency: 'Auditoria médica, tolerância à alta rotina hospitalar e otimização de rotinas.'
          },
          {
            id: 'aurea-med',
            dates: 'Fev 2025 - Abr 2025',
            role: 'Administrativo Hospitalar',
            org: 'Sanatorio Centro (Aurea Med S.A.)',
            teaser: 'Gestão de pacientes, agendamentos e faturamento com DATATECH sob estrito cumprimento normativo.',
            description: 'Continuidade em sanatórios de alta demanda: gestão de pacientes, agendamentos e faturamento com DATATECH, controle documental e estrito cumprimento normativo.',
            transferableCompetency: 'Auditoria administrativa médica, precisão regulatória e gestão de sistemas hospitalares.'
          },
          {
            id: 'repuestos-jl',
            dates: 'Jul 2025 - Out 2025',
            role: 'Administrativo Contábil e Logística',
            org: 'Repuestos JL SRL',
            teaser: 'Expedição de mercadorias, estoque, faturamento e cobranças.',
            description: 'Expedição de mercadorias, estoque, faturamento e cobranças. Desenvolvi em Python um leitor de extratos bancários em PDF de diferentes bancos que detecta os dois tipos de IVA e soma separadamente os valores de cada movimento, substituindo a marcação manual.',
            transferableCompetency: 'Eliminação de gargalos burocráticos com Python e iniciativa de melhoria contínua.'
          }
        ]
      },
      {
        beltKey: 'negro',
        years: 'Jun 2025 - Presente',
        title: 'Software em produção',
        line: 'Hoje projeto, implanto e sustento meus próprios sistemas, a começar pelo NodoFit, nascido de um projeto piloto com o Satori Dojo.',
        closing: 'No Taekwon-Do, a faixa preta não é a linha de chegada: é o primeiro grau de quem leva o caminho a sério. Chego com ofício, vontade de seguir aprendendo em equipe e uma cultura de trabalho clara: respeito, profissionalismo, pontualidade, cordialidade, disposição e atitude proativa.',
        lede: 'Fundei a NodoSur, a marca e software factory sob a qual projeto, implanto e mantenho sistemas próprios: NodoFit, um sistema integral com gestão administrativa e contábil integrando webservices da ARCA para academias, treinadores, dojos e clubes com reservas de quadras. A base foi um projeto piloto com o Satori Dojo.',
        positions: [
          {
            id: 'nodosur',
            dates: 'Jun 2025 - Presente',
            role: 'Fundador e Desenvolvedor',
            org: 'NodoSur',
            teaser: 'Software factory própria: cloud Linux autoadministrado, Docker e pipelines CI/CD.',
            description: 'Software factory com servidores Linux próprios, Docker e pipelines CI/CD com GitHub Actions. Produto próprio: NodoFit (SaaS), nascido de um projeto piloto com o Satori Dojo.',
            transferableCompetency: 'Arquitetura de software em produção, capacidade de entregar e sustentar sistemas confiáveis, liderança e ética.'
          }
        ]
      }
    ]
  }
};
