
document.addEventListener('DOMContentLoaded', function() {

    const searchInput = document.getElementById('searchInput');
    const categoryCards = document.querySelectorAll('.category-card');
    const soundItems = document.querySelectorAll('.sound-item');
    const playButtons = document.querySelectorAll('.play-btn');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const trendingSelect = document.getElementById('trendingSelect');
    
    
    let audioContext;
    let currentAudio = null;
    

    tabButtons.forEach(tab => {
        tab.addEventListener('click', function() {
            tabButtons.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            const tabName = this.dataset.tab;
            console.log(`Switched to ${tabName} tab`);
      
            if (tabName === 'historico') {
                loadHistoryContent();
            } else if (tabName === 'favoritos') {
                loadFavoritesContent();
            } else {
                loadExploreContent();
            }
        });
    });
    

    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        filterSounds(searchTerm);
    });

    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const category = this.dataset.category;
            filterByCategory(category);
            
       
            categoryCards.forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
        });
    });
 
    playButtons.forEach(button => {
        button.addEventListener('click', function() {
            const audioId = this.dataset.audio;
            togglePlayback(this, audioId);
        });
    });
    

    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filterType = this.id.replace('Filter', '');
            showFilterDropdown(filterType, this);
        });
    });
    
  
    trendingSelect.addEventListener('change', function() {
        const sortType = this.value;
        sortSounds(sortType);
    });
    

    function filterSounds(searchTerm) {
        soundItems.forEach(item => {
            const title = item.querySelector('.sound-title').textContent.toLowerCase();
            const category = item.querySelector('.sound-category').textContent.toLowerCase();
            
            if (title.includes(searchTerm) || category.includes(searchTerm)) {
                item.style.display = 'grid';
            } else {
                item.style.display = 'none';
            }
        });
    }
    
    function filterByCategory(category) {
        soundItems.forEach(item => {
            const itemCategory = item.querySelector('.sound-category').textContent.toLowerCase();
            
            if (category === 'all' || itemCategory.includes(category)) {
                item.style.display = 'grid';
            } else {
                item.style.display = 'none';
            }
        });
    }
    
    function togglePlayback(button, audioId) {
        const icon = button.querySelector('i');
        
        if (currentAudio && !currentAudio.paused) {
        
            currentAudio.pause();
            currentAudio.currentTime = 0;
        
            playButtons.forEach(btn => {
                btn.querySelector('i').className = 'fas fa-play';
                btn.classList.remove('playing');
            });
        }
        
        if (button.classList.contains('playing')) {
        
            button.classList.remove('playing');
            icon.className = 'fas fa-play';
        } else {
     
            playAudioPreview(audioId);
            button.classList.add('playing');
            icon.className = 'fas fa-pause';
            
        
            setTimeout(() => {
                button.classList.remove('playing');
                icon.className = 'fas fa-play';
            }, 3000);
        }
    }
    
    function playAudioPreview(audioId) {

        console.log(`Playing audio preview: ${audioId}`);
    
        generateWaveform(audioId);
    }
    
    function generateWaveform(audioId) {
   
        const audioButton = document.querySelector(`[data-audio="${audioId}"]`);
        const canvas = audioButton.closest('.sound-item').querySelector('.waveform-canvas');
        
        if (canvas) {
            drawWaveform(canvas);
        }
    }
    
    function drawWaveform(canvas) {
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = '#3182ce';
        
      
        for (let i = 0; i < width; i += 2) {
            const barHeight = Math.random() * height;
            ctx.fillRect(i, (height - barHeight) / 2, 1, barHeight);
        }
    }
    
    function showFilterDropdown(filterType, button) {
      
        const dropdown = document.createElement('div');
        dropdown.className = 'filter-dropdown';
        dropdown.style.position = 'absolute';
        dropdown.style.top = '100%';
        dropdown.style.left = '0';
        dropdown.style.background = 'white';
        dropdown.style.border = '1px solid #e2e8f0';
        dropdown.style.borderRadius = '8px';
        dropdown.style.padding = '8px';
        dropdown.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
        dropdown.style.zIndex = '1000';
        dropdown.style.minWidth = '150px';
        
        let options = [];
        
        switch(filterType) {
            case 'category':
                options = ['Todos', 'Animais', 'Armas', 'Baixo', 'Braams', 'Clima', 'Cordas', 'Dispositivos', 'Diversos'];
                break;
            case 'repetition':
                options = ['Qualquer', 'Loop', 'One-shot'];
                break;
            case 'duration':
                options = ['Qualquer', 'Curto (< 2s)', 'Médio (2-5s)', 'Longo (> 5s)'];
                break;
        }
        
        options.forEach(option => {
            const optionElement = document.createElement('div');
            optionElement.textContent = option;
            optionElement.style.padding = '8px 12px';
            optionElement.style.cursor = 'pointer';
            optionElement.style.borderRadius = '4px';
            
            optionElement.addEventListener('mouseenter', () => {
                optionElement.style.backgroundColor = '#f7fafc';
            });
            
            optionElement.addEventListener('mouseleave', () => {
                optionElement.style.backgroundColor = 'transparent';
            });
            
            optionElement.addEventListener('click', () => {
                if (window.showToast) {
                    showToast(`Filtro aplicado: ${option}`);
                }
                applyFilter(filterType, option);
                dropdown.remove();
            });
            
            dropdown.appendChild(optionElement);
        });
        
  
        button.style.position = 'relative';
        button.appendChild(dropdown);
        
        
        setTimeout(() => {
            document.addEventListener('click', function closeDropdown(e) {
                if (!button.contains(e.target)) {
                    dropdown.remove();
                    document.removeEventListener('click', closeDropdown);
                }
            });
        }, 0);
    }
    
    function applyFilter(filterType, value) {
        console.log(`Applying ${filterType} filter: ${value}`);
       
    }
    
    function sortSounds(sortType) {
        console.log(`Sorting by: ${sortType}`);
        
    }
    
    function loadHistoryContent() {
        console.log('Loading history content...');
      
    }
    
    function loadFavoritesContent() {
        console.log('Loading favorites content...');
        
    }
    
    function loadExploreContent() {
        console.log('Loading explore content...');
        
    }
    
   
    document.querySelectorAll('.waveform-canvas').forEach(canvas => {
        drawWaveform(canvas);
    });
    

    document.querySelectorAll('.download-btn').forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
         
            const hasPremium = false; 
            
            if (!hasPremium) {
               
                showUpgradeModal();
            } else {
            
                const soundItem = this.closest('.sound-item');
                const soundTitle = soundItem.querySelector('.sound-title').textContent;
                console.log(`Downloading: ${soundTitle}`);
                
            
                this.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-download"></i>';
                    showToast('Download concluído!', 'success');
                }, 2000);
            }
        });
    });
    
    function showUpgradeModal() {
    
        const modal = document.createElement('div');
        modal.style.position = 'fixed';
        modal.style.top = '0';
        modal.style.left = '0';
        modal.style.width = '100%';
        modal.style.height = '100%';
        modal.style.backgroundColor = 'rgba(0,0,0,0.5)';
        modal.style.display = 'flex';
        modal.style.alignItems = 'center';
        modal.style.justifyContent = 'center';
        modal.style.zIndex = '2000';
        
        const modalContent = document.createElement('div');
        modalContent.style.backgroundColor = 'white';
        modalContent.style.padding = '32px';
        modalContent.style.borderRadius = '12px';
        modalContent.style.textAlign = 'center';
        modalContent.style.maxWidth = '400px';
        
        modalContent.innerHTML = `
            <h3 style="margin-bottom: 16px;">Upgrade necessário</h3>
            <p style="margin-bottom: 24px; color: #718096;">Atualize seu plano para baixar efeitos sonoros ilimitados.</p>
            <button onclick="this.closest('.modal').remove()" style="background: #3182ce; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; margin-right: 8px;">Atualizar Plano</button>
            <button onclick="this.closest('.modal').remove()" style="background: #f7fafc; border: 1px solid #e2e8f0; padding: 12px 24px; border-radius: 8px; cursor: pointer;">Cancelar</button>
        `;
        
        modal.className = 'modal';
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }
    
    function showToast(message, type = 'info') {
        if (window.showToast) {
            window.showToast(message);
        } else {
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            toast.style.position = 'fixed';
            toast.style.top = '20px';
            toast.style.right = '20px';
            toast.style.background = 'white';
            toast.style.padding = '16px';
            toast.style.borderRadius = '8px';
            toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
            toast.style.zIndex = '1500';
            toast.textContent = message;
            
            document.body.appendChild(toast);
            
            setTimeout(() => {
                toast.remove();
            }, 3000);
        }
    }
    

    const audioSliders = document.querySelectorAll('.audio-slider');
    audioSliders.forEach(slider => {
        slider.addEventListener('input', function() {
            const label = this.parentElement.querySelector('.control-label').textContent;
            console.log(`${label} set to: ${this.value}%`);
        });
    });

    const modeRadios = document.querySelectorAll('input[name="mode"]');
    modeRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            console.log(`Mode changed to: ${this.value}`);
        });
    });
});