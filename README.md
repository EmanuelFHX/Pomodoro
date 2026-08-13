<div align="center">

# 🍅 Pomodoro

### Aplicativo de produtividade para organizar ciclos de foco e descanso

Use sessões de foco, acompanhe estatísticas, defina metas e personalize seus ciclos em uma interface escura, moderna e responsiva.

<br>

[![Demo](https://img.shields.io/badge/🌐_Acessar_Demo-Pomodoro-E11D48?style=for-the-badge)](https://pomodoro-eta-coral.vercel.app/)

<br>

![Next.js](https://img.shields.io/badge/Next.js-000000?logo=next.js\&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?logo=react\&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript\&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss\&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Deploy-000000?logo=vercel\&logoColor=white)

</div>

---

## 📖 Sobre o projeto

O **Pomodoro** é uma aplicação web de produtividade desenvolvida para organizar períodos de concentração e descanso utilizando a técnica Pomodoro.

O aplicativo permite iniciar sessões de foco de **25 minutos**, alternar entre períodos de trabalho e descanso, acompanhar o ciclo atual e consultar informações sobre a produtividade ao longo do dia.

Além do timer principal, a aplicação possui áreas dedicadas a **estatísticas, histórico de sessões, metas de produtividade e configurações personalizadas**.

A interface foi desenvolvida com foco em uma experiência simples e elegante, utilizando um visual dark e layout responsivo para diferentes tamanhos de tela.

---

## 🌐 Demonstração

A aplicação está disponível online:

👉 **[Acessar Pomodoro](https://pomodoro-eta-coral.vercel.app/)**

---

## 📸 Screenshots

### 🍅 Timer

![Timer Pomodoro](./screenshots/pomodoro-20260813-092546/01-timer.png)

---

### 📊 Estatísticas

![Estatísticas](./screenshots/pomodoro-20260813-092546/02-estatisticas.png)

---

### 🕘 Histórico

![Histórico](./screenshots/pomodoro-20260813-092546/03-historico.png)

---

### 🎯 Metas

![Metas](./screenshots/pomodoro-20260813-092546/04-metas.png)

---

### ⚙️ Configurações

![Configurações](./screenshots/pomodoro-20260813-092546/05-configuracoes.png)

---

## ✨ Funcionalidades

### 🍅 Timer Pomodoro

O aplicativo possui os principais modos utilizados pela técnica Pomodoro:

* Foco
* Descanso

O usuário pode iniciar, pausar e acompanhar o tempo restante diretamente pela tela principal.

---

### 🔄 Ciclos de foco e descanso

Ao longo do uso, o aplicativo permite alternar entre períodos de concentração e descanso.

O fluxo principal funciona como:

```text id="pomodoro-cycle"
Foco
25:00
   │
   ▼
Sessão concluída
   │
   ▼
Descanso
05:00
   │
   ▼
Novo ciclo
```

---

### ⚙️ Duração personalizada

Os tempos utilizados nos ciclos podem ser configurados de acordo com a preferência do usuário.

Isso permite adaptar a técnica Pomodoro para diferentes rotinas de estudo ou trabalho.

---

### 📊 Estatísticas

O aplicativo registra informações relacionadas às sessões realizadas.

A área de estatísticas permite acompanhar indicadores de produtividade como:

* Sessões concluídas
* Tempo focado
* Progresso diário

---

### 🕘 Histórico de sessões

As sessões recentes podem ser consultadas através de uma área dedicada ao histórico.

Isso permite visualizar a atividade realizada ao longo do uso do aplicativo.

---

### 🎯 Metas de produtividade

O Pomodoro possui uma tela dedicada a metas, permitindo acompanhar objetivos relacionados à produtividade.

Esse recurso ajuda a transformar as sessões individuais em um acompanhamento mais amplo da rotina.

---

### ⌨️ Atalhos de teclado

A aplicação possui atalhos para facilitar o controle do timer sem depender exclusivamente do mouse.

---

### 💾 Persistência local

As configurações do aplicativo são mantidas no navegador.

Isso permite preservar preferências como duração dos ciclos mesmo após atualizar ou fechar a aplicação.

---

### 📱 Interface responsiva

O layout foi desenvolvido para funcionar em diferentes tamanhos de tela, incluindo:

* Desktop
* Tablets
* Smartphones

---

## 🛠️ Tecnologias

**Next.js, React, TypeScript, Tailwind CSS, LocalStorage, Vercel**

### Front-end

* Next.js
* React
* TypeScript
* Tailwind CSS

### Persistência

* LocalStorage

### Deploy

* Vercel

---

## 🧠 Como funciona

```text id="pomodoro-flow"
Usuário
   │
   ▼
Configura o Pomodoro
   │
   ├── Tempo de foco
   └── Tempo de descanso
   │
   ▼
Inicia sessão
   │
   ▼
Timer
   │
   ├── Iniciar
   ├── Pausar
   └── Concluir
   │
   ▼
Sessão registrada
   │
   ├── Estatísticas
   ├── Histórico
   └── Metas
   │
   ▼
Próximo ciclo
```

---

## 📂 Estrutura do projeto

```text id="pomodoro-structure"
Pomodoro/
│
├── app/
├── public/
├── screenshots/
│   └── pomodoro-20260813-092546/
│       ├── 01-timer.png
│       ├── 02-estatisticas.png
│       ├── 03-historico.png
│       ├── 04-metas.png
│       └── 05-configuracoes.png
│
├── tests/
├── next.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── eslint.config.mjs
├── postcss.config.mjs
└── README.md
```

---

## 🚀 Como executar localmente

### 1. Clone o repositório

```bash id="pomodoro-clone"
git clone https://github.com/EmanuelFHX/Pomodoro.git
```

### 2. Entre na pasta

```bash id="pomodoro-cd"
cd Pomodoro
```

### 3. Instale as dependências

```bash id="pomodoro-install"
npm install
```

### 4. Inicie o servidor de desenvolvimento

```bash id="pomodoro-dev"
npm run dev
```

### 5. Acesse no navegador

```text id="pomodoro-localhost"
http://localhost:3000
```

---

## 📦 Build

Para gerar uma build de produção:

```bash id="pomodoro-build"
npm run build
```

---

## 🎯 Objetivo

O objetivo do **Pomodoro** é oferecer uma ferramenta simples e agradável para organizar sessões de concentração e descanso.

A aplicação busca transformar o timer tradicional da técnica Pomodoro em uma experiência mais completa, incluindo acompanhamento de produtividade, histórico, metas e personalização dos ciclos.

---

## 🎯 Objetivos técnicos

O projeto também permite trabalhar conceitos como:

* Next.js
* React
* TypeScript
* Componentização
* Gerenciamento de estado
* Timers em JavaScript
* Manipulação de intervalos
* Persistência local
* Histórico de dados
* Estatísticas de produtividade
* Atalhos de teclado
* Design responsivo
* Tailwind CSS

---

## 🚀 Possíveis melhorias

* Descanso longo após múltiplos ciclos
* Sons personalizados
* Notificações do navegador
* Temas adicionais
* Tarefas vinculadas às sessões
* Estatísticas semanais e mensais
* Gráficos de produtividade
* Sequência de dias focados
* Sistema de conquistas
* Exportação de histórico
* Sincronização entre dispositivos
* Autenticação de usuários
* Transformação em PWA

---

## 📈 Status

O **Pomodoro** está funcional e disponível online.

O projeto pode continuar evoluindo com novos recursos voltados à produtividade e acompanhamento de sessões.

---

## 👨‍💻 Autor

**Emanuel Penna**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Emanuel%20Penna-0A66C2?logo=linkedin\&logoColor=white)](https://www.linkedin.com/in/emanuel-penna)

[![GitHub](https://img.shields.io/badge/GitHub-EmanuelFHX-181717?logo=github\&logoColor=white)](https://github.com/EmanuelFHX)

[![Portfólio](https://img.shields.io/badge/Portfólio-Emanuel%20Penna-6C63FF?logo=vercel\&logoColor=white)](https://portfolio-emanuel-penna.vercel.app/)
