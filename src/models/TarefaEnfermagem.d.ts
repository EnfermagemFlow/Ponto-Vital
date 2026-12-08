export interface TarefaEnfermagemProps {
    id?: number;
    leito: string;
    descricao: string;
    horario_limite: string;
    concluida?: boolean;
    ala_id: number;
    prioridade?: string;
}
export declare class TarefaEnfermagem {
    readonly id?: number;
    leito: string;
    descricao: string;
    horario_limite: string;
    concluida: boolean;
    ala_id: number;
    prioridade: string;
    constructor(props: TarefaEnfermagemProps);
    concluir(): void;
    estaAtrasado(): boolean;
}
//# sourceMappingURL=TarefaEnfermagem.d.ts.map