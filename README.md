# Nexus Pay — Demo

Uma demonstração visual mobile-first de um painel financeiro, inspirada em uma interface de fintech. Todas as operações são fictícias e os dados ficam somente no armazenamento local deste navegador.

## O que dá para experimentar

- Dashboard escuro com cartão claro de saldo, métricas, gráfico ilustrativo e indicadores de aprovação cenográficos.
- Alterar o saldo fictício, registrar transferências de teste e criar compras inventadas.
- Gerar um código de pagamento **falso** de “copia e cola” e simular sua saída do saldo local.
- Criar planos de demonstração e alternar qual aparece como atual, sem cobrança.
- Ativar conexões e cards de API apenas para visualizar estados de interface. Nenhuma API ou serviço externo é chamado.
- Programar lembretes por intervalo. Lembretes e saques automáticos simulados só rodam enquanto a página está aberta; o navegador pode atrasar notificações em segundo plano ou quando fechado.
- Organizar metas de reserva, aplicar uma regra local de reserva automática e configurar saques automáticos fictícios.
- Pesquisar movimentações e exportar os dados demonstrativos como JSON.

## Aviso importante

Este projeto **não é banco, instituição de pagamento nem gateway**. Não processa Pix, cartões, cobranças, saques ou dinheiro real; não se conecta a bancos e não envia notificações por servidor. O código de “copia e cola” é cenográfico e não deve ser usado em um aplicativo bancário. Estados, saldos e lembretes são apenas demonstrações locais e podem ser apagados pelo navegador.

Não use este protótipo para armazenar credenciais, tokens, dados bancários ou informações pessoais reais. Não está pronto para produção financeira.

## Executar localmente

Requer Node.js 20 ou mais recente.

```bash
npm ci
npm run dev
```

Para criar os arquivos estáticos da demonstração:

```bash
npm run build
```

A pasta `dist/` pode ser servida como um site estático. Não existe backend nesta versão.

## Releases

Ao enviar uma tag `v*`, o GitHub Actions cria uma pré-release de demonstração com o pacote web estático `NexusPay-Web-Demo.zip` e um APK Android de depuração. O APK é apenas para Android e testes; não é um aplicativo iOS nem uma versão de produção.

## Android

O workflow prepara o projeto Capacitor e compila um APK de depuração. Para testar localmente, use Android Studio com Android SDK/JDK compatíveis:

```bash
npm ci
npx cap add android
npm run build
npx cap sync android
npx cap open android
```
