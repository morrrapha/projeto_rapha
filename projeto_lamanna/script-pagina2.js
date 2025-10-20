let selectedTopics = [];
const topicButtons = document.querySelectorAll('.topic-btn');
const continueBtn = document.getElementById('continueBtn2');

topicButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        const topic = this.getAttribute('data-topic');
        
        if (this.classList.contains('selected')) {
            this.classList.remove('selected');
            selectedTopics = selectedTopics.filter(t => t !== topic);
        } else {
            if (selectedTopics.length < 3) {
                this.classList.add('selected');
                selectedTopics.push(topic);
            }
        }
        
        if (selectedTopics.length === 3) {
            continueBtn.disabled = false;
        } else {
            continueBtn.disabled = true;
        }
    });
});

continueBtn.addEventListener('click', function() {
    if (selectedTopics.length === 3) {
        window.location.href = 'pagina5.html';
    }
});
