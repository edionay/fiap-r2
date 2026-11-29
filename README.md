# Plataforma de Revenda de Veículos

API REST para gerenciamento de estoque, vendas e confirmação de pagamentos de uma plataforma de revenda de veículos.

Projeto desenvolvido para o **Tech Challenge (Fase 2)** da pós-graduação em **Software Architecture (SOAT)** da **FIAP**.

---

## Funcionalidades

- Cadastro e edição de veículos (`marca`, `modelo`, `anoFabricacao`, `cor`, `precoAnunciado`).
- Listagem de veículos por situação (`DISPONIVEL`, `RESERVADO`, `VENDIDO`), ordenados por preço crescente.
- Reserva de veículo (passo inicial da venda) associando CPF do comprador, data da transação e geração de código de pagamento.
- Recebimento de webhook de pagamento (`efetuado` ou `cancelado`) com atualização automática da situação do pagamento e do veículo.
- Documentação OpenAPI 3 e interface Swagger UI geradas a partir dos controllers via TSOA.
- Endpoints de verificação de saúde (`GET /health`) e prontidão (`GET /ready`) para uso em orquestradores.

## Tecnologias

- **Runtime e Linguagem:** Node.js 22, TypeScript (modo `strict`)
- **HTTP e Documentação:** Express 5, TSOA 6, Swagger UI
- **Banco de Dados:** MongoDB 7, Mongoose 8
- **Testes:** Vitest, Supertest, `mongodb-memory-server`
- **Infraestrutura:** Docker, Docker Compose, Kubernetes

---

## Arquitetura

O projeto segue os princípios da **Clean Architecture**, separando regras de negócio de detalhes de infraestrutura (HTTP, banco de dados e frameworks). As dependências apontam sempre para o centro: a camada de domínio não conhece banco de dados, Express ou TSOA.

```mermaid
flowchart TB
    subgraph Config ["src/config (Composition Root)"]
        Server["server.ts / composicao-dependencias.ts / fabrica-de-controllers.ts"]
    end

    subgraph Adapters ["src/adapters"]
        direction LR
        Inbound["inbound/http<br/>Controllers TSOA, Express, Tratador de Erros"]
        Outbound["outbound/mongo<br/>Repositórios Mongoose, Relógio, UUID, Saúde"]
    end

    subgraph Application ["src/application"]
        UseCases["Casos de Uso<br/>CadastrarVeiculo, EditarVeiculo, ListarVeiculos,<br/>RegistrarVenda, ProcessarWebhookPagamento, Saúde"]
        Ports["Ports (Interfaces)"]
    end

    subgraph Domain ["src/domain"]
        Entities["Entidades e Value Objects<br/>Veiculo, Venda, Pagamento, Cpf, Preco,<br/>AnoFabricacao, IdentificadorVeiculo, CodigoPagamento"]
    end

    Server --> Inbound
    Server --> Outbound
    Server --> UseCases
    Inbound --> UseCases
    Outbound -. implementa .-> Ports
    UseCases --> Ports
    UseCases --> Entities
```

### Organização das camadas

- **`src/domain`**: Entidades, Value Objects e regras de validação do negócio (CPF, formato de preço em centavos, range de ano de fabricação, transições de estado). Sem dependências externas.
- **`src/application`**: Casos de uso e interfaces (`ports`) que definem os contratos de persistência, relógio e geração de identificadores.
- **`src/adapters`**:
  - `inbound/http`: Controllers anotados com TSOA, middlewares de tratamento de erros e conversão monetária HTTP.
  - `outbound`: Implementações concretas dos repositórios em MongoDB/Mongoose, relógio do sistema e gerador de UUID.
- **`src/config`**: Leitura de variáveis de ambiente, fábrica IoC para o TSOA, composição de dependências e ciclo de vida do servidor HTTP (com *graceful shutdown*).

---

