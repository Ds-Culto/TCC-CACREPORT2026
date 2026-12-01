# CAC Report — versão gratuita do TCC

## O que foi atualizado
- Corrigido o logout automático que acontecia ao abrir o site.
- Denúncias agora exigem login e prova obrigatória.
- Opção de identidade protegida: o nome não aparece no painel, mas o UID fica registrado internamente.
- Nova área para avaliações, sugestões, elogios e relatos positivos.
- Painel administrativo para analisar denúncias e advertir, suspender ou bloquear contas.
- Regras do Firestore incluídas no arquivo `firestore.rules`.

## Serviços utilizados sem cobrança
Esta versão usa somente Firebase Authentication e Cloud Firestore no plano Spark. Não utiliza Cloud Storage nem Cloud Functions.

## Por que a prova funciona desta forma
O Cloud Storage exige ativação do plano Blaze. Para manter o projeto sem cartão e sem pagamento:
- imagens JPG, PNG e WEBP são compactadas no navegador e salvas no Firestore;
- vídeos, PDFs e documentos podem ser enviados por link externo HTTPS.

Esta solução é adequada para demonstração e para um projeto escolar pequeno. Não é indicada para armazenar muitos arquivos ou provas grandes em produção.

## Configuração necessária no Firebase
1. Em **Authentication > Sign-in method**, ative **E-mail/senha**.
2. Em **Firestore Database**, crie o banco de dados.
3. Abra a aba **Rules**, cole o conteúdo de `firestore.rules` e publique.
4. Cadastre uma conta normalmente pelo site.
5. No Firebase Authentication, copie o **UID** dessa conta.
6. No Firestore, crie a coleção `admins`.
7. Dentro dela, crie um documento com o ID igual ao UID do administrador.
8. Adicione o campo booleano `enabled` com valor `true`.
9. Entre no site com essa conta e abra `pages/admin.html`.

## Bloqueio por IP
O bloqueio real por IP não foi ativado nesta versão gratuita. Ele exige uma camada de back-end, como Cloud Functions, e pode bloquear pessoas inocentes conectadas ao mesmo Wi-Fi da escola. A versão atual prioriza bloqueio por conta, advertência e suspensão.

## Observação importante
Antes de colocar o site em uso real, revise as regras, a política de privacidade e o processo escolar de análise das denúncias com a professora ou responsável pelo projeto.
