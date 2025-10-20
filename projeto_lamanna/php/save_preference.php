<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (isset($input['page']) && isset($input['selection'])) {
        $sessionId = session_id();
        
        // Obter user_id
        $stmt = $pdo->prepare("SELECT id FROM users WHERE session_id = ?");
        $stmt->execute([$sessionId]);
        $user = $stmt->fetch();
        
        if ($user) {
            $userId = $user['id'];
            $page = $input['page'];
            $selection = $input['selection'];
            
            // Salvar preferência
            $stmt = $pdo->prepare("INSERT INTO user_preferences (usuario_id, page, selection) VALUES (?, ?, ?)");
            $stmt->execute([$userId, $page, $selection]);
            
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'error' => 'Usuário não encontrado']);
        }
    } else {
        echo json_encode(['success' => false, 'error' => 'Dados incompletos']);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'Método não permitido']);
}
?>