
async function loadUserData() {
    try {
        const response = await fetch('get_user_data.php');
        const text = await response.text();
        let result;
        try {
            result = JSON.parse(text);
        } catch {
            throw new Error('Resposta inválida do servidor: ' + text);
        }

        const fullNameInput = document.getElementById('fullName');
        if (!fullNameInput) return;

        if (result.success) {
            fullNameInput.value = result.nome;
            fullNameInput.placeholder = result.nome;
        } else {
            fullNameInput.placeholder = 'Nome não encontrado';
            fullNameInput.removeAttribute('readonly');
        }
    } catch (error) {
        const fullNameInput = document.getElementById('fullName');
        if (!fullNameInput) return;
        fullNameInput.placeholder = 'Digite seu nome';
        fullNameInput.removeAttribute('readonly');
        console.error('Erro ao carregar usuário:', error);
    }
}


function mostrarNotificacaoPagamento(message, type = 'success', paymentId = '', planType = '') {
    console.log('Tentando mostrar notificação:', message, type);
    const notification = document.getElementById('notification');
    
    if (!notification) {
        console.error('Elemento notification não encontrado! Criando um...');
        const newNotification = document.createElement('div');
        newNotification.id = 'notification';
        newNotification.className = 'notification';
        newNotification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 10000;
            padding: 20px;
            border-radius: 8px;
            color: white;
            font-size: 16px;
            text-align: center;
            min-width: 300px;
        `;
        document.body.appendChild(newNotification);
        mostrarNotificacaoSimples(newNotification, message, type, paymentId, planType);
        return;
    }

    // Usar a mesma lógica da função auxiliar
    mostrarNotificacaoSimples(notification, message, type, paymentId, planType);
}


function tocarSomSucesso() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
        console.error('Erro ao tocar som:', e);
    }
}


loadUserData();


const planOptions = document.querySelectorAll('.plan-option');
const orderItemType = document.querySelector('.order-item-type');
const orderItemPrice = document.querySelector('.order-item-price');
const subtotalPrices = document.querySelectorAll('.order-row span:last-child');

let selectedPlan = 'monthly';
const prices = {
    monthly: 92,
    annual: 1100
};

planOptions.forEach(option => {
    option.addEventListener('click', function() {
        planOptions.forEach(opt => opt.classList.remove('active'));
        this.classList.add('active');
        selectedPlan = this.getAttribute('data-plan');
        updateOrderDetails();
    });
});

function updateOrderDetails() {
    const price = prices[selectedPlan];
    const planText = selectedPlan === 'monthly' ? 'Mensal' : 'Anual';

    if (orderItemType) orderItemType.textContent = planText;
    if (orderItemPrice) orderItemPrice.textContent = `R$ ${price}`;

    subtotalPrices.forEach(span => span.textContent = `R$ ${price}`);
}


const cardNumberInput = document.getElementById('cardNumber');
if (cardNumberInput) {
    cardNumberInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\s/g, '');
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formattedValue;
    });
}

const expiryInput = document.getElementById('expiry');
if (expiryInput) {
    expiryInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.slice(0, 2) + ' / ' + value.slice(2, 4);
        }
        e.target.value = value;
    });
}

const cvcInput = document.getElementById('cvc');
if (cvcInput) {
    cvcInput.addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/\D/g, '');
    });
}

const zipCodeInput = document.getElementById('zipCode');
if (zipCodeInput) {
    zipCodeInput.addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/\D/g, '');
    });
}

// =======================
// Checkbox de ID fiscal
// =======================
const taxIdCheckbox = document.getElementById('taxIdCheckbox');
const taxIdSelect = document.getElementById('taxIdType');
if (taxIdCheckbox && taxIdSelect) {
    taxIdCheckbox.addEventListener('change', function() {
        taxIdSelect.disabled = !this.checked;
    });
}

// =======================
// Validação do formulário
// =======================
const submitButton = document.getElementById('submitButton');
const termsCheckbox = document.getElementById('termsCheckbox');
const fullNameInput = document.getElementById('fullName');
const countrySelect = document.getElementById('country');
const zipCode = document.getElementById('zipCode');
const cardNumber = document.getElementById('cardNumber');
const expiry = document.getElementById('expiry');
const cvc = document.getElementById('cvc');

function validateForm() {
    if (!submitButton || !termsCheckbox) return;

    const isValid = termsCheckbox.checked;
    submitButton.disabled = !isValid;

    if (isValid) {
        submitButton.style.backgroundColor = '#4a7ba7';
        submitButton.style.cursor = 'pointer';
    } else {
        submitButton.style.backgroundColor = '#5a5a5a';
        submitButton.style.cursor = 'not-allowed';
    }
}

if (termsCheckbox) termsCheckbox.addEventListener('change', validateForm);
if (fullNameInput) fullNameInput.addEventListener('input', validateForm);
if (countrySelect) countrySelect.addEventListener('change', validateForm);
if (zipCode) zipCode.addEventListener('input', validateForm);
if (cardNumber) cardNumber.addEventListener('input', validateForm);
if (expiry) expiry.addEventListener('input', validateForm);
if (cvc) cvc.addEventListener('input', validateForm);

validateForm();


const backButton = document.querySelector('.back-button');
if (backButton) {
    backButton.addEventListener('click', () => window.history.back());
}


if (submitButton) {
    submitButton.addEventListener('click', async function() {
        console.log('Botão clicado!');
        if (submitButton.disabled) {
            console.log('Botão desabilitado');
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = 'Processando...';
        mostrarNotificacaoPagamento('⏳ Processando seu pagamento, aguarde...', 'info');

        const formData = {
            fullName: fullNameInput?.value.trim(),
            country: countrySelect?.value,
            zipCode: zipCode?.value.trim(),
            cardNumber: cardNumber?.value.replace(/\s/g, ''),
            expiry: expiry?.value.replace(/\s/g, ''),
            cvc: cvc?.value,
            plan: selectedPlan,
            taxId: (taxIdCheckbox && taxIdCheckbox.checked && taxIdSelect) ? taxIdSelect.value : null
        };

        try {
            const response = await fetch('processar_pagamento.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const text = await response.text();
            let result;
            try {
                result = JSON.parse(text);
            } catch {
                throw new Error('Resposta inválida: ' + text);
            }

            if (result.success) {
                mostrarNotificacaoPagamento('Pagamento Confirmado!', 'success', result.payment_id, selectedPlan);
                // Redirecionar após notificação
                setTimeout(() => {
                    console.log('Redirecionando para index.html...');
                    window.location.href = 'index.html';
                }, 4000);
            } else {
                mostrarNotificacaoPagamento('❌ Erro no Pagamento: ' + result.message, 'error');
            }
        } catch (error) {
            mostrarNotificacaoPagamento('❌ Erro ao processar pagamento. Tente novamente.', 'error');
            console.error('Erro:', error);
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Assinar';
            validateForm();
        }
    });
} else {
    console.error('Botão submitButton não encontrado!');
}

// Função auxiliar para notificação simples
function mostrarNotificacaoSimples(element, message, type, paymentId = '', planType = '') {
    let content = '';
    
    if (type === 'success') {
        const planName = planType === 'annual' ? 'Anual' : 'Mensal';
        content = `
            <div style="text-align: center;">
                <div style="font-size: 20px; margin-bottom: 8px;">✅ Pagamento Confirmado!</div>
                <div style="font-size: 14px; opacity: 0.9;">Plano ${planName} ativado com sucesso</div>
                <div style="font-size: 12px; margin-top: 8px; opacity: 0.7;">ID: ${paymentId}</div>
            </div>
        `;
        tocarSomSucesso();
    } else {
        content = `<div style="text-align: center;">${message}</div>`;
    }
    
    element.innerHTML = content;
    element.className = 'notification ' + type;
    element.style.display = 'block';
    element.style.opacity = '0';
    element.style.transform = 'translateY(-20px)';
    
    setTimeout(() => {
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
    }, 10);
    
    setTimeout(() => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(-20px)';
        setTimeout(() => {
            element.style.display = 'none';
        }, 300);
    }, type === 'success' ? 7000 : 5000);
}