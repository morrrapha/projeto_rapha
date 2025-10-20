<?php
session_start();
require_once 'config.php';

echo "<h3>Teste do Histórico</h3>";
echo "User ID da sessão: " . ($_SESSION['user_id'] ?? 'NÃO DEFINIDO') . "<br><br>";

if (isset($_SESSION['user_id'])) {
    $userId = $_SESSION['user_id'];
    
    // Inserir uma pesquisa de teste
    $stmt = $pdo->prepare("INSERT INTO historico_pesquisa (usuario_id, pergunta) VALUES (?, ?)");
    $stmt->execute([$userId, "Teste de pesquisa " . date('H:i:s')]);
    echo "Pesquisa de teste inserida!<br><br>";
    
    // Buscar histórico
    $stmt = $pdo->prepare("SELECT pergunta, data_pesquisa FROM historico_pesquisa WHERE usuario_id = ? ORDER BY data_pesquisa DESC LIMIT 5");
    $stmt->execute([$userId]);
    $history = $stmt->fetchAll();
    
    echo "<strong>Histórico encontrado:</strong><br>";
    foreach ($history as $item) {
        echo "- " . $item['pergunta'] . " (" . $item['data_pesquisa'] . ")<br>";
    }
} else {
    echo "Usuário não logado!";
}
?>