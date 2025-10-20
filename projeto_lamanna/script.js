// Verificar sessão ao carregar a página
window.addEventListener('load', function() {
    fetch('session.php')
        .then(response => response.json())
        .then(data => {
            if (!data.logged_in) {
                window.location.href = 'pagina1.html';
            } else {
                // Definir nome do usuário
                const userNameElement = document.getElementById('user_name');
                if (userNameElement) {
                    userNameElement.textContent = data.user_name;
                    userNameElement.style.display = 'block';
                    userNameElement.style.color = '#fff';
                }
                
                // Carregar histórico diretamente
                fetch('history.php')
                    .then(response => response.json())
                    .then(historyData => {
                        const historyContainer = document.getElementById('search_history');
                        const historyList = document.getElementById('history_list');
                        
                        if (historyData.history && historyData.history.length > 0) {
                            historyContainer.style.display = 'block';
                            historyList.innerHTML = '';
                            
                            historyData.history.forEach(item => {
                                const li = document.createElement('li');
                                li.style.cssText = 'padding: 8px 10px; color: #ccc; font-size: 0.8rem; border-radius: 6px; margin: 2px 5px; transition: background-color 0.2s; display: flex; align-items: center; justify-content: space-between;';
                                
                                const textSpan = document.createElement('span');
                                textSpan.textContent = item.length > 25 ? item.substring(0, 25) + '...' : item;
                                textSpan.style.cssText = 'flex: 1; cursor: pointer; overflow: hidden;';
                                textSpan.onclick = () => {
                                    document.getElementById('searchInput').value = item;
                                };
                                
                                const deleteBtn = document.createElement('span');
                                deleteBtn.innerHTML = '⋯';
                                deleteBtn.style.cssText = 'color: #999; font-size: 1.2rem; cursor: pointer; padding: 2px 5px; border-radius: 3px; opacity: 1;';
                                deleteBtn.onclick = (e) => {
                                    e.stopPropagation();
                                    showDeleteMenu(e, item, li);
                                };
                                
                                li.appendChild(textSpan);
                                li.appendChild(deleteBtn);
                                
                                li.onmouseover = () => {
                                    li.style.backgroundColor = 'rgba(255,255,255,0.1)';
                                };
                                li.onmouseout = () => {
                                    li.style.backgroundColor = 'transparent';
                                };
                                
                                historyList.appendChild(li);
                            });
                        }
                    })
                    .catch(error => console.log('Erro ao carregar histórico'));
            }
        })
        .catch(error => {
            window.location.href = 'pagina1.html';
        });
});

// Função para carregar histórico de pesquisa
function loadSearchHistory() {
    console.log('Carregando histórico...');
    fetch('history.php')
        .then(response => response.json())
        .then(data => {
            console.log('Dados do histórico:', data);
            const historyContainer = document.getElementById('search_history');
            const historyList = document.getElementById('history_list');
            
            if (data.history && data.history.length > 0) {
                console.log('Mostrando histórico com', data.history.length, 'itens');
                historyContainer.style.display = 'block';
                historyList.innerHTML = '';
                
                data.history.forEach(item => {
                    const li = document.createElement('li');
                    li.style.cssText = 'padding: 8px 10px; color: #ccc; font-size: 0.8rem; border-radius: 6px; margin: 2px 5px; transition: background-color 0.2s; display: flex; align-items: center; justify-content: space-between;';
                    
                    const textSpan = document.createElement('span');
                    textSpan.textContent = item.length > 25 ? item.substring(0, 25) + '...' : item;
                    textSpan.style.cssText = 'flex: 1; cursor: pointer; overflow: hidden;';
                    textSpan.onclick = () => {
                        document.getElementById('searchInput').value = item;
                    };
                    
                    const deleteBtn = document.createElement('span');
                    deleteBtn.innerHTML = '⋯';
                    deleteBtn.style.cssText = 'color: #999; font-size: 1.2rem; cursor: pointer; padding: 2px 5px; border-radius: 3px; opacity: 1;';
                    deleteBtn.onclick = (e) => {
                        e.stopPropagation();
                        showDeleteMenu(e, item, li);
                    };
                    
                    li.appendChild(textSpan);
                    li.appendChild(deleteBtn);
                    
                    li.onmouseover = () => {
                        li.style.backgroundColor = 'rgba(255,255,255,0.1)';
                    };
                    li.onmouseout = () => {
                        li.style.backgroundColor = 'transparent';
                    };
                    
                    historyList.appendChild(li);
                });
            } else {
                console.log('Nenhum histórico encontrado');
            }
        })
        .catch(error => {
            console.log('Erro ao carregar histórico:', error);
        });
}