## Endpoints

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/veiculos` | Cadastra um novo veículo |
| `PATCH` | `/veiculos/{veiculoId}` | Edita dados de um veículo existente |
| `GET` | `/veiculos` | Lista veículos ordenados pelo menor preço (filtro opcional `?situacao=DISPONIVEL\|RESERVADO\|VENDIDO`) |
| `POST` | `/veiculos/{veiculoId}/reservas` | Reserva um veículo e gera o código de pagamento (passo inicial da venda) |
| `POST` | `/pagamentos/webhook` | Processa notificação de pagamento (`efetuado` ou `cancelado`) |
| `GET` | `/health` | Verifica se o processo HTTP está ativo (*liveness*) |
| `GET` | `/ready` | Verifica se a API e a conexão com o MongoDB estão operacionais (*readiness*) |
| `GET` | `/docs` | Interface Swagger UI |
| `GET` | `/openapi.json` | Especificação OpenAPI 3 em JSON |

### Fluxo de venda

A venda ocorre em duas etapas:

1. **Reserva (`POST /veiculos/{veiculoId}/reservas`):** recebe o `cpfComprador` (e opcionalmente `vendidoEm`), altera a situação do veículo para `RESERVADO` e cria um pagamento `PENDENTE`, retornando o `codigoPagamento`.
2. **Confirmação (`POST /pagamentos/webhook`):** recebe `codigoPagamento` e `status`. Com `efetuado`, o pagamento passa para `EFETUADO` e o veículo para `VENDIDO`; com `cancelado`, o pagamento passa para `CANCELADO` e o veículo retorna para `DISPONIVEL`.

---

## Como Executar

### 1. Usando Docker Compose

Sobe a API e o banco MongoDB juntos na mesma rede:

```bash
docker compose up
```

A API estará acessível em `http://localhost:3000` e o Swagger em `http://localhost:3000/docs`.

Para parar e remover os containers (liberando a porta `3000` antes de subir no Kubernetes):

```bash
docker compose down
```

### 2. Localmente (sem container da API)

Pré-requisitos: Node.js 22+ e uma instância do MongoDB em execução na porta `27017`.

1. Se não tiver o MongoDB instalado localmente, você pode subir apenas o banco via Docker Compose:

```bash
docker compose up mongodb -d
```

2. Configure as variáveis de ambiente e instale as dependências:

```bash
cp .env.example .env
npm install
```

3. Inicie a aplicação em modo de desenvolvimento (*watch*):

```bash
npm run dev
```

Ou gere o build e execute em modo de produção local:

```bash
npm run build
npm start
```

A API estará disponível em `http://localhost:3000` e o Swagger em `http://localhost:3000/docs`.

Variáveis disponíveis no `.env`:

- `PORT`: porta do servidor HTTP (padrão: `3000`)
- `MONGODB_URI`: string de conexão do MongoDB (padrão: `mongodb://localhost:27017/revenda-veiculos`)

---

## Testes

Os testes estão divididos entre unitários (isolados com mocks) e integração (subindo a aplicação Express real via Supertest contra uma instância do `mongodb-memory-server`):

```bash
# Apenas testes unitários
npm run test:unit

# Apenas testes de integração
npm run test:integration

# Toda a suíte
npm test
```

Para checagem de tipos e geração de rotas/spec TSOA:

```bash
npm run typecheck
npm run build
```

---

## Deploy no Kubernetes

Os manifestos ficam no diretório `k8s/` e incluem `ConfigMap`, `Secret`, `Deployment` e `Service` da API (com *liveness* em `/health` e *readiness* em `/ready`), além de um `Deployment` e `Service` para o MongoDB.

1. Gere a imagem Docker localmente:

```bash
docker build -t api-revenda-veiculos:latest .
```

2. Aplique os manifestos no cluster:

```bash
kubectl apply -f k8s/
```

3. Acompanhe os pods até ficarem prontos:

```bash
kubectl get pods -w
```

4. Verifique o serviço exposto (LoadBalancer na porta `3000`) e acesse a API em `http://localhost:3000/docs`:

```bash
kubectl get services
```

5. Para remover os recursos do cluster:

```bash
kubectl delete -f k8s/
```
