# Instituto Acervo — Projeto de Extensão Web Standard

Protótipo responsivo com páginas separadas para Início, Sobre, Projetos e cursos, Impacto, Como participar, Dúvidas, Contato e Pré-cadastro. O formulário usa PHP e MySQL quando aberto localmente pelo XAMPP. GitHub Pages não executa a API PHP.

## Abrir no XAMPP

1. Copie os arquivos para `C:\xampp\htdocs\projeto-sprint3`, incluindo `api`, `database` e `assets`.
2. No XAMPP Control Panel, inicie Apache e MySQL.
3. No phpMyAdmin, importe `database/schema.sql`. Se já tinha o banco antigo do Sprint 2, faça backup e rode `database/upgrade-from-sprint2.sql` uma vez.
4. Abra `http://localhost/projeto-sprint3/`. Não abra os HTMLs por duplo clique.
5. Teste o formulário em `http://localhost/projeto-sprint3/inscricao.html` com dados fictícios e confira `Candidato` e `Inscricao` no phpMyAdmin.

## Páginas

- `index.html`: início.
- `sobre.html`: missão e atividades do Instituto Acervo.
- `projetos.html`: Acervo Literário, Projeto Capacitar e Acervo na Comunidade.
- `impacto.html`: estimativas acadêmicas de alcance, como orientou o professor. São projeções, não resultados medidos.
- `participar.html`: passos para participar.
- `duvidas.html`: perguntas frequentes.
- `contato.html`: endereço e horário do ENIAC como referência acadêmica. O texto deixa claro que esse não é o endereço confirmado da ONG.
- `inscricao.html`: formulário que grava no MySQL local.

## Arquivos de código e imagens

- `style.css`: cores e aparência das páginas.
- `script.js`: menu, acessibilidade, animação das estimativas, validação e envio do formulário.
- `api/config.php`: acesso local ao MySQL do XAMPP.
- `api/cursos.php`: carrega as opções do banco.
- `api/inscricoes.php`: valida e grava candidato e inscrição.
- `database/schema.sql`: tabelas, relações e opções de projeto.
- `database/schema.dbml`: desenho das tabelas.
- `database/upgrade-from-sprint2.sql`: migração do esquema antigo.
- `assets/imagens`: ilustrações SVG usadas no site.
- `GUIA-DO-PROJETO.md`: o que cada página e arquivo faz e como demonstrar.

O formulário coleta CPF porque ele faz parte do esquema solicitado pelo grupo. Use apenas dados fictícios no vídeo. As cargas horárias não foram informadas, então ficam sem valor até confirmação.

## O que falta para entregar

- Gravar o vídeo de 3 a 5 minutos, apresentar os integrantes e demonstrar as páginas e o cadastro no XAMPP.
- Publicar o vídeo e incluir o link na entrega.
- As quantidades da página Impacto são metas estimadas para o trabalho, não resultados medidos.
- O endereço da faculdade está como referência acadêmica; não representa a sede da ONG.
- As inscrições do site público ainda não gravam no banco. Para isso, falta hospedar a API PHP e o MySQL num serviço próprio. Não exponha o MySQL local à internet.`n
