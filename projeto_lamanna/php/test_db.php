<?php
$host = 'localhost';
$port = '3306';
$dbname = 'allinone_system';
$username = 'root';
$password = 'root';

try {
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "Conexão com banco OK! Database: allinone_system";
} catch(PDOException $e) {
    echo "Erro: " . $e->getMessage();
}
?>