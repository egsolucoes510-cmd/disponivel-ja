# Disponivel Ja

Plataforma web/PWA para conectar clientes e profissionais autonomos em todo o estado do Amapa.

Site publicado:

- https://disponivel-ja-ap.web.app

## O que e

O Disponivel Ja e uma plataforma de divulgacao e busca de profissionais autonomos. O sistema nao promete emprego, nao garante ganhos, nao emprega pessoas e nao participa do pagamento dos servicos combinados entre cliente e profissional.

A plataforma funciona pelo navegador e pode ser adicionada a tela inicial do celular como PWA, por isso nao precisa estar na Play Store ou App Store.

## Recursos principais

- Cadastro de cliente com e-mail, senha, WhatsApp, cidade, bairro e aceite dos termos.
- Cadastro de profissional com dados de servico, profissao, categoria, cidade, bairro e disponibilidade.
- Login por e-mail/senha e estrutura preparada para login Google via Firebase Authentication.
- Busca de profissionais por texto, cidade, categoria e disponibilidade.
- Mapa visual e estrutura de localizacao aproximada para encontrar profissionais proximos.
- Feed de oportunidades para clientes publicarem pedidos de servico em texto.
- Bloqueio de links e numeros de telefone no texto das publicacoes.
- Botao de WhatsApp separado para contato.
- Publicacoes com denuncia, excluir e marcar como resolvido.
- Painel administrativo com metricas, financeiro, denuncias, pagamentos pendentes e feed completo.
- Planos profissionais Pro e Premium.
- Planos de cliente Free, Pro e Premium.
- Termos de uso, politica de privacidade e regras de seguranca.
- Area publica de transparencia com responsavel, contato oficial e CNPJ/MEI em regularizacao.
- PWA instalavel no celular com manifest e service worker.

## Seguranca e privacidade

O projeto foi criado para reduzir risco de fraude:

- Nao solicita senha bancaria.
- Nao solicita codigo de verificacao de terceiros.
- Nao solicita dados financeiros do usuario.
- Nao recebe pagamento pelos servicos entre cliente e profissional.
- Dados pessoais do cliente ficam ocultos por padrao.
- WhatsApp e usado somente para contato autorizado.
- Publicacoes do feed nao aceitam links nem telefone no texto.
- Existe area de termos, privacidade e regras de seguranca.
- Existem regras de Firestore e Storage para restringir acesso aos dados.

Responsavel publico:

- Erenilson Gadelha do Carmo
- CPF: 041.***.***-17
- E-mail oficial: egsolucoesecomercioltda@gmail.com
- WhatsApp oficial: (96) 98123-6070
- CNPJ/MEI: em regularizacao

## Tecnologias

- HTML, CSS e JavaScript
- Firebase Hosting
- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- PWA com `manifest.webmanifest` e `sw.js`
- Leaflet para mapa visual

## Arquivos principais

- `index.html`: estrutura das telas.
- `styles.css`: layout responsivo e visual.
- `app.js`: regras do aplicativo, autenticacao, feed, planos, admin e Firebase.
- `sw.js`: service worker da PWA.
- `manifest.webmanifest`: configuracao de instalacao no celular.
- `firestore.rules`: regras de seguranca do banco.
- `storage.rules`: regras de seguranca do armazenamento.
- `firestore.indexes.json`: indices do Firestore.
- `documentacao-transparencia.html`: declaracao publica de transparencia do projeto.
- `assets/`: icones e imagens do app.

## Como rodar localmente

Abra a pasta do projeto em um servidor local simples e acesse pelo navegador.

Exemplo com Node.js:

```bash
npx serve .
```

Ou publique no Firebase Hosting:

```bash
firebase deploy --only hosting
```

## Observacao sobre Firebase

A chave `apiKey` presente no codigo front-end e uma configuracao publica normal de aplicativos web Firebase. A seguranca real nao depende de esconder essa chave, e sim das regras de Authentication, Firestore e Storage.

## Status

Projeto em MVP funcional, em fase inicial de divulgacao e validacao com usuarios reais do Amapa.
