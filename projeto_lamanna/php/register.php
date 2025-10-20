<?php
require_once 'config.php';
session_start();
header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['username']) || !isset($input['password']) || !isset($input['name'])) {
    echo json_encode(['success' => false, 'message' => 'Todos os campos são obrigatórios']);
    exit;
}

$username = trim($input['username']);
$password = $input['password'];
$name = trim($input['name']);
$email = isset($input['email']) ? trim($input['email']) : '';

if (strlen($username) < 3) {
    echo json_encode(['success' => false, 'message' => 'Usuário deve ter pelo menos 3 caracteres']);
    exit;
}

if (strlen($password) < 6) {
    echo json_encode(['success' => false, 'message' => 'Senha deve ter pelo menos 6 caracteres']);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT id FROM usuarios WHERE usuario = ?");
    $stmt->execute([$username]);
    
    if ($stmt->fetch()) {
        echo json_encode(['success' => false, 'message' => 'Usuário já existe']);
        exit;
    }
    
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    
    $stmt = $pdo->prepare("INSERT INTO usuarios (nome, usuario, senha, email) VALUES (?, ?, ?, ?)");
    $stmt->execute([$name, $username, $hashedPassword, $email]);
    
    $userId = $pdo->lastInsertId();
    $_SESSION['user_id'] = $userId;
    $_SESSION['user_name'] = $name;
    
    echo json_encode(['success' => true, 'message' => 'Usuário criado com sucesso!']);
    
} catch(PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Erro no banco: ' . $e->getMessage()]);
}
?>