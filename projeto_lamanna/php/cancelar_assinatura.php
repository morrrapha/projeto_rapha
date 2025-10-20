<?php
session_start();
require_once 'config.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
    exit;
}

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Usuário não autenticado']);
    exit;
}

try {
    // Atualizar status do usuário
    $stmt = $pdo->prepare("UPDATE users SET plano = 'free', plano_cancelado = NOW() WHERE id = ?");
    $stmt->execute([$_SESSION['user_id']]);
    
    // Registrar cancelamento
    $stmt = $pdo->prepare("
        INSERT INTO cancelamentos (user_id, motivo, created_at) 
        VALUES (?, ?, NOW())
    ");
    
    $input = json_decode(file_get_contents('php://input'), true);
    $motivo = $input['motivo'] ?? 'Não informado';
    
    $stmt->execute([$_SESSION['user_id'], $motivo]);
    
    echo json_encode([
        'success' => true,
        'message' => 'Assinatura cancelada com sucesso'
    ]);
    
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Erro ao cancelar assinatura']);
}
?>