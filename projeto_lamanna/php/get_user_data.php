<?php
session_start();
require_once 'config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Usuário não autenticado']);
    exit;
}

try {
    $user_id = $_SESSION['user_id'];
    
    // Verificar se existe na tabela users
    $stmt = $pdo->prepare("SELECT nome, email FROM users WHERE id = ?");
    $stmt->execute([$user_id]);
    $user = $stmt->fetch();
    
    if (!$user) {
        // Buscar na tabela usuarios e migrar
        $stmt = $pdo->prepare("SELECT nome, usuario, senha, email, data_criacao FROM usuarios WHERE id = ?");
        $stmt->execute([$user_id]);
        $usuario = $stmt->fetch();
        
        if ($usuario) {
            // Migrar para tabela users
            $stmt = $pdo->prepare("INSERT IGNORE INTO users (id, nome, usuario, senha, email, data_criacao) VALUES (?, ?, ?, ?, ?, ?)");
            $stmt->execute([$user_id, $usuario['nome'], $usuario['usuario'], $usuario['senha'], $usuario['email'], $usuario['data_criacao']]);
            
            $user = ['nome' => $usuario['nome'], 'email' => $usuario['email']];
        }
    }
    
    if ($user) {
        echo json_encode([
            'success' => true,
            'nome' => $user['nome'],
            'email' => $user['email']
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Usuário não encontrado']);
    }
    
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Erro ao buscar dados']);
}
?>