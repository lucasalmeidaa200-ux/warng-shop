# 👕 WarnG Shop — Loja virtual de roupas

Loja online responsiva de roupas esportivas, feita só com **HTML, CSS e JavaScript puro** (sem frameworks). Projeto de portfólio de front-end que cobre o caminho completo de uma compra: **login ou cadastro → catálogo → carrinho → pagamento → confirmação do pedido**.

<p align="center">
  <img src="docs/screenshots/1-login.png" width="48%" alt="Tela de login e cadastro">
  <img src="docs/screenshots/2-catalogo-desktop.png" width="48%" alt="Catálogo masculino no computador">
</p>
<p align="center">
  <img src="docs/screenshots/3-catalogo-mobile.png" width="240" alt="Catálogo no celular">
</p>

> Projeto de estudo: contas, e-mails e pagamentos são **simulados** e ficam apenas no navegador (`localStorage`). Nenhum dado real é enviado ou cobrado.

## Funcionalidades

**Conta**
- Login, cadastro e "esqueci a senha" na mesma tela, com abas
- Botões de login com Google e iCloud (simulados)
- Cadastro com validação de CPF, endereço preenchido automaticamente pelo CEP e regras de senha exibidas em tempo real
- Opção de **comprar sem cadastro**, informando apenas nome, e-mail e telefone

**Catálogo** (Masculino, Feminino e Infantil)
- Menu de cada seção com setinha para abrir só um tipo de peça (camisetas, calças, regatas, casacos, bermudas e meias)
- Quatro modelos por fileira, com cor e material
- Filtros por faixa de preço, valor máximo que o cliente quer pagar, cores, material (algodão, poliéster etc.) e disponibilidade
- Janela de escolha de tamanho (PP a GG) e quantidade, com "adicionar ao carrinho" ou "comprar agora"

**Compra**
- Carrinho lateral, com opção de esvaziar com confirmação
- Frete pelos Correios: **PAC** (R$ 19,90, grátis acima de R$ 299) ou **SEDEX** (R$ 34,90)
- Pagamento por **PIX**, cartão de **crédito**, **débito**, crédito **parcelado** sem juros e **boleto**
- Revisão dos dados antes de pagar e tela de pedido concluído com código, previsão de entrega e status (PIX e boleto aparecem como pendentes)

**Extras**
- Botão flutuante de **WhatsApp** para pedir ajuda
- Aviso de loja fechada em feriados e no recesso de fim de ano
- Tema claro e escuro automático, seguindo o sistema do usuário
- Acessibilidade: foco visível, rótulos nos campos, áreas de toque de 44 px e respeito a "reduzir movimento"

## Tabela de preços (por tamanho)

| Peça | PP | P | M | G | GG |
|---|---|---|---|---|---|
| Camiseta / blusa | R$ 40 | R$ 50 | R$ 60 | R$ 60 | R$ 70 |
| Calça | R$ 80 | R$ 100 | R$ 100 | R$ 100 | R$ 120 |
| Regata | R$ 30 | R$ 45 | R$ 45 | R$ 55 | R$ 60 |
| Casaco | R$ 90 | R$ 120 | R$ 130 | R$ 150 | R$ 150 |
| Bermuda | R$ 50 | R$ 70 | R$ 80 | R$ 100 | R$ 100 |
| Meia | R$ 15 | R$ 15 | R$ 15 | R$ 15 | R$ 15 |

## Tecnologias

- HTML5, CSS3 (variáveis, grid, flexbox, `light-dark()`) e JavaScript (ES6+)
- Fonte **Archivo** (Google Fonts) e ícones do **Font Awesome**
- API **ViaCEP** para buscar o endereço pelo CEP, com alguns CEPs locais de reserva se estiver sem internet
- Navegação entre telas por hash na URL (`#masculino`, `#pagamento`...), sem recarregar a página

## Estrutura

```
warng-shop/
├── index.html      # estrutura da página
├── css/style.css   # estilos
├── js/app.js       # telas, carrinho, filtros e pagamento
└── docs/           # imagens do README
```

## Como rodar

Não precisa instalar nada:

1. Baixe ou clone o repositório.
2. Abra a pasta no VS Code e use a extensão **Live Server** (clique direito em `index.html` > *Open with Live Server*), ou simplesmente abra o `index.html` no navegador.

É preciso ter internet para carregar as fontes, os ícones e a busca de CEP.

### Publicar de graça (GitHub Pages)

No repositório, vá em **Settings > Pages**, escolha a branch `main` e a pasta `/ (root)`. Em alguns minutos o site fica no ar em `https://SEU-USUARIO.github.io/warng-shop/`. Depois é só colocar esse link aqui no README.

## Próximos passos

- [ ] Back-end com banco de dados para contas e pedidos reais
- [ ] Integração com meio de pagamento
- [ ] Cálculo de frete real pela API dos Correios
- [ ] Fotos reais dos produtos no lugar das ilustrações
- [ ] Painel para cadastrar produtos e acompanhar pedidos

## Fluxo de trabalho

Cada novidade é feita em uma branch própria (`feature/nome-da-funcionalidade`) e entra na `main` por Pull Request. Mensagens de commit seguem o padrão `feat:`, `fix:` e `docs:`.
