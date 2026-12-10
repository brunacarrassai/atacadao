export type QuestId = 'primeiro_dia';

export interface ObjectiveDef {
  id: string;
  text: string;
  /** Quantidade necessária (padrão 1). */
  required?: number;
  /** Objetivos que precisam estar concluídos antes deste ficar disponível. */
  requires?: string[];
}

export interface QuestDef {
  id: QuestId;
  title: string;
  description: string;
  objectives: ObjectiveDef[];
  reward: { money: number };
}

export const QUESTS: Record<QuestId, QuestDef> = {
  primeiro_dia: {
    id: 'primeiro_dia',
    title: 'Primeiro dia de trabalho',
    description: 'O gerente pediu para abastecer algumas prateleiras. Anna vai te mostrar como funciona.',
    objectives: [
      { id: 'falar_anna', text: 'Conversar com Anna' },
      { id: 'receber_lista', text: 'Receber a lista de produtos', requires: ['falar_anna'] },
      { id: 'pegar_caixas', text: 'Encontrar as caixas no estoque', required: 3, requires: ['receber_lista'] },
      { id: 'levar_produtos', text: 'Levar os produtos até as prateleiras', requires: ['receber_lista'] },
      { id: 'abastecer', text: 'Abastecer as prateleiras', required: 3, requires: ['receber_lista'] },
      {
        id: 'voltar_anna',
        text: 'Voltar até Anna',
        requires: ['pegar_caixas', 'levar_produtos', 'abastecer'],
      },
    ],
    reward: { money: 50 },
  },
};
