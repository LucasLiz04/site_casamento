# Logs de Presentes e Pix com PostgreSQL + PostgREST

## O que foi implementado

O frontend agora registra estes eventos:

- `pix_opened`: alguém abriu a página do Pix
- `pix_key_copied`: alguém copiou a chave Pix
- `pix_code_copied`: alguém copiou o código Pix completo
- `gift_list_opened`: alguém abriu uma lista de presentes

O site envia esses eventos para `POST /api/event-logs`.
O servidor Node do projeto recebe a chamada e encaminha para o PostgREST em `rpc/log_site_event`.

## Ordem recomendada no Portainer

1. Suba o stack com `postgres`, `postgrest` e `site-casamento` usando [`docker-compose.portainer.yml`](../docker-compose.portainer.yml).
2. Entre no container do PostgreSQL ou abra um cliente SQL apontando para ele.
3. Execute o SQL de criação em [`db/site_event_logging.sql`](../db/site_event_logging.sql).
4. Reinicie apenas o serviço `postgrest` para ele recarregar a função nova.
5. Abra o site e teste abrir `/casamento/pix`, copiar a chave Pix e abrir uma lista.

## Variáveis do stack

Além das variáveis já existentes do SMTP, defina:

```env
POSTGRES_DB=casamento
POSTGRES_USER=casamento_app
POSTGRES_PASSWORD=troque-esta-senha
```

Se você trocar `POSTGRES_USER`, ajuste também o `GRANT` final em [`db/site_event_logging.sql`](../db/site_event_logging.sql) para o mesmo usuário usado pelo PostgREST na conexão.

O `docker-compose.portainer.yml` já deixa o site apontando para:

```env
EVENT_LOG_POSTGREST_URL=http://postgrest:3000/rpc/log_site_event
```

## Como consultar os logs

```sql
select
  occurred_at,
  event_name,
  source,
  target_name,
  page_path,
  visitor_id,
  forwarded_for,
  referer,
  user_agent,
  metadata
from app_private.site_event_log
order by occurred_at desc
limit 100;
```

## Teste manual da API local do site

Depois do stack rodando, você pode testar pelo próprio site:

```bash
curl -i \
  -X POST http://SEU_HOST:8080/api/event-logs \
  -H 'Content-Type: application/json' \
  -d '{
    "eventName": "pix_opened",
    "source": "pix_page",
    "targetName": "pix_page",
    "pagePath": "/casamento/pix",
    "visitorId": "8c8b6ea5-3aa2-47f5-9a24-7d8956df0f20",
    "metadata": {}
  }'
```

Se tudo estiver certo, a resposta será `202 Accepted`.
