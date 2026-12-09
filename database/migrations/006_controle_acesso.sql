BEGIN;

-- 1. Controle de perfis de acesso
ALTER TABLE enfermeiros
ADD COLUMN perfil VARCHAR(30);

UPDATE enfermeiros
SET perfil = CASE
    WHEN categoria = 'Técnico(a) de Enfermagem'
    THEN 'tecnico'
    ELSE 'enfermeiro'
END;

ALTER TABLE enfermeiros
ALTER COLUMN perfil SET NOT NULL;

ALTER TABLE enfermeiros
ADD CONSTRAINT chk_perfil_acesso
CHECK (perfil IN (
    'admin',
    'enfermeiro_chefe',
    'enfermeiro',
    'tecnico'
));

-- 2. Cadastro administrativo do TI
ALTER TABLE enfermeiros
ALTER COLUMN coren DROP NOT NULL,
ALTER COLUMN categoria DROP NOT NULL;

-- Preserva a obrigatoriedade do COREN para a enfermagem
ALTER TABLE enfermeiros
ADD CONSTRAINT chk_perfil_profissional
CHECK (
    (
        perfil = 'admin'
        AND coren IS NULL
        AND categoria IS NULL
    )
    OR
    (
        perfil IN ('enfermeiro', 'enfermeiro_chefe')
        AND coren IS NOT NULL
        AND BTRIM(coren) <> ''
        AND categoria IS NOT NULL
        AND categoria = 'Enfermeiro(a)'
    )
    OR
    (
        perfil = 'tecnico'
        AND coren IS NOT NULL
        AND BTRIM(coren) <> ''
        AND categoria IS NOT NULL
        AND categoria = 'Técnico(a) de Enfermagem'
    )
);

-- 3. Auditoria de cadastro
ALTER TABLE enfermeiros
ADD COLUMN cadastrado_por INTEGER
REFERENCES enfermeiros(id),
ADD COLUMN autorizado_por INTEGER
REFERENCES enfermeiros(id),
ADD COLUMN autorizado_em TIMESTAMP;

-- 4. Delegação de atividades
ALTER TABLE tarefas_cuidado
ADD COLUMN delegado_para INTEGER
REFERENCES enfermeiros(id),
ADD COLUMN delegado_por INTEGER
REFERENCES enfermeiros(id),
ADD COLUMN delegado_em TIMESTAMP,
ADD COLUMN concluido_por INTEGER
REFERENCES enfermeiros(id),
ADD COLUMN concluido_em TIMESTAMP;

-- 5. Índice para consulta de atividades delegadas
CREATE INDEX idx_tarefas_delegado
ON tarefas_cuidado(delegado_para);

COMMIT;