// Função para salvar no histórico
function saveToHistory(query) {
    fetch('history.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadSearchHistory();
        }
    })
    .catch(error => console.log('Erro ao salvar histórico'));
}

// Função para mostrar menu de exclusão
function showDeleteMenu(event, query, element) {
    const existingMenu = document.querySelector('.delete-menu');
    if (existingMenu) {
        existingMenu.remove();
    }
    
    const menu = document.createElement('div');
    menu.className = 'delete-menu';
    menu.style.cssText = 'position: absolute; background: #1a1a1a; border: 1px solid #444; border-radius: 6px; padding: 5px; z-index: 1003; box-shadow: 0 2px 8px rgba(0,0,0,0.3);';
    
    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Excluir';
    deleteButton.style.cssText = 'background: #dc3545; color: white; border: none; padding: 8px 12px; border-radius: 3px; cursor: pointer; font-size: 0.8rem;';
    deleteButton.onclick = () => {
        deleteHistoryItem(query, element);
        menu.remove();
    };
    
    menu.appendChild(deleteButton);
    document.body.appendChild(menu);
    
    const rect = event.target.getBoundingClientRect();
    menu.style.left = (rect.left - 50) + 'px';
    menu.style.top = (rect.bottom + 5) + 'px';
    
    setTimeout(() => {
        document.addEventListener('click', function closeMenu(e) {
            if (!menu.contains(e.target)) {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            }
        });
    }, 100);
}

// Função para deletar item do histórico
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

document.getElementById('open_btn').addEventListener('click', function () {
    const sidebar = document.getElementById('sidebar');
    const searchHistory = document.getElementById('search_history');
    
    sidebar.classList.toggle('open-sidebar');
    
    // Controlar visibilidade do histórico baseado no estado do sidebar
    if (searchHistory) {
        if (sidebar.classList.contains('open-sidebar')) {
            // Sidebar aberto - mostrar histórico se houver itens
            if (searchHistory.querySelector('#history_list').children.length > 0) {
                searchHistory.style.display = 'block';
            }
        } else {
            // Sidebar fechado - esconder histórico
            searchHistory.style.display = 'none';
        }
    }
});


document.getElementById('mobile-menu-btn').addEventListener('click', function () {
    document.getElementById('sidebar').classList.toggle('open-sidebar');
});


const clipBtn = document.getElementById('clipBtn');
const clipMenu = document.getElementById('clipMenu');

clipBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    clipMenu.style.display = clipMenu.style.display === 'block' ? 'none' : 'block';
});


document.querySelectorAll('.clip-option').forEach(option => {
    option.addEventListener('click', function() {
        const optionType = this.dataset.option;
        console.log('Opção selecionada:', optionType);
        clipMenu.style.display = 'none';
        
        
        const searchInput = document.getElementById('searchInput');
        switch(optionType) {
            case 'think':
                searchInput.placeholder = '🧠 Pensando mais tempo... O que você quer saber?';
                break;
            case 'investigate':
                searchInput.placeholder = '🔍 Investigando a fundo... O que você quer saber?';
                break;
            case 'web':
                searchInput.placeholder = '🌐 Procurando na web... O que você quer saber?';
                break;
            case 'canvas':
                searchInput.placeholder = '🎨 Modo Canvas ativo... O que você quer criar?';
                break;
            case 'onedrive':
                searchInput.placeholder = '📁 OneDrive conectado... O que você quer saber?';
                break;
            case 'sharepoint':
                searchInput.placeholder = '🔗 SharePoint conectado... O que você quer saber?';
                break;
        }
    });
});


