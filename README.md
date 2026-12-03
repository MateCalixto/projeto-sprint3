# Instituto Acervo – Site institucional

Site acessível e responsivo feito com HTML, CSS e JavaScript puros.

## Executar
Abra `index.html` no navegador.

## Publicar no GitHub Pages
O site é estático. Em **Settings > Pages**, selecione a branch `main` e a pasta `/(root)`.

O pré-cadastro salva apenas no `localStorage` do navegador; para receber inscrições, é necessário integrar um backend ou serviço de formulários.

## Banco de dados (MySQL/MariaDB)

- [`database/schema.dbml`](database/schema.dbml): modelo para visualizar as tabelas e relações.
- [`database/schema.sql`](database/schema.sql): script para criar o banco `instituto_acervo` e as tabelas no XAMPP/phpMyAdmin.

No XAMPP, inicie o MySQL, abra o phpMyAdmin e importe `database/schema.sql`. Isso cria somente a estrutura do banco; o formulário do site ainda não envia inscrições para ele. Para conectar o site, será necessário um backend (por exemplo, PHP no XAMPP durante o desenvolvimento).

**Atenção:** o modelo inclui CPF, mas o formulário atual não pede esse dado. Ajustem modelo e formulário juntos antes de integrar; só coletem CPF se for realmente necessário.
