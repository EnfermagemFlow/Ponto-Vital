-- Unicidade numérica do COREN
-- Impede números repetidos entre profissionais ativos,
-- independentemente da UF e da formatação.

BEGIN;

CREATE UNIQUE INDEX IF NOT EXISTS enfermeiros_coren_numero_unico
ON enfermeiros (
    regexp_replace(coren, '[^0-9]', '', 'g')
)
WHERE ativo = TRUE;

COMMIT;