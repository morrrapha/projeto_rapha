<?php
session_start();
require_once 'config.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

// Validação dos dados
$required_fields = ['fullName', 'country', 'zipCode', 'cardNumber', 'expiry', 'cvc', 'plan'];
foreach ($required_fields as $field) {
    if (empty($input[$field])) {
        echo json_encode(['success' => false, 'message' => "Campo obrigatório: $field"]);
        exit;
    }
}

// Validação do cartão
if (!validarCartao($input['cardNumber'])) {
    echo json_encode(['success' => false, 'message' => 'Número do cartão inválido']);
    exit;
}

// Validação da data de validade
if (!validarDataValidade($input['expiry'])) {
    echo json_encode(['success' => false, 'message' => 'Data de validade inválida']);
    exit;
}

// Calcular valores do plano
$planos = [
    'monthly' => ['valor' => 92.00, 'periodo' => 'mensal'],
    'annual' => ['valor' => 1100.00, 'periodo' => 'anual']
];

if (!isset($planos[$input['plan']])) {
    echo json_encode(['success' => false, 'message' => 'Plano inválido']);
    exit;
}

$plano = $planos[$input['plan']];

try {
    // Verificar se user_id existe na tabela users
    $user_id = $_SESSION['user_id'] ?? null;
    if ($user_id) {
        $stmt = $pdo->prepare("SELECT id FROM users WHERE id = ?");
        $stmt->execute([$user_id]);
        if (!$stmt->fetch()) {
            // Migrar usuário da tabela usuarios para users
            $stmt = $pdo->prepare("SELECT nome, usuario, senha, email, data_criacao FROM usuarios WHERE id = ?");
            $stmt->execute([$user_id]);
            $usuario = $stmt->fetch();
            
            if ($usuario) {
                $stmt = $pdo->prepare("INSERT INTO users (id, nome, usuario, senha, email, data_criacao) VALUES (?, ?, ?, ?, ?, ?)");
                $stmt->execute([$user_id, $usuario['nome'], $usuario['usuario'], $usuario['senha'], $usuario['email'], $usuario['data_criacao']]);
            }
        }
    }
    
    // Simular processamento do pagamento
    $payment_id = processarPagamento($input, $plano);
    
    // Salvar no banco de dados
    $stmt = $pdo->prepare("
        INSERT INTO pagamentos (
            user_id, payment_id, nome_completo, pais, cep, 
            plano, valor, periodo, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'aprovado', NOW())
    ");
    
    $stmt->execute([
        $user_id,
        $payment_id,
        $input['fullName'],
        $input['country'],
        $input['zipCode'],
        $input['plan'],
        $plano['valor'],
        $plano['periodo']
    ]);
    
    // Atualizar status do usuário para Pro
    if ($user_id) {
        $stmt = $pdo->prepare("UPDATE users SET plano = ?, plano_expira = DATE_ADD(NOW(), INTERVAL ? DAY) WHERE id = ?");
        $dias = $input['plan'] === 'annual' ? 365 : 30;
        $stmt->execute([$input['plan'], $dias, $user_id]);
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Pagamento processado com sucesso!',
        'payment_id' => $payment_id,
        'plano' => $plano
    ]);
    
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Erro ao processar pagamento: ' . $e->getMessage()]);
}

function validarCartao($numero) {
    $numero = preg_replace('/\D/', '', $numero);
    return strlen($numero) >= 13 && strlen($numero) <= 19;
}

function validarDataValidade($data) {
    if (!preg_match('/^(\d{2})\/(\d{2})$/', $data, $matches)) {
        return false;
    }
    
    $mes = intval($matches[1]);
    $ano = intval($matches[2]) + 2000;
    
    if ($mes < 1 || $mes > 12) return false;
    
    $hoje = new DateTime();
    $validade = new DateTime("$ano-$mes-01");
    
    return $validade > $hoje;
}

function processarPagamento($dados, $plano) {
    // Simulação de processamento de pagamento
    // Em produção, aqui seria integrado com gateway de pagamento real
    
    // Simular delay de processamento
    usleep(500000); // 0.5 segundos
    
    // Gerar ID único do pagamento
    return 'PAY_' . strtoupper(uniqid());
}
?>