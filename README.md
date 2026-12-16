# Interview Grand AI

Assistente inteligente de estudos e preparação técnica em programação que adapta explicações, exemplos de código e feedbacks de acordo com o histórico e o nível de conhecimento de cada usuário.

Diferente de um chat comum sem memória, o sistema mantém um **perfil de aprendizado persistente** no PostgreSQL. A cada interação, a IA analisa a dúvida atual junto com os pontos fortes, pontos fracos e feedbacks anteriores do estudante para personalizar a resposta e atualizar seu progresso automaticamente.

---

## Principais Funcionalidades

- **Aprendizado Adaptativo Contínuo:** Armazena e atualiza dinamicamente o perfil técnico de cada usuário (ex.: _"forte em Node.js"_, _"fraco em funções"_).
- **Direcionamento por Palavras-Chave:** Detecta comandos específicos no prompt do usuário para moldar o formato da resposta:

| Palavra-chave | Comportamento da IA                                         |
| :------------ | :---------------------------------------------------------- |
| `explique`    | Fornece uma explicação teórica detalhada sobre o conceito.  |
| `codigo`      | Retorna exemplos práticos de código estruturados em JSON.   |
| `pratica`     | Apresenta aplicações do conceito em cenários do mundo real. |

- **Feedback Evolutivo:** Gera recomendações de melhoria baseadas no histórico de perguntas e nos feedbacks acumulados nas sessões anteriores.
- **Respostas Estruturadas em JSON:** Garante um contrato previsível entre a API do Gemini e o backend, separando a resposta ao usuário, o novo resumo de perfil e o feedback atualizado.
- **Autenticação Segura:** Registro e login com senhas criptografadas (`bcrypt`) e controle de sessão via `JWT` com expiração de 7 dias.

---

## Tecnologias Utilizadas

- **Runtime & Linguagem:** Node.js, TypeScript
- **Framework:** Fastify
- **Banco de Dados:** PostgreSQL (queries SQL nativas via `pg`)
- **Inteligência Artificial:** Google Gemini API (`gemini-3.5-flash-lite`) via Axios
- **Segurança & Autenticação:** JSON Web Token (`jsonwebtoken`) e `bcrypt`

---

## Fluxo de Funcionamento

1. **Autenticação:** O usuário cria uma conta (`register`) ou faz login (`login`) e recebe um token JWT contendo seu `user_id`.
2. **Consulta de Contexto:** Ao enviar uma pergunta para a rota de IA (`aiPost`), o servidor busca no PostgreSQL as colunas `learning_profile` e `feedback` vinculadas ao usuário autenticado.
3. **Processamento com IA:** O serviço `generateResponseWithSummary` envia o prompt atual, o perfil de aprendizado, o feedback anterior e as regras de palavras-chave para a API do Gemini.
4. **Atualização de Estado:** A IA devolve um JSON contendo `response`, `updatedProfileSummary` e `feedback`. O backend persiste os novos dados de aprendizado no banco e retorna a resposta ao cliente.

---
