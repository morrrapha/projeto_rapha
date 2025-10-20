const suggestionButtons = document.querySelectorAll('.suggestion-btn');

suggestionButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        const suggestion = this.textContent.trim();
        console.log(`Sugestão selecionada: ${suggestion}`);
        window.location.href = 'index.html';
    });
});

// Botão "Tenho meu próprio assunto" também vai para index.html
document.querySelector('.btn-link').addEventListener('click', function() {
    window.location.href = 'index.html';
});

function showModal() {
    const modal = document.getElementById('codeModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal() {
    const modal = document.getElementById('codeModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function installCode() {
    console.log('Instalando Claude Code...');
    alert('Em um cenário real, você seria redirecionado para instalar o Claude Code.');
    closeModal();
}

window.addEventListener('click', function(event) {
    const modal = document.getElementById('codeModal');
    if (event.target === modal) {
        closeModal();
    }
});
