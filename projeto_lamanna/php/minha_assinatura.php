<?php
session_start();
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    header('Location: login.html');
    exit;
}

// Buscar dados do usuário
$stmt = $pdo->prepare("
    SELECT 
        nome,
        plano,
        plano_expira,
        plano_cancelado,
        CASE 
            WHEN plano_expira > NOW() AND plano_cancelado IS NULL THEN 'ativo'
            WHEN plano_cancelado IS NOT NULL THEN 'cancelado'
            ELSE 'expirado'
        END as status_plano
    FROM users 
    WHERE id = ?
");
$stmt->execute([$_SESSION['user_id']]);
$user = $stmt->fetch();

// Buscar histórico de pagamentos
$stmt = $pdo->prepare("
    SELECT 
        payment_id,
        plano,
        valor,
        periodo,
        status,
        created_at
    FROM pagamentos 
    WHERE user_id = ? 
    ORDER BY created_at DESC
    LIMIT 10
");
$stmt->execute([$_SESSION['user_id']]);
$pagamentos = $stmt->fetchAll();
?>

<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Minha Assinatura</title>
    <link rel="stylesheet" href="styles-base.css">
    <style>
        .subscription-container {
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background: #2a2a2a;
            border-radius: 12px;
            margin-top: 50px;
        }
        
        .status-badge {
            padding: 6px 12px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 600;
            display: inline-block;
        }
        
        .status-ativo { background: #27c93f; color: white; }
        .status-cancelado { background: #ff5f56; color: white; }
        .status-expirado { background: #ffbd2e; color: black; }
        
        .payment-history {
            margin-top: 30px;
        }
        
        .payment-item {
            background: #3a3a3a;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 10px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .cancel-btn {
            background: #ff5f56;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 6px;
            cursor: pointer;
            margin-top: 20px;
        }
        
        .cancel-btn:hover {
            background: #ff4136;
        }
    </style>
</head>
<body>
    <div class="subscription-container">
        <h1>Minha Assinatura</h1>
        
        <div class="subscription-info">
            <h2>Status da Assinatura</h2>
            <p><strong>Plano:</strong> <?= ucfirst($user['plano']) ?></p>
            <p><strong>Status:</strong> <span class="status-badge status-<?= $user['status_plano'] ?>"><?= ucfirst($user['status_plano']) ?></span></p>
            
            <?php if ($user['plano_expira']): ?>
                <p><strong>Expira em:</strong> <?= date('d/m/Y', strtotime($user['plano_expira'])) ?></p>
            <?php endif; ?>
            
            <?php if ($user['plano_cancelado']): ?>
                <p><strong>Cancelado em:</strong> <?= date('d/m/Y H:i', strtotime($user['plano_cancelado'])) ?></p>
            <?php endif; ?>
            
            <?php if ($user['status_plano'] === 'ativo'): ?>
                <button class="cancel-btn" onclick="cancelarAssinatura()">Cancelar Assinatura</button>
            <?php endif; ?>
        </div>
        
        <div class="payment-history">
            <h2>Histórico de Pagamentos</h2>
            
            <?php if (empty($pagamentos)): ?>
                <p>Nenhum pagamento encontrado.</p>
            <?php else: ?>
                <?php foreach ($pagamentos as $pagamento): ?>
                    <div class="payment-item">
                        <div>
                            <strong><?= ucfirst($pagamento['plano']) ?> - <?= ucfirst($pagamento['periodo']) ?></strong><br>
                            <small><?= date('d/m/Y H:i', strtotime($pagamento['created_at'])) ?></small><br>
                            <small>ID: <?= $pagamento['payment_id'] ?></small>
                        </div>
                        <div>
                            <strong>R$ <?= number_format($pagamento['valor'], 2, ',', '.') ?></strong><br>
                            <span class="status-badge status-<?= $pagamento['status'] ?>"><?= ucfirst($pagamento['status']) ?></span>
                        </div>
                    </div>
                <?php endforeach; ?>
            <?php endif; ?>
        </div>
        
        <div style="margin-top: 30px;">
            <a href="index.html" style="color: #6b9bd4;">← Voltar ao início</a>
        </div>
    </div>
    
    <script>
        async function cancelarAssinatura() {
            const motivo = prompt('Por que você está cancelando? (opcional)');
            
            if (confirm('Tem certeza que deseja cancelar sua assinatura?')) {
                try {
                    const response = await fetch('cancelar_assinatura.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ motivo: motivo || 'Não informado' })
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        alert('Assinatura cancelada com sucesso!');
                        location.reload();
                    } else {
                        alert('Erro ao cancelar: ' + result.message);
                    }
                } catch (error) {
                    alert('Erro ao cancelar assinatura. Tente novamente.');
                }
            }
        }
    </script>
</body>
</html>