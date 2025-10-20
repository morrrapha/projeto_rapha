<?php
session_start();
require_once 'config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Usuário não autenticado']);
    exit;
}

try {
    $stmt = $pdo->prepare("
        SELECT 
            payment_id,
            nome_completo,
            plano,
            valor,
            periodo,
            status,
            created_at
        FROM pagamentos 
        WHERE user_id = ? 
        ORDER BY created_at DESC
    ");
    
    $stmt->execute([$_SESSION['user_id']]);
    $pagamentos = $stmt->fetchAll();
    
    echo json_encode([
        'success' => true,
        'pagamentos' => $pagamentos
    ]);
    
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Erro ao consultar pagamentos']);
}
?>