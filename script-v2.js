(function () {
  var root = document.documentElement;
  var $ = function (selector) { return document.querySelector(selector); };

  // aqui o menu abre no celular e fecha depois que a pessoa escolhe uma página
  var nav = $('#nav');
  var menuButton = $('.menu');
  if (nav && menuButton) {
    menuButton.addEventListener('click', function () {
      var aberto = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', aberto);
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // esses botões aumentam a letra ou ligam o alto contraste
  var tamanhoFonte = 100;
  document.querySelectorAll('[data-a]').forEach(function (botao) {
    botao.addEventListener('click', function () {
      var acao = botao.dataset.a;
      if (acao === 'plus') tamanhoFonte = Math.min(140, tamanhoFonte + 10);
      if (acao === 'minus') tamanhoFonte = Math.max(80, tamanhoFonte - 10);
      if (acao === 'contrast') {
        var ligado = root.dataset.contrast !== '1';
        root.dataset.contrast = ligado ? '1' : '';
        document.querySelectorAll('[data-a=contrast]').forEach(function (item) {
          item.setAttribute('aria-pressed', ligado);
        });
      }
      root.style.fontSize = tamanhoFonte + '%';
    });
  });

  // os números aparecem aos poucos quando a pessoa chega na página de impacto
  var observador = ('IntersectionObserver' in window)
    ? new IntersectionObserver(function (itens) {
        itens.forEach(function (item) {
          if (item.isIntersecting) {
            contarNumero(item.target);
            observador.unobserve(item.target);
          }
        });
      })
    : null;
  function contarNumero(elemento) {
    var total = Number(elemento.dataset.n);
    var atual = 0;
    var passo = Math.max(1, Math.ceil(total / 60));
    var relogio = setInterval(function () {
      atual += passo;
      if (atual >= total) {
        atual = total;
        clearInterval(relogio);
      }
      elemento.textContent = atual.toLocaleString('pt-BR');
    }, 20);
  }
  document.querySelectorAll('[data-n]').forEach(function (elemento) {
    if (observador) observador.observe(elemento);
    else elemento.textContent = Number(elemento.dataset.n).toLocaleString('pt-BR');
  });

  // se o PHP não abrir, esta mensagem explica o jeito certo de entrar
  function mensagemAcessoPhp() {
    if (location.protocol === 'file:') {
      return 'Você abriu o arquivo direto pelo computador. Abra http://localhost/projeto-sprint3/inscricao.html pelo XAMPP.';
    }
    if (location.hostname.indexOf('github.io') >= 0) {
      return 'O GitHub Pages não executa PHP. Para testar o banco, abra http://localhost/projeto-sprint3/inscricao.html pelo XAMPP.';
    }
    return 'Confira se Apache, MySQL e o banco estão ativos no XAMPP.';
  }

  // o formulário só existe nas páginas de inscrição
  var formulario = $('#f');
  if (!formulario) return;
  var telefone = $('#tel');
  var cpf = $('#cpf');
  var projeto = $('#proj');
  var mensagem = $('#form-msg');

  // deixa o telefone mais fácil de ler enquanto a pessoa digita
  telefone.addEventListener('input', function () {
    var numeros = telefone.value.replace(/\D/g, '').slice(0, 11);
    if (numeros.length > 10) telefone.value = '(' + numeros.slice(0, 2) + ') ' + numeros.slice(2, 7) + '-' + numeros.slice(7);
    else if (numeros.length > 6) telefone.value = '(' + numeros.slice(0, 2) + ') ' + numeros.slice(2, 6) + '-' + numeros.slice(6);
    else if (numeros.length > 2) telefone.value = '(' + numeros.slice(0, 2) + ') ' + numeros.slice(2);
    else telefone.value = numeros;
  });

  // coloca pontos e traço no CPF
  cpf.addEventListener('input', function () {
    var numeros = cpf.value.replace(/\D/g, '').slice(0, 11);
    cpf.value = numeros.replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  });

  // as opções vêm do banco, então esta página precisa abrir pelo Apache
  fetch('api/cursos.php')
    .then(function (resposta) {
      return resposta.json().then(function (dados) {
        if (!resposta.ok) throw new Error(dados.erro || 'Falha ao carregar os projetos.');
        return dados;
      });
    })
    .then(function (dados) {
      projeto.innerHTML = '<option value="">Selecione</option>';
      dados.cursos.forEach(function (curso) {
        var opcao = document.createElement('option');
        opcao.value = curso.id_curso;
        opcao.textContent = curso.nome_curso;
        projeto.appendChild(opcao);
      });
    })
    .catch(function (erro) {
      projeto.innerHTML = '<option value="">Indisponível no momento</option>';
      if (mensagem) {
        mensagem.hidden = false;
        if (location.hostname.indexOf('github.io') >= 0) {
          mensagem.textContent = 'O GitHub Pages mostra o site, mas não executa PHP nem acessa o MySQL. Para testar o cadastro, abra http://localhost/projeto-sprint3/inscricao.html pelo XAMPP.';
        } else {
          mensagem.textContent = erro.message + ' ' + mensagemAcessoPhp();
        }
      }
    });

  // confere os dígitos do CPF antes de mandar para o PHP
  function cpfValido(valor) {
    var digitos = valor.replace(/\D/g, '');
    if (digitos.length !== 11 || /^([0-9])\1+$/.test(digitos)) return false;
    for (var posicao = 9; posicao <= 10; posicao++) {
      var soma = 0;
      for (var i = 0; i < posicao; i++) soma += Number(digitos[i]) * (posicao + 1 - i);
      var resto = (soma * 10) % 11;
      if ((resto === 10 ? 0 : resto) !== Number(digitos[posicao])) return false;
    }
    return true;
  }

  function mostrarErro(id, texto) {
    var campo = $('#' + id);
    var aviso = $('#e-' + id);
    if (aviso) aviso.textContent = texto;
    if (campo) campo.setAttribute('aria-invalid', texto ? 'true' : 'false');
    return !texto;
  }

  // aqui valida os campos e manda o cadastro para o PHP
  formulario.addEventListener('submit', async function (evento) {
    evento.preventDefault();
    if (mensagem) {
      mensagem.hidden = true;
      mensagem.textContent = '';
    }

    var nome = $('#nome').value.trim();
    var nascimento = $('#nasc').value;
    var email = $('#mail').value.trim();
    var escolaridade = $('#escolaridade').value;
    var perfil = $('#perfil').value;
    var cursoId = projeto.value;
    var responsavel = $('#resp').value.trim();
    var observacoes = $('#obs').value.trim();
    var consentimento = $('#lgpd').checked;
    var erros = [];

    erros.push(mostrarErro('nome', nome.split(/\s+/).length < 2 ? 'Informe nome e sobrenome.' : ''));
    var dataNascimento = nascimento ? new Date(nascimento + 'T00:00:00') : null;
    erros.push(mostrarErro('nasc', !nascimento || !dataNascimento || Number.isNaN(dataNascimento.getTime()) || dataNascimento > new Date() ? 'Informe uma data de nascimento válida.' : ''));
    erros.push(mostrarErro('tel', telefone.value.replace(/\D/g, '').length < 10 ? 'Informe um telefone com DDD.' : ''));
    erros.push(mostrarErro('cpf', cpfValido(cpf.value) ? '' : 'Informe um CPF válido.'));
    erros.push(mostrarErro('mail', /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? '' : 'Informe um e-mail válido.'));
    erros.push(mostrarErro('escolaridade', escolaridade ? '' : 'Selecione sua escolaridade.'));
    erros.push(mostrarErro('perfil', perfil ? '' : 'Selecione seu perfil.'));
    erros.push(mostrarErro('proj', cursoId ? '' : 'Selecione um projeto.'));
    erros.push(mostrarErro('lgpd', consentimento ? '' : 'É necessário autorizar para continuar.'));

    var idade = dataNascimento ? (Date.now() - dataNascimento.getTime()) / (365.2425 * 86400000) : 99;
    if (idade < 18 && !responsavel) {
      if (mensagem) {
        mensagem.hidden = false;
        mensagem.textContent = 'Para menores de 18 anos, informe o nome do responsável.';
      }
      $('#resp').focus();
      return;
    }
    if (erros.indexOf(false) > -1) {
      var primeiroCampo = formulario.querySelector('[aria-invalid="true"]');
      if (primeiroCampo) primeiroCampo.focus();
      return;
    }

    var botao = formulario.querySelector('[type="submit"]');
    botao.disabled = true;
    botao.textContent = 'Enviando…';
    try {
      var resposta = await fetch('api/inscricoes.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nome, cpf: cpf.value, nascimento: nascimento, email: email,
          telefone: telefone.value, escolaridade: escolaridade, perfil: perfil,
          curso_id: cursoId, responsavel: responsavel, observacoes: observacoes,
          consentimento: consentimento
        })
      });
      var dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível enviar o pré-cadastro.');
      formulario.hidden = true;
      var caixa = $('#ok');
      caixa.innerHTML = '';
      var titulo = document.createElement('h3');
      titulo.textContent = 'Pré-cadastro salvo';
      var protocolo = document.createElement('p');
      protocolo.textContent = dados.mensagem + ' Seu protocolo é ' + dados.protocolo + '.';
      caixa.append(titulo, protocolo);
      caixa.hidden = false;
      caixa.focus();
    } catch (erro) {
      if (mensagem) {
        mensagem.hidden = false;
        mensagem.textContent = erro.message + ' ' + mensagemAcessoPhp();
      }
    } finally {
      botao.disabled = false;
      botao.textContent = 'Enviar pré-cadastro';
    }
  });
})();
