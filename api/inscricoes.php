<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function responder(int $codigo, array $dados): never {
    http_response_code($codigo);
    echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// essa conta vê se os dígitos do CPF batem
function cpf_valido(string $cpf): bool {
    $cpf = preg_replace('/\D/', '', $cpf) ?? '';
    if (strlen($cpf) !== 11 || preg_match('/^(\d)\1{10}$/', $cpf)) return false;
    for ($posicao = 9; $posicao <= 10; $posicao++) {
        $soma = 0;
        for ($i = 0; $i < $posicao; $i++) $soma += (int)$cpf[$i] * (($posicao + 1) - $i);
        $resto = ($soma * 10) % 11;
        $digito = $resto === 10 ? 0 : $resto;
        if ($digito !== (int)$cpf[$posicao]) return false;
    }
    return true;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    responder(405, ['erro' => 'Método não permitido.']);
}

$entrada = json_decode(file_get_contents('php://input') ?: '', true);
if (!is_array($entrada)) responder(400, ['erro' => 'Não foi possível ler os dados enviados.']);

// aqui separa os campos que vieram do formulário
$nome = trim((string)($entrada['nome'] ?? ''));
$cpf = preg_replace('/\D/', '', (string)($entrada['cpf'] ?? '')) ?? '';
$nascimento = trim((string)($entrada['nascimento'] ?? ''));
$email = trim((string)($entrada['email'] ?? ''));
$telefone = trim((string)($entrada['telefone'] ?? ''));
$perfil = trim((string)($entrada['perfil'] ?? ''));
$escolaridade = trim((string)($entrada['escolaridade'] ?? ''));
$cursoId = filter_var($entrada['curso_id'] ?? null, FILTER_VALIDATE_INT);
$responsavel = trim((string)($entrada['responsavel'] ?? ''));
$observacoes = trim((string)($entrada['observacoes'] ?? ''));
$consentimento = ($entrada['consentimento'] ?? false) === true;
$telefoneNumeros = preg_replace('/\D/', '', $telefone) ?? '';

// confere os dados de novo no servidor antes de gravar
if (mb_strlen($nome) < 5 || mb_strlen($nome) > 100) responder(422, ['erro' => 'Informe o nome completo (até 100 caracteres).']);
if (!cpf_valido($cpf)) responder(422, ['erro' => 'CPF inválido. Confira os números digitados.']);
$data = DateTime::createFromFormat('!Y-m-d', $nascimento);
if (!$data || $data->format('Y-m-d') !== $nascimento || $data > new DateTime('today')) responder(422, ['erro' => 'Informe uma data de nascimento válida.']);
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 100) responder(422, ['erro' => 'Informe um e-mail válido.']);
if (!in_array(strlen($telefoneNumeros), [10, 11], true)) responder(422, ['erro' => 'Informe um telefone com DDD.']);
if ($escolaridade === '' || mb_strlen($escolaridade) > 50) responder(422, ['erro' => 'Selecione a escolaridade.']);
if ($perfil === '' || mb_strlen($perfil) > 100) responder(422, ['erro' => 'Selecione seu perfil.']);
if (!$cursoId) responder(422, ['erro' => 'Selecione um projeto.']);
if (mb_strlen($responsavel) > 100 || mb_strlen($observacoes) > 2000) responder(422, ['erro' => 'Revise o tamanho dos campos opcionais.']);
if (!$consentimento) responder(422, ['erro' => 'É necessário autorizar o uso dos dados para enviar o pré-cadastro.']);
$idade = $data->diff(new DateTime('today'))->y;
if ($idade < 18 && $responsavel === '') responder(422, ['erro' => 'Para menores de 18 anos, informe o nome do responsável.']);

try {
    // conecta no banco que foi criado pelo schema.sql
    $config = require __DIR__ . '/config.php';
    $dsn = 'mysql:host=' . $config['host'] . ';dbname=' . $config['database'] . ';charset=' . $config['charset'];
    $pdo = new PDO($dsn, $config['username'], $config['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $pdo->beginTransaction();

    // confirma que o projeto escolhido existe no banco
    $curso = $pdo->prepare('SELECT id_curso FROM Curso WHERE id_curso = ?');
    $curso->execute([$cursoId]);
    if (!$curso->fetch()) {
        $pdo->rollBack();
        responder(422, ['erro' => 'Esse projeto não está disponível para inscrição. Atualize a página e tente novamente.']);
    }

    // se a pessoa ja existe, atualiza os dados; se nao, cria o candidato
    $busca = $pdo->prepare('SELECT id_candidato FROM Candidato WHERE cpf = ?');
    $busca->execute([$cpf]);
    $candidato = $busca->fetch();
    if ($candidato) {
        $candidatoId = (int)$candidato['id_candidato'];
        $atualiza = $pdo->prepare('UPDATE Candidato SET nome_completo = ?, data_nascimento = ?, email = ?, telefone = ?, perfil = ?, escolaridade = ? WHERE id_candidato = ?');
        $atualiza->execute([$nome, $nascimento, $email, $telefone, $perfil, $escolaridade, $candidatoId]);
    } else {
        $insere = $pdo->prepare('INSERT INTO Candidato (nome_completo, cpf, data_nascimento, email, telefone, perfil, escolaridade) VALUES (?, ?, ?, ?, ?, ?, ?)');
        $insere->execute([$nome, $cpf, $nascimento, $email, $telefone, $perfil, $escolaridade]);
        $candidatoId = (int)$pdo->lastInsertId();
    }

    // evita gravar duas vezes a mesma pessoa no mesmo projeto
    $duplicada = $pdo->prepare('SELECT id_inscricao FROM Inscricao WHERE fk_candidato = ? AND fk_curso = ?');
    $duplicada->execute([$candidatoId, $cursoId]);
    if ($duplicada->fetch()) {
        $pdo->rollBack();
        responder(409, ['erro' => 'Este CPF já tem um pré-cadastro para esse projeto.']);
    }

    // guarda a inscricao e a data do consentimento
    $inscricao = $pdo->prepare('INSERT INTO Inscricao (fk_candidato, fk_curso, status, nome_responsavel, observacoes, consentimento_lgpd, data_consentimento) VALUES (?, ?, \'Pendente\', ?, ?, 1, CURRENT_TIMESTAMP)');
    $inscricao->execute([$candidatoId, $cursoId, $responsavel !== '' ? $responsavel : null, $observacoes !== '' ? $observacoes : null]);
    $inscricaoId = (int)$pdo->lastInsertId();
    $pdo->commit();
    responder(201, ['mensagem' => 'Pré-cadastro salvo no banco de dados.', 'protocolo' => 'AC-' . str_pad((string)$inscricaoId, 6, '0', STR_PAD_LEFT)]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    error_log('[Instituto Acervo] ' . $e->getMessage());
    responder(503, ['erro' => 'Não foi possível salvar agora. Confira se Apache e MySQL estão ligados e se o banco foi importado.']);
}
