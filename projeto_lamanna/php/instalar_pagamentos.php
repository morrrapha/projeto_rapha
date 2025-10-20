<?php
require_once 'config.php';

echo "<h2>Instalação do Sistema de Pagamentos</h2>";

try {
    // Ler e executar o SQL
    $sql = file_get_contents('pagamentos_database.sql');
    
    // Dividir em comandos individuais
    $commands = array_filter(array_map('trim', explode(';', $sql)));
    
    foreach ($commands as $command) {
        if (!empty($command)) {
            $pdo->exec($command);
            echo "<p>✓ Comando executado: " . substr($command, 0, 50) . "...</p>";
        }
    }
    
    echo "<h3 style='color: green;'>✓ Sistema de pagamentos instalado com sucesso!</h3>";
    echo "<p><a href='minha_assinatura.php'>Acessar Minha Assinatura</a></p>";
    echo "<p><a href='pagamentos.html'>Fazer Pagamento</a></p>";
    
} catch (Exception $e) {
    echo "<h3 style='color: red;'>✗ Erro na instalação:</h3>";
    echo "<p>" . $e->getMessage() . "</p>";
}
?>