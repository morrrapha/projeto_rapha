<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Usuário não logado']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['query'])) {
    echo json_encode(['success' => false, 'message' => 'Query não fornecida']);
    exit;
}

$userId = $_SESSION['user_id'];
$query = $input['query'];

try {
    $stmt = $pdo->prepare("DELETE FROM historico_pesquisa WHERE usuario_id = ? AND pergunta = ?");
    $stmt->execute([$userId, $query]);
    
    echo json_encode(['success' => true]);
} catch(PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Erro ao deletar']);
}
?>