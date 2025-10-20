<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

// Obter ou criar usuário
function getUserData($pdo) {
    $sessionId = session_id();
    
    $stmt = $pdo->prepare("SELECT id, username FROM users WHERE session_id = ?");
    $stmt->execute([$sessionId]);
    $user = $stmt->fetch();
    
    if (!$user) {
        $stmt = $pdo->prepare("INSERT INTO users (username, session_id) VALUES (?, ?)");
        $stmt->execute(['Usuário', $sessionId]);
        return ['id' => $pdo->lastInsertId(), 'username' => 'Usuário'];
    }
    
    return $user;
}

$user = getUserData($pdo);

// Obter histórico
$stmt = $pdo->prepare("SELECT query FROM search_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 10");
$stmt->execute([$user['id']]);
$history = $stmt->fetchAll(PDO::FETCH_COLUMN);

echo json_encode([
    'username' => $user['username'],
    'history' => $history
]);
?>