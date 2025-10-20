
window.addEventListener('load', function() {
    fetch('session.php')
        .then(response => response.json())
        .then(data => {
            if (!data.logged_in) {
                window.location.href = 'login.html';
            } else {
          
                const userNameElement = document.getElementById('user_name');
                if (userNameElement) {
                    userNameElement.textContent = data.user_name;
                    userNameElement.style.display = 'block';
                    userNameElement.style.color = '#fff';
                }
                
       
                fetch('history.php')
                    .then(response => response.json())
                    .then(historyData => {
                        const historyContainer = document.getElementById('search_history');
                        const historyList = document.getElementById('history_list');
                        
                        if (historyData.history && historyData.history.length > 0) {
                            historyList.innerHTML = '';
                            
                         
                            historyContainer.style.display = 'block';
                            
                            historyData.history.forEach(item => {
                                const li = document.createElement('li');
                                li.style.cssText = 'padding: 5px 0; color: #ccc; font-size: 0.8rem; cursor: pointer; border-bottom: 1px solid rgba(255,255,255,0.1);';
                                li.textContent = item.length > 30 ? item.substring(0, 30) + '...' : item;
                                li.onclick = () => {
                                    document.getElementById('searchInput').value = item;
                                };
                                historyList.appendChild(li);
                            });
                        }
                    })
                    .catch(error => console.log('Erro ao carregar histórico'));
            }
        })
        .catch(error => {
            window.location.href = 'login.html';
        });
});