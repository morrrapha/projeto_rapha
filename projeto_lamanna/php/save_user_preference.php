<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (isset($input['page']) && isset($input['selection']) && isset($_SESSION['user_id'])) {
        $userId = $_SESSION['user_id'];
        $page = $input['page'];
        $selection = $input['selection'];
        
        // Salvar preferência
        $stmt = $pdo->prepare("INSERT INTO user_preferences (usuario_id, page, selection) VALUES (?, ?, ?)");
        $stmt->execute([$userId, $page, $selection]);
        
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Dados incompletos ou usuário não logado']);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'Método não permitido']);
}
?>