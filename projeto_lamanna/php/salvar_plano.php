<?php
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Usuário não logado']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$plano = $input['plano'] ?? '';
$user_id = $_SESSION['user_id'];

if (empty($plano)) {
    echo json_encode(['success' => false, 'message' => 'Plano não especificado']);
    exit;
}

try {
    $pdo = new PDO("mysql:host=localhost;dbname=lamanna", "root", "");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Calcular data de expiração
    $expira = ($plano === 'monthly') ? date('Y-m-d H:i:s', strtotime('+1 month')) : date('Y-m-d H:i:s', strtotime('+1 year'));
    
    // Atualizar plano do usuário
    $stmt = $pdo->prepare("UPDATE users SET plano = ?, plano_expira = ?, plano_cancelado = 0 WHERE id = ?");
    $stmt->execute([$plano, $expira, $user_id]);
    
    echo json_encode(['success' => true, 'message' => 'Plano ativado com sucesso']);
    
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Erro no banco de dados']);
}
?>