<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function responder(int $codigo, array $dados): never {
    http_response_code($codigo);
    echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    responder(405, ['erro' => 'Método não permitido.']);
}

try {
    // busca as opcoes que aparecem no formulario
    $config = require __DIR__ . '/config.php';
    $dsn = 'mysql:host=' . $config['host'] . ';dbname=' . $config['database'] . ';charset=' . $config['charset'];
    $pdo = new PDO($dsn, $config['username'], $config['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $itens = $pdo->query('SELECT id_curso, nome_curso FROM Curso ORDER BY nome_curso')->fetchAll();
    responder(200, ['cursos' => $itens]);
} catch (Throwable $e) {
    error_log('[Instituto Acervo] ' . $e->getMessage());
    responder(503, ['erro' => 'Não foi possível carregar os projetos. Confira se Apache e MySQL estão ligados e se o banco foi importado.']);
}
