# @andregutierrez/core-api-client

Factory de HTTP client minimalista para apps que consomem APIs REST com
autenticação Bearer + refresh token.

## Features

- `createHttpClient({ baseUrl, auth, refreshEndpoint })` — instancia um cliente isolado
- Refresh-token automático no 401 (com dedupe de chamadas concorrentes)
- `ApiError` com `status`, `traceId` e `payload` parseado do response
- Helper `qs()` para query strings (skipa null/undefined, expande arrays)
- `createLocalStorageAuth({ tokenKey, refreshKey, userKey, onLogout })` para storage
  default em `localStorage`, ou implemente `AuthStorage` próprio para outras estratégias

## Instalação

```sh
pnpm add @andregutierrez/core-api-client
```

## Uso

```ts
import { createHttpClient, createLocalStorageAuth } from '@andregutierrez/core-api-client'

const auth = createLocalStorageAuth({
  tokenKey: 'app:token',
  refreshKey: 'app:refresh',
  userKey: 'app:user',
  onLogout: () => window.dispatchEvent(new CustomEvent('auth:logout')),
})

const { api, qs, ApiError } = createHttpClient({
  baseUrl: '/v1',
  auth,
  refreshEndpoint: '/v1/auth/refresh',
})

// Uso típico
const users = await api<User[]>('/users' + qs({ page: 1, limit: 20 }))
```

## Auth anônima

Para chamadas que não devem incluir Authorization (login, register):

```ts
await api('/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password }),
  anonymous: true,
})
```