document.addEventListener('click', function(event) {
    const sidebar = document.getElementById('sidebar');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const openBtn = document.getElementById('open_btn');
    
   
    if (!clipBtn.contains(event.target) && !clipMenu.contains(event.target)) {
        clipMenu.style.display = 'none';
    }
    
    if (window.innerWidth <= 768 && 
        !sidebar.contains(event.target) && 
        !mobileBtn.contains(event.target) && 
        !openBtn.contains(event.target)) {
        sidebar.classList.remove('open-sidebar');
    }
});

const searchInput = document.getElementById('searchInput');
const originalPlaceholder = searchInput.placeholder;
const searchContainer = document.querySelector('.search');
const main = document.querySelector('main');

searchInput.addEventListener('focus', function() {
    this.style.transition = 'transform 0.3s ease';
    this.style.transform = 'translateY(-20px)';
});

searchInput.addEventListener('blur', function() {
    this.style.transform = 'translateY(0)';
});

searchInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && (this.value.trim() !== '' || this.selectedFiles)) {
        const texto = this.value.trim() || 'Analisar arquivos enviados';
        const files = this.selectedFiles || [];
        
        // Salvar no histórico
        saveToHistory(texto);
        
        
        let chatContainer = document.getElementById('chatContainer');
        if (!chatContainer) {
            chatContainer = document.createElement('div');
            chatContainer.id = 'chatContainer';
            chatContainer.style.cssText = 'max-width: 800px; margin: 0 auto 20px auto; padding: 20px;';
            main.insertBefore(chatContainer, searchContainer);
        }
        
        
        const userMessage = document.createElement('div');
        userMessage.style.cssText = 'display: flex; justify-content: flex-end; margin: 10px 0;';
        
        let messageContent = `<div style="background: #2A2A2A; color: white; padding: 12px 16px; border-radius: 18px 18px 4px 18px; max-width: 70%; word-wrap: break-word;">`;
        
        // Adicionar arquivos se houver
        if (files.length > 0) {
            messageContent += `<div style="margin-bottom: 8px;">`;
            files.forEach(file => {
                const fileIcon = getFileIcon(file.type);
                messageContent += `<div style="display: flex; align-items: center; margin: 2px 0; font-size: 0.9rem;"><span style="margin-right: 5px;">${fileIcon}</span>${file.name}</div>`;
            });
            messageContent += `</div>`;
        }
        
        messageContent += `${texto}</div>`;
        userMessage.innerHTML = messageContent;
        chatContainer.appendChild(userMessage);
        
        
        const aiImage = document.getElementById('aiImage');
        if (aiImage) {
            aiImage.style.display = 'none';
        }
        
        
        userMessage.scrollIntoView({ behavior: 'smooth', block: 'end' });
        
        
        searchContainer.style.transition = 'margin-top 0.5s ease';
        searchContainer.style.marginTop = '565px';
        
        
        setTimeout(() => {
            searchContainer.style.position = 'fixed';
            searchContainer.style.bottom = '20px';
            searchContainer.style.left = '50%';
            searchContainer.style.transform = 'translateX(-50%)';
            searchContainer.style.margin = '0';
            searchContainer.style.zIndex = '1000';
            main.style.paddingBottom = '200px';
        }, 500);
        
        
        const thinking = document.createElement('div');
        thinking.style.cssText = 'display: flex; justify-content: flex-start; margin: 10px 0; align-items: flex-start;';
        thinking.innerHTML = `
            <img src="AI.jpg" style="width: 32px; height: 32px; border-radius: 50%; margin-right: 10px; object-fit: cover;" alt="AI">
            <div style="background: #f3f4f6; color: #374151; padding: 12px 16px; border-radius: 18px 18px 18px 4px; max-width: 70%;">Pensando...</div>
        `;
        chatContainer.appendChild(thinking);
        thinking.scrollIntoView({ behavior: 'smooth', block: 'end' });
        
       
        fetch('gemini.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: texto })
        })
        .then(res => res.json())
        .then(data => {
            chatContainer.removeChild(thinking);
            
           
            const aiResponse = document.createElement('div');
            aiResponse.style.cssText = 'display: flex; justify-content: flex-start; margin: 10px 0; align-items: flex-start;';
            aiResponse.innerHTML = `
                <img src="AI.jpg" style="width: 32px; height: 32px; border-radius: 50%; margin-right: 10px; object-fit: cover;" alt="AI">
                <div style="background: #f3f4f6; color: #374151; padding: 12px 16px; border-radius: 18px 18px 18px 4px; max-width: 70%; word-wrap: break-word;">${data.text || 'Não foi possível obter resposta'}</div>
            `;
            chatContainer.appendChild(aiResponse);
            aiResponse.scrollIntoView({ behavior: 'smooth', block: 'end' });
        })
        .catch(() => {
            chatContainer.removeChild(thinking);
            
            const errorResponse = document.createElement('div');
            errorResponse.style.cssText = 'display: flex; justify-content: flex-start; margin: 10px 0; align-items: flex-start;';
            errorResponse.innerHTML = `
                <img src="AI.jpg" style="width: 32px; height: 32px; border-radius: 50%; margin-right: 10px; object-fit: cover;" alt="AI">
                <div style="background: #f3f4f6; color: #374151; padding: 12px 16px; border-radius: 18px 18px 18px 4px; max-width: 70%;">Erro ao obter resposta da API</div>
            `;
            chatContainer.appendChild(errorResponse);
            errorResponse.scrollIntoView({ behavior: 'smooth', block: 'end' });
        });
        
        
        // Limpar arquivos e input
        this.value = '';
        this.selectedFiles = null;
        this.placeholder = originalPlaceholder;
        fileInput.value = '';
        document.getElementById('pastedImagePreview').style.display = 'none';
    }
});

