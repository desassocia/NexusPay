# Nexus Pay

Carteira digital **de demonstração** para Android, com interface escura e verde neon.

## Recursos da versão inicial

- Saldo fictício com opção de ocultar.
- Adição e retirada de saldo de teste.
- Transferências simuladas entre nomes de usuários de teste.
- Histórico local de movimentações.
- Perfil com nome, usuário e foto.
- Painel administrativo demonstrativo.
- Exportação de comprovantes em texto, sempre identificados como **SIMULAÇÃO**.

## Aviso importante

Este projeto não é banco, instituição de pagamento ou gateway financeiro. Não processa PIX, cartões ou dinheiro real. Nesta versão, as movimentações são locais e não são sincronizadas entre aparelhos. O PIN administrativo padrão `1234` é apenas demonstrativo e não oferece segurança para produção.

## Executar a versão web

```bash
npm install
npm run dev
```

## Gerar build web

```bash
npm run build
```

## Android

O workflow do GitHub Actions prepara o projeto Android e compila um APK de depuração a cada atualização na branch `main`. O arquivo será disponibilizado na aba **Actions**, na execução correspondente, como artefato.

Para compilar localmente com Android Studio:

```bash
npm install
npx cap add android
npm run build
npx cap sync android
npx cap open android
```

O APK é um protótipo de testes, não um aplicativo financeiro real.
