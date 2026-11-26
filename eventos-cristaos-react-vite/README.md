# Eventos Cristãos — Web Service REST + NoSQL (Firestore)

Aplicação web desenvolvida em **React + Vite + Tailwind CSS** integrada à **API REST Educacional da Technoworks** (`https://technoworks.com.br`), persistindo registros em **JSON** no banco de dados NoSQL **Cloud Firestore**.

## Como executar localmente

```bash
npm install
npm run dev
```

## Deploy na Vercel

1. Suba esta pasta para um repositório no GitHub.
2. Importe o repositório na [Vercel](https://vercel.com) (Framework Preset: **Vite**).
3. O arquivo `vercel.json` já garante o roteamento SPA (`/eventos`, `/calendario`, `/comparar`, `/evento/:id`, `/novo`, `/editar/:id`, `/fontes`).

## Arquitetura REST e Papel do ID no Firestore

- **Base URL:** `https://technoworks.com.br`
- **Coleção utilizada:** `/rest/{ra}` (`rest/3023101218/items/{id}` no Firestore), escolhida por permitir schema JSON flexível para todos os atributos do domínio (`titulo`, `tipo`, `inicio`, `fim`, `cidade`, `uf`, `organizador`, `preco`, `fonte`, `conferidoEm`, `descricao`).
- **Verbos HTTP implementados:**
  - `GET /rest/{ra}`: lista todos os documentos da coleção.
  - `GET /rest/{ra}/{id}`: consulta um documento específico pelo `id` gerado automaticamente pelo Firestore.
  - `POST /rest/{ra}`: cria um novo documento e retorna HTTP `201 Created` com o `id` gerado.
  - `PUT /rest/{ra}/{id}`: substitui completamente o documento identificado pelo `id`.
  - `PATCH /rest/{ra}/{id}`: atualiza parcialmente apenas os campos enviados (ex.: `{ "conferidoEm": "YYYY-MM-DD" }`).
  - `DELETE /rest/{ra}/{id}`: remove permanentemente o documento pelo `id`.