// Função para obter ícone do arquivo
function getFileIcon(fileType) {
    if (fileType.startsWith('image/')) return '🖼️';
    if (fileType.startsWith('video/')) return '🎥';
    if (fileType === 'application/pdf') return '📄';
    return '📁';
}

searchInput.addEventListener('input', function() {
    if (this.value.length > 0) {
        this.placeholder = '';
    } else {
        this.placeholder = originalPlaceholder;
    }
});


// Funcionalidade de upload de arquivos
const fileBtn = document.getElementById('fileBtn');
const fileInput = document.getElementById('fileInput');

fileBtn.addEventListener('click', function() {
    fileInput.click();
});

fileInput.addEventListener('change', function(e) {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
        displaySelectedFiles(files);
    }
});

// Funcionalidade para colar imagens
searchInput.addEventListener('paste', function(e) {
    const items = e.clipboardData.items;
    const pastedFiles = [];
    
    for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
            const file = items[i].getAsFile();
            if (file) {
                pastedFiles.push(file);
            }
        }
    }
    
    if (pastedFiles.length > 0) {
        e.preventDefault();
        displaySelectedFiles(pastedFiles);
    }
});

function displaySelectedFiles(files) {
    const searchInput = document.getElementById('searchInput');
    const fileNames = files.map(file => file.name).join(', ');
    searchInput.placeholder = `📎 ${files.length} arquivo(s) selecionado(s): ${fileNames.length > 50 ? fileNames.substring(0, 50) + '...' : fileNames}`;
    
    // Mostrar preview se for imagem
    if (files.length === 1 && files[0].type.startsWith('image/')) {
        showImagePreview(files[0]);
    }
    
    // Armazenar arquivos para envio posterior
    searchInput.selectedFiles = files;
}

