--Normalização dos registros antigos.

BEGIN;

UPDATE internacoes
SET paciente = btrim(substring(leito FROM '(?i)^Leito[[:space:]]+[0-9]+[[:space:]]+-[[:space:]]+(.+)$')),
    leito = substring(leito FROM '(?i)^Leito[[:space:]]+([0-9]+)[[:space:]]+-')
WHERE NULLIF(btrim(paciente), '') IS NULL
  AND leito ~* '^Leito[[:space:]]+[0-9]+[[:space:]]+-[[:space:]]+[^[:space:]].*$';

UPDATE tarefas_cuidado
SET paciente = btrim(substring(leito FROM '(?i)^Leito[[:space:]]+[0-9]+[[:space:]]+-[[:space:]]+(.+)$')),
    leito = substring(leito FROM '(?i)^Leito[[:space:]]+([0-9]+)[[:space:]]+-')
WHERE NULLIF(btrim(paciente), '') IS NULL
  AND leito ~* '^Leito[[:space:]]+[0-9]+[[:space:]]+-[[:space:]]+[^[:space:]].*$';

COMMIT;