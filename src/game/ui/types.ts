/** Função de inscrição em eventos que a UIScene limpa automaticamente ao sair. */
export type Listen = (event: string, fn: (...args: never[]) => void) => void;