function showImagePreview(file) {
    const preview = document.getElementById('pastedImagePreview');
    const previewImage = document.getElementById('previewImage');
    const removeBtn = document.getElementById('removePreview');
    
    const reader = new FileReader();
    reader.onload = function(e) {
        previewImage.src = e.target.result;
        preview.style.display = 'block';
    };
    reader.readAsDataURL(file);
    
    removeBtn.onclick = function() {
        preview.style.display = 'none';
        document.getElementById('searchInput').selectedFiles = null;
        document.getElementById('searchInput').placeholder = 'O que você quer saber?';
        document.getElementById('fileInput').value = '';
    };
}

const voiceBtn = document.getElementById("voiceBtn");
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.lang = "pt-BR";
    recognition.interimResults = false;
    recognition.continuous = false;

    function showMicPermissionModal() {
        const modal = document.createElement('div');
        modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 9999;';
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = 'background: white; padding: 30px; border-radius: 10px; text-align: center; max-width: 400px;';
        
        modalContent.innerHTML = `
            <h3>Permitir acesso ao microfone?</h3>
            <p>Este site gostaria de usar seu microfone</p>
            <div style="margin-top: 20px;">
                <button class="allowAlways" style="background: #4f46e5; color: white; border: none; padding: 10px 20px; margin: 5px; border-radius: 5px; cursor: pointer;">Permitir ao acessar o site</button><br>
                <button class="allowOnce" style="background: #6b7280; color: white; border: none; padding: 10px 20px; margin: 5px; border-radius: 5px; cursor: pointer;">Permitir apenas desta vez</button><br>
                <button class="neverAllow" style="background: #ef4444; color: white; border: none; padding: 10px 20px; margin: 5px; border-radius: 5px; cursor: pointer;">Nunca permitir</button>
            </div>
        `;
        
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        modalContent.querySelector('.allowAlways').onclick = () => {
            localStorage.setItem('micPermission', 'always');
            document.body.removeChild(modal);
            startRecognition();
        };
        
        modalContent.querySelector('.allowOnce').onclick = () => {
            document.body.removeChild(modal);
            startRecognition();
        };
        
        modalContent.querySelector('.neverAllow').onclick = () => {
            localStorage.setItem('micPermission', 'never');
            document.body.removeChild(modal);
        };
    }

    function startRecognition() {
        voiceBtn.style.color = '#ef4444';
        recognition.start();
    }

    voiceBtn.addEventListener("click", () => {
        const permission = localStorage.getItem('micPermission');
        if (permission === 'never') {
            alert('Acesso ao microfone foi negado.');
        } else if (permission === 'always') {
            startRecognition();
        } else {
            showMicPermissionModal();
        }
    });

    recognition.addEventListener("start", () => {
        voiceBtn.style.color = '#ef4444';
    });

    recognition.addEventListener("end", () => {
        voiceBtn.style.color = '#4b4b4b';
    });

    recognition.addEventListener("result", (event) => {
        const texto = event.results[0][0].transcript;
        searchInput.value = texto;
        
        
        const enterEvent = new KeyboardEvent('keypress', {
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            which: 13,
            bubbles: true
        });
        searchInput.dispatchEvent(enterEvent);
    });

    recognition.addEventListener("error", (event) => {
        console.log("Erro no reconhecimento: ", event.error);
        voiceBtn.style.color = '#4b4b4b';
    });
} else {
    alert("Seu navegador não suporta reconhecimento de voz.");
}


const modal = document.getElementById('gptModal');
const closeModal = document.getElementById('closeModal');


if (closeModal) {
    closeModal.addEventListener('click', function() {
        modal.style.display = 'none';
    });
}


if (modal) {
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}


document.addEventListener('click', function(e) {
    if (e.target.textContent && e.target.textContent.includes('Escreva para mim')) {
        if (modal) {
            modal.style.display = 'flex';
        }
    }
});