<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (isset($_SESSION['user_id'])) {
    $stmt = $pdo->prepare("SELECT nome FROM usuarios WHERE id = ?");
    $stmt->execute([$_SESSION['user_id']]);
    $user = $stmt->fetch();
    
    if ($user) {
        echo json_encode(['username' => $user['nome']]);
    } else {
        echo json_encode(['username' => 'Usuário']);
    }
} else {
    echo json_encode(['username' => 'Usuário']);
}
?>