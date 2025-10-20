<?php
session_start();
echo "<h3>Debug da Sessão:</h3>";
echo "Session ID: " . session_id() . "<br>";
echo "User ID: " . (isset($_SESSION['user_id']) ? $_SESSION['user_id'] : 'NÃO DEFINIDO') . "<br>";
echo "User Name: " . (isset($_SESSION['user_name']) ? $_SESSION['user_name'] : 'NÃO DEFINIDO') . "<br>";
echo "<br>";
echo "Todas as variáveis de sessão:<br>";
print_r($_SESSION);
?>