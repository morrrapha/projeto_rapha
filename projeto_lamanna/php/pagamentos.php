<?php
session_start();
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    header('Location: login.html');
    exit;
}

// Buscar pagamentos do usuário
$pagamentos = [];
try {
    $stmt = $pdo->prepare("
        SELECT payment_id, plano, valor, periodo, status, created_at 
        FROM pagamentos 
        WHERE user_id = ? 
        ORDER BY created_at DESC
    ");
    $stmt->execute([$_SESSION['user_id']]);
    $pagamentos = $stmt->fetchAll();
} catch (Exception $e) {
    // Ignorar erro se tabela não existir
}
?>

<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Plano Pro - Pagamento</title>
    <link rel="stylesheet" href="pagamento.css">
    <style>
        .payment-history {
            background: #3a3a3a;
            border-radius: 12px;
            padding: 20px;
            margin-top: 20px;
        }
        .payment-item {
            background: #4a4a4a;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 10px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .status-aprovado { color: #27c93f; }
        .status-pendente { color: #ffbd2e; }
        .status-rejeitado { color: #ff5f56; }
    </style>
</head>
<body>
    <div class="container">
        <button class="back-button" onclick="window.history.back()">←</button>
        
        <!-- Notificação -->
        <div id="notification" class="notification" style="display: none;"></div>
        
        <div class="payment-card">
            <h1 class="title">Plano Max</h1>
            
            <div class="plan-selection">
                <button class="plan-option active" data-plan="monthly">
                    <div class="plan-radio"></div>
                    <div class="plan-details">
                        <div class="plan-name">Mensal</div>
                        <div class="plan-price">R$ 550,00 por mês + impostos</div>
                    </div>
                </button>
                
                <button class="plan-option" data-plan="annual">
                    <div class="plan-radio"></div>
                    <div class="plan-details">
                        <div class="plan-name">Anual</div>
                        <div class="plan-price">R$ 1.100,00 anual + impostos</div>
                    </div>
                    <div class="plan-badge">Economize 17%</div>
                </button>
            </div>
            
            <div class="order-details">
                <h2>Detalhes do pedido</h2>
                <div class="order-item">
                    <div>
                        <div class="order-item-name">Plano Pro</div>
                        <div class="order-item-type">Mensal</div>
                    </div>
                    <div class="order-item-price">R$ 550</div>
                </div>
                
                <div class="order-divider"></div>
                
                <div class="order-summary">
                    <div class="order-row">
                        <span>Subtotal</span>
                        <span>R$ 550</span>
                    </div>
                    <div class="order-row total">
                        <span>Total a pagar hoje</span>
                        <span>R$ 550</span>
                    </div>
                </div>
                
                <div class="order-info">
                    <span class="info-icon">ⓘ</span>
                    <span class="info-text">Sua assinatura será renovada automaticamente em 04/11/2025. Você será cobrado R$ 92,00 por mês + impostos.</span>
                </div>
            </div>
            
            <div class="payment-form">
                <h2>Forma de pagamento</h2>
                <p class="form-subtitle">Nome completo</p>
                
                <input type="text" class="form-input" placeholder="Carregando nome..." id="fullName">
                
                <p class="form-subtitle">País ou região</p>
                <select class="form-select" id="country" name="country" required>
                    <option value="">Selecione um país</option>
                    <option value="brasil">Brasil</option>
                    <option value="portugal">Portugal</option>
                    <option value="estados_unidos">Estados Unidos</option>
                </select>
                
                <p class="form-subtitle">Código</p>
                <input type="text" class="form-input" placeholder="" id="zipCode">
                
                <p class="form-subtitle">Número do cartão</p>
                <div class="card-input-wrapper">
                    <input type="text" class="form-input card-number" placeholder="1234 1234 1234 1234" id="cardNumber" maxlength="19">
                </div>
                
                <div class="form-row">
                    <div class="form-col">
                        <p class="form-subtitle">Data de validade</p>
                        <input type="text" class="form-input" placeholder="MM / AA" id="expiry" maxlength="7">
                    </div>
                    <div class="form-col">
                        <p class="form-subtitle">Código de segurança</p>
                        <input type="text" class="form-input" placeholder="CVC" id="cvc" maxlength="4">
                    </div>
                </div>
                
                <div class="terms-section">
                    <label class="checkbox-label">
                        <input type="checkbox" id="termsCheckbox">
                        <span>Você concorda com os termos de pagamento.</span>
                    </label>
                </div>
                
                <button class="submit-button" id="submitButton" disabled>Assinar</button>
                

            </div>
            
            <?php if (!empty($pagamentos)): ?>
            <div class="payment-history">
                <h2>Histórico de Pagamentos</h2>
                <?php foreach ($pagamentos as $pagamento): ?>
                    <div class="payment-item">
                        <div>
                            <strong><?= ucfirst($pagamento['plano']) ?> - <?= ucfirst($pagamento['periodo']) ?></strong><br>
                            <small><?= date('d/m/Y H:i', strtotime($pagamento['created_at'])) ?></small><br>
                            <small>ID: <?= $pagamento['payment_id'] ?></small>
                        </div>
                        <div>
                            <strong>R$ <?= number_format($pagamento['valor'], 2, ',', '.') ?></strong><br>
                            <span class="status-<?= $pagamento['status'] ?>"><?= ucfirst($pagamento['status']) ?></span>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
            <?php endif; ?>
        </div>
    </div>
    
    <script src="pagamento.js"></script>
</body>
</html>