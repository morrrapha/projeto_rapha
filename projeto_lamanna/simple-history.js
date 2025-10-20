// Sistema simples de histórico
let historyLoaded = false;

function showDeleteMenu(event, query, element) {
    // Remove menu anterior se existir
    const existingMenu = document.querySelector('.delete-menu');
    if (existingMenu) {
        existingMenu.remove();
    }
    
    const menu = document.createElement('div');
    menu.className = 'delete-menu';
    menu.style.cssText = 'position: absolute; background: #1a1a1a; border: 1px solid #444; border-radius: 6px; padding: 5px; z-index: 1000; box-shadow: 0 2px 8px rgba(0,0,0,0.3);';
    
    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Excluir';
    deleteButton.style.cssText = 'background: #dc3545; color: white; border: none; padding: 4px 8px; border-radius: 3px; cursor: pointer; font-size: 0.7rem;';
    deleteButton.onclick = () => {
        deleteHistoryItem(query, element);
        menu.remove();
    };
    
    menu.appendChild(deleteButton);
    document.body.appendChild(menu);
    
    // Posicionar o menu
    const rect = event.target.getBoundingClientRect();
    menu.style.left = (rect.left - 50) + 'px';
    menu.style.top = (rect.bottom + 5) + 'px';
    
    // Fechar menu ao clicar fora
    setTimeout(() => {
        document.addEventListener('click', function closeMenu(e) {
            if (!menu.contains(e.target)) {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            }
        });
    }, 100);
}

function deleteHistoryItem(query, element) {
    fetch('delete_history.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            element.remove();
        }
    })
    .catch(error => console.log('Erro ao deletar:', error));
}

function saveAndShowHistory(query) {
    console.log('Salvando:', query);
    
    fetch('history.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query })
    })
    .then(response => response.json())
    .then(data => {
        console.log('Salvo:', data);
        showHistory();
    })
    .catch(error => console.log('Erro ao salvar:', error));
}

function showHistory() {
    fetch('history.php')
        .then(response => response.json())
        .then(data => {
            console.log('Histórico recebido:', data);
            
            const historyContainer = document.getElementById('search_history');
            const historyList = document.getElementById('history_list');
            
            if (historyContainer && historyList) {
                historyContainer.style.display = 'block';
                historyList.innerHTML = '';
                
                if (data.history && data.history.length > 0) {
                    data.history.forEach((item, index) => {
                        const li = document.createElement('li');
                        li.style.cssText = 'padding: 8px 10px; color: #ccc; font-size: 0.8rem; cursor: pointer; border-radius: 6px; margin: 2px 5px; transition: background-color 0.2s; display: flex; align-items: center;';
                        
                        const deleteBtn = document.createElement('span');
                        deleteBtn.textContent = '⋯';
                        deleteBtn.style.cssText = 'color: #999; font-size: 1rem; padding: 2px 5px; border-radius: 3px; opacity: 0; transition: opacity 0.2s; margin-right: 8px;';
                        deleteBtn.onclick = (e) => {
                            e.stopPropagation();
                            showDeleteMenu(e, item, li);
                        };
                        
                        const textSpan = document.createElement('span');
                        textSpan.textContent = item.length > 18 ? item.substring(0, 18) + '...' : item;
                        textSpan.style.cssText = 'flex: 1; overflow: hidden;';
                        textSpan.onclick = () => {
                            document.getElementById('searchInput').value = item;
                        };
                        
                        li.appendChild(deleteBtn);
                        li.appendChild(textSpan);
                        
                        li.onmouseover = () => {
                            li.style.backgroundColor = 'rgba(255,255,255,0.1)';
                            deleteBtn.style.opacity = '1';
                        };
                        li.onmouseout = () => {
                            li.style.backgroundColor = 'transparent';
                            deleteBtn.style.opacity = '0';
                        };
                        
                        historyList.appendChild(li);
                    });
                } else {
                    historyList.innerHTML = '<li style="padding: 5px 0; color: #999; font-size: 0.8rem;">Nenhuma pesquisa</li>';
                }
            }
        })
        .catch(error => console.log('Erro ao carregar:', error));
}

// Interceptar Enter no campo de pesquisa
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' && this.value.trim() !== '') {
                    const query = this.value.trim();
                    saveAndShowHistory(query);
                }
            });
            console.log('Listener adicionado ao campo de pesquisa');
        }
        
        // Carregar histórico inicial
        showHistory();
    }, 2000);
});