<?php
require_once 'config.php';
session_start();
header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['username']) || !isset($input['password'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Usuário e senha são obrigatórios'
    ]);
    exit;
}

$username = $input['username'];
$password = $input['password'];

try {
    $stmt = $pdo->prepare("SELECT id, senha, nome FROM usuarios WHERE usuario = ?");
    $stmt->execute([$username]);
    $user = $stmt->fetch();
    
    if ($user && password_verify($password, $user['senha'])) {
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['user_name'] = $user['nome'];
        
        echo json_encode([
            'success' => true,
            'message' => 'Login realizado com sucesso!',
            'user_name' => $user['nome']
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Usuário ou senha incorretos'
        ]);
    }
} catch(PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erro no servidor'
    ]);
}
?>