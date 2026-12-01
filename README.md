# Nexus Pay — simulador visual

Interface financeira visual, mobile-first e exclusivamente fictícia. As operações alteram apenas os números salvos no armazenamento local deste navegador.

## O que dá para experimentar

- Dashboard com métricas, gráfico ilustrativo e indicadores cenográficos.
- Alterar o saldo fictício, o saldo bloqueado e a quantidade de vendas exibida.
- Registrar transferências fictícias. Cada nova transferência substitui o único recibo local, que mostra remetente Nexus Pay, destinatário e valor, com aviso de que não tem validade financeira.
- Criar compras inventadas e registrar saídas no saldo local.
- Gerar um texto inválido para pagamentos via “copia e cola”; ele não é um código Pix e não deve ser usado em aplicativos bancários.
- Cadastrar produtos com quantidade de vendas e lucro informados manualmente, editar/remover itens e consultar totais locais.
- Criar solicitações internas e alterar seus estados manualmente; o estado “Aprovado” não é uma decisão verificável de emissor.
- Visualizar o cartão Nexus Black/White e registrar um pedido local em análise. O limite de R$ 10.000.000, quando mostrado, é apenas solicitado, nunca aprovado ou emitido pelo app.
- Usar a marca anexada no app, no favicon e nos ícones Android gerados pelo fluxo existente do Capacitor.
- Alternar planos ilustrativos sem cobrança e alterar estados visuais de conexões, sem chamar APIs.
- Programar lembretes e configurar reservas e saques automáticos fictícios. Esses recursos funcionam enquanto a página estiver aberta; o navegador pode atrasá-los em segundo plano ou quando fechado.
- Pesquisar movimentações e exportar os dados locais como JSON.

## Aviso importante

Este projeto **não é banco, instituição de pagamento nem gateway**. Não movimenta dinheiro real, não processa Pix, cartões, cobranças ou saques, não se conecta a bancos e não envia notificações por servidor. Saldos, transferências, recibos, compras, reservas, vendas, produtos, aprovações e pedidos de cartão são dados locais; os indicadores começam zerados e valores informados manualmente não são validados por serviços externos. Eventos do simulador são identificados como fictícios. “Aprovado” é apenas um estado interno/manual, e uma solicitação de cartão não é enviada a um emissor. Aprovação, limite, emissão e uso financeiro dependem de análise verificável por uma instituição financeira. O recibo não comprova uma operação financeira.

Não use este protótipo para armazenar credenciais, tokens, dados bancários ou informações pessoais reais. Não está pronto para produção financeira.

## Executar localmente

Requer Node.js 20 ou mais recente.

```bash
npm ci
npm run dev
```

Para criar os arquivos estáticos da interface:

```bash
npm run build
```

A pasta `dist/` pode ser servida como um site estático. Não existe backend nesta versão.

## Releases

Ao enviar uma tag `v*`, o GitHub Actions cria uma pré-release com o pacote web estático `NexusPay-Web.zip` e um APK Android de depuração. O APK é apenas para Android e testes; não é um aplicativo iOS nem uma versão de produção.

## Android

O workflow prepara o projeto Capacitor e compila um APK de depuração. Para testar localmente, use Android Studio com Android SDK/JDK compatíveis:

```bash
npm ci
npx cap add android
npm run build
npx cap sync android
npx cap open android
```
