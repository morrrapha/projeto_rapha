<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Usuário não logado']);
    exit;
}

$userId = $_SESSION['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (isset($input['query'])) {
        $query = trim($input['query']);
        if (!empty($query)) {
            try {
                
                $stmt = $pdo->prepare("SELECT id FROM historico_pesquisa WHERE usuario_id = ? AND pergunta = ? AND data_pesquisa > DATE_SUB(NOW(), INTERVAL 24 HOUR)");
                $stmt->execute([$userId, $query]);
                
                if ($stmt->rowCount() == 0) {
                    
                    $stmt = $pdo->prepare("INSERT INTO historico_pesquisa (usuario_id, pergunta) VALUES (?, ?)");
                    $stmt->execute([$userId, $query]);
                }
                echo json_encode(['success' => true]);
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => 'Erro ao salvar']);
            }
        }
    }
} else if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $stmt = $pdo->prepare("SELECT pergunta FROM historico_pesquisa WHERE usuario_id = ? GROUP BY pergunta ORDER BY MAX(data_pesquisa) DESC");
        $stmt->execute([$userId]);
        $history = $stmt->fetchAll(PDO::FETCH_COLUMN);
        echo json_encode(['history' => $history]);
    } catch(PDOException $e) {
        echo json_encode(['history' => []]);
    }
}
?>