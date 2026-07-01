# Rose Study

Rose Study é uma aplicação web desenvolvida para auxiliar estudantes na organização dos estudos. O sistema permite cadastrar matérias, registrar sessões de estudo, controlar tarefas e acompanhar o progresso através de um dashboard simples e intuitivo.

## Objetivo

O projeto foi desenvolvido com foco em oferecer uma interface limpa e de fácil utilização para gerenciamento da rotina de estudos, utilizando apenas tecnologias web nativas.

## Funcionalidades

- Dashboard com resumo dos estudos
- Cadastro de matérias
- Registro de sessões de estudo
- Controle de tarefas
- Acompanhamento da meta diária de estudos
- Estatísticas de tempo estudado
- Armazenamento local utilizando LocalStorage
- Interface responsiva

## Tecnologias Utilizadas

- HTML5
- CSS3
- JavaScript (ES Modules)
- LocalStorage

## Estrutura do Projeto

```text
Rose-Study/
│
├── css/
│   └── style.css
│
├── js/
│   ├── pages/
│   │   ├── dashboard.js
│   │   ├── estudar.js
│   │   ├── materias.js
│   │   ├── sessoes.js
│   │   └── tarefas.js
│   │
│   ├── db.js
│   ├── helpers.js
│   ├── main.js
│   ├── router.js
│   └── tree.js
│
├── index.html
└── README.md
```

## Como Executar

### Opção 1 — Abrir diretamente

Basta abrir o arquivo `index.html` em um navegador moderno.

### Opção 2 — Utilizando o VS Code

1. Instale a extensão **Live Server**.
2. Abra a pasta do projeto.
3. Clique em **Go Live**.

A aplicação será iniciada automaticamente no navegador.

## Funcionamento

O sistema é dividido em cinco módulos principais:

### Dashboard

Exibe um resumo geral dos estudos, incluindo:

- Tempo estudado no dia
- Tempo total registrado
- Quantidade de matérias
- Progresso da meta diária
- Últimas sessões
- Próximas tarefas

### Matérias

Permite:

- Criar novas matérias
- Definir uma cor para cada disciplina
- Visualizar tempo estudado por matéria
- Quantidade de sessões registradas

### Sessões

Responsável pelo registro dos períodos de estudo contendo:

- Matéria
- Conteúdo estudado
- Duração
- Data

### Tarefas

Permite organizar atividades através de:

- Cadastro de tarefas
- Associação com uma matéria
- Definição de prioridade
- Controle de conclusão
- Exclusão de tarefas

### Estudar

Área destinada ao acompanhamento das sessões de estudo.

## Persistência de Dados

Todos os dados são armazenados no navegador utilizando **LocalStorage**, permitindo que as informações permaneçam salvas mesmo após fechar a aplicação.

## Arquitetura

O projeto utiliza uma arquitetura modular baseada em ES Modules.

Cada responsabilidade foi separada em módulos específicos:

- **main.js** — Inicialização da aplicação
- **router.js** — Navegação entre páginas
- **db.js** — Persistência dos dados
- **helpers.js** — Funções auxiliares
- **pages/** — Componentes responsáveis por cada tela

Essa organização facilita manutenção, escalabilidade e reutilização de código.

## Possíveis Melhorias

- Sistema de autenticação
- Banco de dados real
- API REST
- Cronômetro de estudos (Pomodoro)
- Gráficos de desempenho
- Calendário acadêmico
- Exportação de dados
- Tema escuro
- Pesquisa e filtros
- Backup em nuvem

## Autor

Desenvolvido por **Murilo Thomé**.

---

Projeto desenvolvido para fins acadêmicos e de aprendizado.
