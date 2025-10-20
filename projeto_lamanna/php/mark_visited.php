<?php
session_start();
$_SESSION['first_visit'] = false;
echo json_encode(['success' => true]);
?>