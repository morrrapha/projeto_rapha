// Sistema simples de planos
let dadosPlano = { plano: 'free' };

document.addEventListener('DOMContentLoaded', function() {
    console.log('Carregando sistema de planos...');
    
    // Verificar plano do usuário
    fetch('verificar_plano.php')
        .then(response => response.json())
        .then(data => {
            console.log('Dados do plano:', data);
            dadosPlano = data;
            criarBotaoPlano(data);
        })
        .catch(error => {
            console.error('Erro:', error);
            // Criar botão padrão se der erro
            dadosPlano = { plano: 'free' };
            criarBotaoPlano(dadosPlano);
        });
    
    // Observar mudanças no sidebar
    observarSidebar();
});

function observarSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    
    // Observer para detectar mudanças na classe do sidebar
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                // Recriar botão quando sidebar muda de estado
                criarBotaoPlano(dadosPlano);
            }
        });
    });
    
    observer.observe(sidebar, {
        attributes: true,
        attributeFilter: ['class']
    });
}

function criarBotaoPlano(planData) {
    const container = document.getElementById('planButton');
    if (!container) {
        console.error('Container planButton não encontrado!');
        return;
    }
    
    // Verificar se sidebar está aberto
    const sidebar = document.getElementById('sidebar');
    const sidebarAberto = sidebar && sidebar.classList.contains('open-sidebar');
    
    console.log('Criando botão para plano:', planData.plano, 'Sidebar aberto:', sidebarAberto);
    
    // Só mostrar botão se sidebar estiver aberto
    if (!sidebarAberto) {
        container.innerHTML = '';
        return;
    }
    
    if (planData.plano === 'free' || !planData.plano) {
        // Botão de upgrade
        container.innerHTML = `
            <button onclick="window.location.href='pagina5.html'" style="
                width: 100%;
                background: linear-gradient(45deg, #4a7ba7, #5a8bc7);
                color: white;
                border: none;
                padding: 8px 12px;
                border-radius: 6px;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
            ">⭐ Fazer Upgrade</button>
        `;
    } else {
        // Botão de cancelar
        const planName = planData.plano === 'monthly' ? 'Mensal' : 'Anual';
        container.innerHTML = `
            <button onclick="confirmarCancelamento('${planData.plano}')" style="
                width: 100%;
                background: #ff5f56;
                color: white;
                border: none;
                padding: 8px 12px;
                border-radius: 6px;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
            ">❌ Cancelar ${planName}</button>
        `;
    }
}

function mostrarOpcoesUpgrade() {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.8); z-index: 10001;
        display: flex; align-items: center; justify-content: center;
    `;
    
    modal.innerHTML = `
        <div style="background: #2a2a2a; padding: 30px; border-radius: 15px; text-align: center; max-width: 400px; color: white;">
            <h2 style="margin-bottom: 20px;">Escolha seu Plano</h2>
            <div style="display: flex; gap: 15px; margin-bottom: 20px;">
                <button onclick="window.location.href='pagamento.html'" style="
                    flex: 1; background: #4a7ba7; color: white; border: none;
                    padding: 15px; border-radius: 8px; cursor: pointer; font-weight: 600;
                ">Plano Pro<br><small>R$ 92/mês</small></button>
                <button onclick="window.location.href='pagamentos.php'" style="
                    flex: 1; background: #27c93f; color: white; border: none;
                    padding: 15px; border-radius: 8px; cursor: pointer; font-weight: 600;
                ">Plano Max<br><small>R$ 550/mês</small></button>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" style="
                background: #666; color: white; border: none;
                padding: 10px 20px; border-radius: 5px; cursor: pointer;
            ">Cancelar</button>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function confirmarCancelamento(plano) {
    const planName = plano === 'monthly' ? 'Mensal' : 'Anual';
    
    mostrarNotificacao(`
        <div style="text-align: center;">
            <div style="font-size: 18px; margin-bottom: 15px;">⚠️ Confirmar Cancelamento</div>
            <div style="margin-bottom: 20px;">Tem certeza que deseja cancelar seu Plano ${planName}?</div>
            <div style="display: flex; gap: 10px; justify-content: center;">
                <button onclick="cancelarPlano('${plano}')" style="
                    background: #ff5f56; color: white; border: none;
                    padding: 8px 15px; border-radius: 5px; cursor: pointer; font-weight: 600;
                ">Sim, Cancelar</button>
                <button onclick="ocultarNotificacao()" style="
                    background: #666; color: white; border: none;
                    padding: 8px 15px; border-radius: 5px; cursor: pointer;
                ">Não</button>
            </div>
        </div>
    `, '#2A2A2A', 0);
}

function cancelarPlano(plano) {
    fetch('cancelar_assinatura.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plano: plano })
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            const planName = plano === 'monthly' ? 'Mensal' : 'Anual';
            mostrarNotificacao(`
                <div style="text-align: center;">
                    <div style="font-size: 18px; margin-bottom: 8px;">✅ Plano Cancelado!</div>
                    <div>Seu Plano ${planName} foi cancelado com sucesso</div>
                </div>
            `, '#27c93f', 5000);
            
            // Esconder botão imediatamente
            ocultarNotificacao();
            const container = document.getElementById('planButton');
            if (container) container.innerHTML = '';
            
            // Atualizar dados do plano
            dadosPlano = { plano: 'free' };
        } else {
            mostrarNotificacao('❌ Erro ao cancelar plano: ' + result.message, '#ff5f56', 5000);
        }
    })
    .catch(error => {
        mostrarNotificacao('❌ Erro ao cancelar plano. Tente novamente.', '#ff5f56', 5000);
    });
}

function mostrarNotificacao(message, cor, duracao) {
    const notification = document.getElementById('notification');
    if (!notification) return;
    
    notification.innerHTML = message;
    notification.style.backgroundColor = cor;
    notification.style.display = 'block';
    notification.style.opacity = '1';
    
    if (duracao > 0) {
        setTimeout(() => {
            ocultarNotificacao();
        }, duracao);
    }
}

function ocultarNotificacao() {
    const notification = document.getElementById('notification');
    if (notification) {
        notification.style.display = 'none';
    }
}