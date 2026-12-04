# Guia rápido para apresentar o projeto

## O que cada página mostra

- `index.html`: página inicial e acesso às outras páginas.
- `sobre.html`: missão do Instituto Acervo e o que a ONG realiza.
- `projetos.html`: Acervo Literário, Projeto Capacitar e Acervo na Comunidade.
- `impacto.html`: estimativas acadêmicas do alcance esperado. Os números não são resultados oficiais medidos.
- `participar.html`: passos para demonstrar interesse.
- `duvidas.html`: respostas às perguntas frequentes.
- `contato.html`: endereço do ENIAC como referência acadêmica, com aviso de que não é a sede confirmada da ONG.
- `inscricao.html`: formulário com validação e gravação no MySQL local pelo XAMPP.

## Arquivos de código

- `style.css`: cores, tamanhos e organização visual de todas as páginas.
- `script.js`: menu do celular, acessibilidade, animação dos números, validação e envio do formulário.
- `api/config.php`: endereço e acesso local ao MySQL.
- `api/cursos.php`: procura os projetos na tabela Curso.
- `api/inscricoes.php`: valida os dados e grava candidato e inscrição.
- `database/schema.sql`: cria o banco, as tabelas e as opções de projeto.
- `database/schema.dbml`: desenho das tabelas e ligações.
- `database/upgrade-from-sprint2.sql`: ajuste único para quem já tinha importado o SQL antigo.

## Imagens

As ilustrações estão na pasta `assets/imagens`. São arquivos SVG criados para este site, então podem abrir no navegador ou num editor de imagens vetoriais.

## Como mostrar que os links e o banco funcionam

1. Deixe Apache e MySQL ligados no XAMPP.
2. Abra `http://localhost/projeto-sprint3/`.
3. Clique em cada item do menu e explique em uma frase o que aparece naquela página.
4. Abra Pré-cadastro, tente enviar vazio para mostrar a validação e depois use dados fictícios.
5. Depois da confirmação, abra `http://localhost/phpmyadmin`, escolha `instituto_acervo` e confira `Candidato` e `Inscricao`.

Não use dados pessoais reais no vídeo. Para mostrar o banco, grave o site aberto por `localhost`, não um arquivo que começa com `file:///`.
