import type { Lang } from '../i18n/ui';

export interface TkdPrinciple {
  key: 'courtesy' | 'integrity' | 'perseverance' | 'self-control' | 'indomitable-spirit';
  /** Hangul is not translated: it is the seal itself. */
  hangul: string;
  name: string;
  line: string;
  /** How the tenet shows at work: its step while the belt ties on the landing. */
  work: string;
}

export interface PrinciplesContent {
  label: string;
  /** Opens the black belt section, above the five tenets. */
  entry: string;
  items: TkdPrinciple[];
}

export const principlesData: Record<Lang, PrinciplesContent> = {
  es: {
    label: 'PRINCIPIOS DEL TAEKWON-DO',
    entry: 'El cinturón negro no es saberlo todo. Es resolver, aprender lo que falta y responder por el resultado.',
    items: [
      {
        key: 'courtesy',
        hangul: '예의',
        name: 'Cortesía',
        line: 'Empatía y escucha activa: dialogar de igual a igual con directivos, personal operativo y usuarios antes de escribir una línea de código.',
        work: 'Antes de proponer, escucho. Quien hace la tarea todos los días conoce detalles que no figuran en ninguna planilla, y de ahí sale una solución que se usa.'
      },
      {
        key: 'integrity',
        hangul: '염치',
        name: 'Integridad',
        line: 'Transparencia técnica sin atajos: solo presento sistemas que diseñé, probé y audité personalmente; código limpio con métricas reales.',
        work: 'Informo con claridad qué está listo, qué está probado y qué falta. Así se puede confiar en lo que digo y decidir a tiempo.'
      },
      {
        key: 'perseverance',
        hangul: '인내',
        name: 'Perseverancia',
        line: 'Constancia ante problemas complejos: la paciencia técnica para depurar fallas silenciosas, optimizar consultas y culminar cada entrega.',
        work: 'Cuando la respuesta no está a la vista, divido el problema, descarto causas una por una y sigo hasta cerrarlo.'
      },
      {
        key: 'self-control',
        hangul: '극기',
        name: 'Autocontrol',
        line: 'Criterio humano y sobriedad: no sobreingenierizar por impulso ni automatizar a ciegas; mantener al profesional en el loop en procesos críticos.',
        work: 'Ante una urgencia, primero ordeno qué falló, a quién afecta y qué se puede resolver en el momento. Con calma y de a una cosa por vez.'
      },
      {
        key: 'indomitable-spirit',
        hangul: '백절불굴',
        name: 'Espíritu indomable',
        line: 'Templanza bajo presión: calma para responder ante caídas de servicio o plazos exigentes, convirtiendo cada fricción en un sistema más robusto.',
        work: 'Pasé de la administración pública al software, aprendí una profesión nueva y hoy entiendo tanto el trámite como el sistema.'
      }
    ]
  },
  en: {
    label: 'TAEKWON-DO TENETS',
    entry: 'A black belt is not knowing everything. It is solving, learning what is missing and answering for the result.',
    items: [
      {
        key: 'courtesy',
        hangul: '예의',
        name: 'Courtesy',
        line: 'Operational empathy: engaging as an equal with directors, frontline staff, and users to understand real friction before writing code.',
        work: 'Before proposing, I listen. Whoever does the task every day knows details that no spreadsheet holds, and that is where a solution people use comes from.'
      },
      {
        key: 'integrity',
        hangul: '염치',
        name: 'Integrity',
        line: 'Technical transparency without shortcuts: I only claim systems I personally engineered and audited; clean code with verified metrics.',
        work: 'I say clearly what is ready, what is tested and what is missing. That way people can trust what I tell them and decide in time.'
      },
      {
        key: 'perseverance',
        hangul: '인내',
        name: 'Perseverance',
        line: 'Tenacity through complex problems: the patience to debug silent issues, optimize bottlenecks, and complete each stage of technical growth.',
        work: 'When the answer is not in sight, I split the problem, rule out causes one by one and keep going until it is closed.'
      },
      {
        key: 'self-control',
        hangul: '극기',
        name: 'Self-control',
        line: 'Engineering restraint: avoiding impulsive over-engineering and blind automation; keeping human validation in the loop for critical workflows.',
        work: 'In an emergency I first sort out what failed, who it affects and what can be solved right away. Calmly, one thing at a time.'
      },
      {
        key: 'indomitable-spirit',
        hangul: '백절불굴',
        name: 'Indomitable spirit',
        line: 'Poise under pressure: composure when resolving service outages or meeting strict deadlines, transforming friction into resilient systems.',
        work: 'I moved from public administration to software, learned a new profession and today I understand both the paperwork and the system.'
      }
    ]
  },
  pt: {
    label: 'PRINCÍPIOS DO TAEKWON-DO',
    entry: 'A faixa preta não é saber tudo. É resolver, aprender o que falta e responder pelo resultado.',
    items: [
      {
        key: 'courtesy',
        hangul: '예의',
        name: 'Cortesia',
        line: 'Empatia operacional: dialogar de igual para igual com diretores, equipes de campo e usuários para entender problemas antes de codificar.',
        work: 'Antes de propor, escuto. Quem faz a tarefa todos os dias conhece detalhes que não estão em nenhuma planilha, e é daí que sai uma solução que se usa.'
      },
      {
        key: 'integrity',
        hangul: '염치',
        name: 'Integridade',
        line: 'Transparência técnica sem atalhos: só apresento sistemas que projetei, testei e auditei pessoalmente; código limpo com métricas reais.',
        work: 'Informo com clareza o que está pronto, o que foi testado e o que falta. Assim dá para confiar no que digo e decidir a tempo.'
      },
      {
        key: 'perseverance',
        hangul: '인내',
        name: 'Perseverança',
        line: 'Constância em desafios complexos: a paciência técnica para depurar falhas silenciosas, otimizar consultas e concluir cada etapa de evolução.',
        work: 'Quando a resposta não está à vista, divido o problema, descarto causas uma a uma e sigo até resolver.'
      },
      {
        key: 'self-control',
        hangul: '극기',
        name: 'Autocontrole',
        line: 'Sobriedade técnica: evitar superdimensionar por impulso ou automatizar às cegas; manter validação humana em fluxos operacionais críticos.',
        work: 'Numa urgência, primeiro organizo o que falhou, quem é afetado e o que se pode resolver na hora. Com calma e uma coisa de cada vez.'
      },
      {
        key: 'indomitable-spirit',
        hangul: '백절불굴',
        name: 'Espírito indomável',
        line: 'Firmeza sob pressão: serenidade diante de incidentes ou prazos exigentes, transformando cada atrito em um sistema mais resiliente.',
        work: 'Passei da administração pública para o software, aprendi uma profissão nova e hoje entendo tanto o trâmite quanto o sistema.'
      }
    ]
  }
};
