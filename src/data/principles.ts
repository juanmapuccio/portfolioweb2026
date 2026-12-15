import type { Lang } from '../i18n/ui';

export interface TkdPrinciple {
  key: 'courtesy' | 'integrity' | 'perseverance' | 'self-control' | 'indomitable-spirit';
  /** Hangul is not translated: it is the seal itself. */
  hangul: string;
  name: string;
  /** How the tenet shows at work, as a concrete behavior: its step while the belt ties on the landing. */
  work: string;
  /** The sound effect of its manga panel: a workplace sound, one per tenet, never repeated on the page. */
  sfx: string;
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
        work: 'Escucho primero. Relevo el proceso con quienes lo operan (directivos, equipo y usuarios) antes de proponer una solución, para construir algo que se use.',
        sfx: '¡TOC TOC!'
      },
      {
        key: 'integrity',
        hangul: '염치',
        name: 'Integridad',
        work: 'Digo con claridad qué está listo, qué está probado y qué falta. Presento solo sistemas que diseñé y verifiqué, y aviso los riesgos a tiempo.',
        sfx: '¡TIC!'
      },
      {
        key: 'perseverance',
        hangul: '인내',
        name: 'Perseverancia',
        work: 'Ante un error difícil de reproducir o requisitos en conflicto, divido el problema, descarto causas una por una y sigo hasta resolverlo y dejarlo documentado.',
        sfx: '¡TAC-TAC-TAC!'
      },
      {
        key: 'self-control',
        hangul: '극기',
        name: 'Autocontrol',
        work: 'Ante una urgencia priorizo: qué falló, a quién afecta y qué se resuelve ahora. Elijo la solución más simple que funciona y dejo las decisiones críticas en manos de una persona.',
        sfx: '¡SHHH!'
      },
      {
        key: 'indomitable-spirit',
        hangul: '백절불굴',
        name: 'Espíritu indomable',
        work: 'Ante una caída de servicio o un plazo ajustado, mantengo el foco, restablezco el servicio y después corrijo la causa para que no se repita. Pasé de la administración pública al software, y hoy entiendo tanto el trámite como el sistema.',
        sfx: '¡BIP-BIP!'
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
        work: 'I listen first. I map the process with the people who run it (management, staff and users) before proposing a solution, so what I build actually gets used.',
        sfx: 'KNOCK KNOCK!'
      },
      {
        key: 'integrity',
        hangul: '염치',
        name: 'Integrity',
        work: 'I say clearly what is ready, what is tested and what is missing. I only present systems I designed and verified, and I flag risks early.',
        sfx: 'TICK!'
      },
      {
        key: 'perseverance',
        hangul: '인내',
        name: 'Perseverance',
        work: 'Facing a hard-to-reproduce bug or conflicting requirements, I break the problem down, rule out causes one by one and keep going until it is solved and documented.',
        sfx: 'TAP-TAP-TAP!'
      },
      {
        key: 'self-control',
        hangul: '극기',
        name: 'Self-control',
        work: 'Under urgency I prioritize: what failed, who it affects and what can be fixed now. I choose the simplest solution that works and leave critical decisions to a person.',
        sfx: 'SHHH!'
      },
      {
        key: 'indomitable-spirit',
        hangul: '백절불굴',
        name: 'Indomitable spirit',
        work: 'When a service goes down or a deadline tightens, I stay focused, restore service and then fix the root cause so it does not happen again. I moved from public administration to software, and today I understand both the process and the system.',
        sfx: 'BEEP-BEEP!'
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
        work: 'Primeiro escuto. Levanto o processo com quem o opera (gestores, equipe e usuários) antes de propor uma solução, para construir algo que realmente seja usado.',
        sfx: 'TOC TOC!'
      },
      {
        key: 'integrity',
        hangul: '염치',
        name: 'Integridade',
        work: 'Digo com clareza o que está pronto, o que foi testado e o que falta. Apresento só sistemas que projetei e verifiquei, e aviso os riscos a tempo.',
        sfx: 'TIC!'
      },
      {
        key: 'perseverance',
        hangul: '인내',
        name: 'Perseverança',
        work: 'Diante de um erro difícil de reproduzir ou de requisitos em conflito, divido o problema, descarto causas uma a uma e sigo até resolvê-lo e deixá-lo documentado.',
        sfx: 'TAC-TAC-TAC!'
      },
      {
        key: 'self-control',
        hangul: '극기',
        name: 'Autocontrole',
        work: 'Diante de uma urgência, priorizo: o que falhou, quem é afetado e o que se resolve agora. Escolho a solução mais simples que funciona e deixo as decisões críticas nas mãos de uma pessoa.',
        sfx: 'SHHH!'
      },
      {
        key: 'indomitable-spirit',
        hangul: '백절불굴',
        name: 'Espírito indomável',
        work: 'Diante de uma queda de serviço ou de um prazo apertado, mantenho o foco, restabeleço o serviço e depois corrijo a causa para que não se repita. Passei da administração pública ao software e hoje entendo tanto o processo quanto o sistema.',
        sfx: 'BIP-BIP!'
      }
    ]
  }
};
