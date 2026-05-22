# React + TypeScript + Vite

## Guestbook email delivery

O formulário de `Livro de Visitas` agora envia um `POST` para `BASE_URL + api/guestbook`, e um serviço Node local faz o envio SMTP com as credenciais fora do frontend.

## Logs de presentes e Pix

Os cliques nas listas de presentes e as ações de Pix agora também podem ser registrados em PostgreSQL via PostgREST.

Documentação completa:

- [`docs/postgrest-event-logging.md`](docs/postgrest-event-logging.md)
- [`db/site_event_logging.sql`](db/site_event_logging.sql)

## Portainer

O caminho mais estável para o Portainer é usar uma imagem Docker pronta, em vez de depender de build do projeto dentro do stack.

Arquivos adicionados para isso:

- `Dockerfile`: gera uma imagem única com frontend buildado + API SMTP
- `docker-compose.portainer.yml`: stack pronto para colar no Portainer
- `.github/workflows/docker-publish.yml`: publica automaticamente a imagem no GHCR ao dar push na branch `main`

### Fluxo recomendado

1. Faça push do repositório para a branch `master` ou `main`
2. O GitHub Actions publica a imagem em `ghcr.io/lucasliz04/site_casamento:latest`
3. No Portainer, crie um Stack usando o conteúdo de `docker-compose.portainer.yml`
4. Defina as variáveis de ambiente do SMTP no próprio Stack
5. Opcionalmente, configure o webhook do Stack no secret `PORTAINER_WEBHOOK_URL` do GitHub para redeploy automático após cada push

### Variáveis do Stack

```env
APP_PORT=8080
GUESTBOOK_ALLOWED_ORIGINS=https://rafaela.lucasliz.com.br
GUESTBOOK_SMTP_HOST=seu-host-smtp
GUESTBOOK_SMTP_PORT=465
GUESTBOOK_SMTP_USER=seu-usuario-smtp
GUESTBOOK_SMTP_PASS=sua-senha-smtp
GUESTBOOK_SMTP_FROM=remetente@seudominio.com
GUESTBOOK_SMTP_TO=destinatario1@dominio.com,destinatario2@dominio.com
POSTGRES_DB=casamento
POSTGRES_USER=casamento_app
POSTGRES_PASSWORD=sua-senha-forte
```

### Observação

O `deploy.sh` continua útil para o deploy antigo por `scp`, mas não é o fluxo ideal quando o site estiver rodando pelo Portainer.

### Desenvolvimento

1. Inicie a API de email:

```bash
npm run dev:api
```

2. Em outro terminal, suba o frontend:

```bash
npm run dev
```

O arquivo `.env.guestbook` guarda a configuração local do SMTP e está ignorado pelo git.

### Produção

Sem Docker, o site estático continua sendo gerado em `dist/`. Além disso, o servidor precisa manter o processo `node server/guestbook-api.mjs` ativo e expor `/casamento/api/guestbook` para `http://127.0.0.1:8787/api/guestbook` via proxy reverso.

Exemplo de proxy Nginx:

```nginx
location /casamento/api/ {
    proxy_pass http://127.0.0.1:8787/api/;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
