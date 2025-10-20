
function loadSearchHistory() {
    fetch('history.php')
        .then(response => response.json())
        .then(historyData => {
            const historyContainer = document.getElementById('search_history');
            const historyList = document.getElementById('history_list');
            
            if (historyData.history && historyData.history.length > 0) {
                historyList.innerHTML = '';
                
                historyData.history.forEach(item => {
                    const li = document.createElement('li');
                    li.style.cssText = 'padding: 5px 0; color: #ccc; font-size: 0.8rem; cursor: pointer; border-bottom: 1px solid rgba(255,255,255,0.1);';
                    li.textContent = item.length > 30 ? item.substring(0, 30) + '...' : item;
                    li.onclick = () => {
                        document.getElementById('searchInput').value = item;
                    };
                    historyList.appendChild(li);
                });
                
                // Mostrar histórico sempre que houver itens
                historyContainer.style.display = 'block';
            }
        })
        .catch(error => console.log('Erro ao carregar histórico'));
}