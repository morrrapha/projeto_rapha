// Gerenciador de Planos
class PlanManager {
    constructor() {
        this.init();
    }

    async init() {
        await this.checkUserPlan();
        this.setupSidebarObserver();
    }

    isSidebarOpen() {
        const sidebar = document.getElementById('sidebar');
        if (!sidebar) return true; // Se não encontrar, assume que está aberta
        
        // Verificar se sidebar não tem classe 'closed' ou similar
        // Por padrão, assume que está aberta
        const sidebarRect = sidebar.getBoundingClientRect();
        const isOpen = sidebarRect.width > 100; // Se largura > 100px, está aberta
        
        console.log('Largura sidebar:', sidebarRect.width, 'Aberta:', isOpen);
        return isOpen;
    }

    setupSidebarObserver() {
        // Observar mudanças no botão de abrir/fechar sidebar
        const openBtn = document.getElementById('open_btn');
        if (openBtn) {
            openBtn.addEventListener('click', () => {
                setTimeout(() => {
                    this.checkUserPlan(); // Recheck para mostrar/ocultar botão
                }, 300); // Aguardar animação
            });
        }
    }

    async checkUserPlan() {
        try {
            console.log('Verificando plano do usuário...');
            const response = await fetch('verificar_plano.php');
            const result = await response.json();
            
            console.log('Resultado do plano:', result);
            
            if (result.success) {
                this.updatePlanButton(result);
            } else {
                console.error('Erro na resposta:', result.message);
            }
        } catch (error) {
            console.error('Erro ao verificar plano:', error);
        }
    }

    updatePlanButton(planData) {
        console.log('Atualizando botão do plano com dados:', planData);
        const buttonContainer = document.getElementById('planButton');
        
        if (!buttonContainer) {
            console.error('Elemento planButton não encontrado!');
            return;
        }
        
        console.log('Elemento planButton encontrado, criando botão...');
        
        if (planData.plano === 'free' || !planData.plano) {
            // Usuário gratuito - mostrar botão de upgrade
            buttonContainer.innerHTML = `
                <button onclick="planManager.showUpgradeOptions()" style="
                    width: 100%;
                    background: linear-gradient(45deg, #4a7ba7, #5a8bc7);
                    color: white;
                    border: none;
                    padding: 8px 12px;
                    border-radius: 6px;
                    font-size: 12px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                " onmouseover="this.style.opacity='0.9'" onmouseout="this.style.opacity='1'">
                    ⭐ Fazer Upgrade
                </button>
            `;
        } else {
            // Usuário com plano pago - mostrar botão de cancelar
            const planName = planData.plano === 'monthly' ? 'Mensal' : 'Anual';
            buttonContainer.innerHTML = `
                <button onclick="planManager.showCancelConfirmation('${planData.plano}')" style="
                    width: 100%;
                    background: #ff5f56;
                    color: white;
                    border: none;
                    padding: 8px 12px;
                    border-radius: 6px;
                    font-size: 12px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                " onmouseover="this.style.opacity='0.9'" onmouseout="this.style.opacity='1'">
                    ❌ Cancelar ${planName}
                </button>
            `;
        }
    }

    showUpgradeOptions() {
        // Criar modal de upgrade
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            z-index: 10001;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        modal.innerHTML = `
            <div style="
                background: #2a2a2a;
                padding: 30px;
                border-radius: 15px;
                text-align: center;
                max-width: 400px;
                color: white;
            ">
                <h2 style="margin-bottom: 20px;">Escolha seu Plano</h2>
                <div style="display: flex; gap: 15px; margin-bottom: 20px;">
                    <button onclick="window.location.href='pagamento.html'" style="
                        flex: 1;
                        background: #4a7ba7;
                        color: white;
                        border: none;
                        padding: 15px;
                        border-radius: 8px;
                        cursor: pointer;
                        font-weight: 600;
                    ">
                        Plano Pro<br>
                        <small>R$ 92/mês</small>
                    </button>
                    <button onclick="window.location.href='pagamentos.php'" style="
                        flex: 1;
                        background: #27c93f;
                        color: white;
                        border: none;
                        padding: 15px;
                        border-radius: 8px;
                        cursor: pointer;
                        font-weight: 600;
                    ">
                        Plano Max<br>
                        <small>R$ 550/mês</small>
                    </button>
                </div>
                <button onclick="this.parentElement.parentElement.remove()" style="
                    background: #666;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                ">Cancelar</button>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    showCancelConfirmation(planType) {
        const planName = planType === 'monthly' ? 'Mensal' : 'Anual';
        
        this.showNotification(`
            <div style="text-align: center;">
                <div style="font-size: 18px; margin-bottom: 15px;">⚠️ Confirmar Cancelamento</div>
                <div style="margin-bottom: 20px;">Tem certeza que deseja cancelar seu Plano ${planName}?</div>
                <div style="display: flex; gap: 10px; justify-content: center;">
                    <button onclick="planManager.cancelPlan('${planType}')" style="
                        background: #ff5f56;
                        color: white;
                        border: none;
                        padding: 8px 15px;
                        border-radius: 5px;
                        cursor: pointer;
                        font-weight: 600;
                    ">Sim, Cancelar</button>
                    <button onclick="planManager.hideNotification()" style="
                        background: #666;
                        color: white;
                        border: none;
                        padding: 8px 15px;
                        border-radius: 5px;
                        cursor: pointer;
                    ">Não</button>
                </div>
            </div>
        `, 'warning', 0);
    }

    async cancelPlan(planType) {
        try {
            const response = await fetch('cancelar_assinatura.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ plano: planType })
            });
            
            const result = await response.json();
            
            if (result.success) {
                const planName = planType === 'monthly' ? 'Mensal' : 'Anual';
                this.showNotification(`
                    <div style="text-align: center;">
                        <div style="font-size: 18px; margin-bottom: 8px;">✅ Plano Cancelado!</div>
                        <div>Seu Plano ${planName} foi cancelado com sucesso</div>
                    </div>
                `, 'success', 5000);
                
                // Atualizar botão após 2 segundos
                setTimeout(() => {
                    this.checkUserPlan();
                }, 2000);
            } else {
                this.showNotification('❌ Erro ao cancelar plano: ' + result.message, 'error');
            }
        } catch (error) {
            this.showNotification('❌ Erro ao cancelar plano. Tente novamente.', 'error');
        }
    }

    showNotification(message, type = 'success', duration = 5000) {
        const notification = document.getElementById('notification');
        if (!notification) return;
        
        let bgColor = '#27c93f';
        if (type === 'error') bgColor = '#ff5f56';
        if (type === 'warning') bgColor = '#ffbd2e';
        if (type === 'info') bgColor = '#4a7ba7';
        
        notification.innerHTML = message;
        notification.style.backgroundColor = bgColor;
        notification.style.display = 'block';
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(-20px)';
        
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateY(0)';
        }, 10);
        
        if (duration > 0) {
            setTimeout(() => {
                this.hideNotification();
            }, duration);
        }
    }

    hideNotification() {
        const notification = document.getElementById('notification');
        if (notification) {
            notification.style.opacity = '0';
            notification.style.transform = 'translateY(-20px)';
            setTimeout(() => {
                notification.style.display = 'none';
            }, 300);
        }
    }
}

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    window.planManager = new PlanManager();
});

// Observar mudanças na sidebar para mobile
if (window.matchMedia) {
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    mediaQuery.addListener(() => {
        if (window.planManager) {
            setTimeout(() => {
                window.planManager.checkUserPlan();
            }, 300);
        }
    });
}