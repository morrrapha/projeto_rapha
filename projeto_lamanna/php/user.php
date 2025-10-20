<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (isset($input['username'])) {
        $sessionId = session_id();
        $username = trim($input['username']);
        
        $stmt = $pdo->prepare("UPDATE users SET username = ? WHERE session_id = ?");
        $stmt->execute([$username, $sessionId]);
        
        echo json_encode(['success' => true, 'username' => $username]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Nome não fornecido']);
    }
} else if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $sessionId = session_id();
    
    $stmt = $pdo->prepare("SELECT username FROM users WHERE session_id = ?");
    $stmt->execute([$sessionId]);
    $user = $stmt->fetch();
    
    $username = $user ? $user['username'] : 'Usuário';
    echo json_encode(['username' => $username]);
}
?>