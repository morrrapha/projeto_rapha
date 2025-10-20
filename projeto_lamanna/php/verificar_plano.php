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
            plano,
            plano_expira,
            plano_cancelado,
            CASE 
                WHEN plano_expira > NOW() AND plano_cancelado IS NULL THEN 'ativo'
                WHEN plano_cancelado IS NOT NULL THEN 'cancelado'
                ELSE 'expirado'
            END as status_plano
        FROM users 
        WHERE id = ?
    ");
    
    $stmt->execute([$_SESSION['user_id']]);
    $user = $stmt->fetch();
    
    if (!$user) {
        echo json_encode(['success' => false, 'message' => 'Usuário não encontrado']);
        exit;
    }
    
    echo json_encode([
        'success' => true,
        'plano' => $user['plano'],
        'expira' => $user['plano_expira'],
        'cancelado' => $user['plano_cancelado'],
        'status' => $user['status_plano']
    ]);
    
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Erro ao verificar plano']);
}
?>