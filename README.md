# Primeiro-Projeto-TS---FACE
Face partículas

## Deploy para Vercel

Instruções rápidas para subir este projeto no Vercel.

- Você já tem a pasta do site em `sketch2968186/`.
- Adicionei um arquivo `vercel.json` para apontar o root do site para essa pasta.

Deploy via Vercel CLI:

```bash
# instalar CLI se necessário
npm i -g vercel

# fazer login
vercel login

# rodar deploy interativo (siga prompts) ou deploy direto para produção
vercel          # deploy de desenvolvimento
vercel --prod   # deploy para produção
```

Alternativa: conecte o repositório no dashboard do Vercel e, nas configurações do projeto, defina o "Root Directory" como `sketch2968186` (se preferir não usar o `vercel.json`).

