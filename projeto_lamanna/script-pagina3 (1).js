const termsCheckbox = document.getElementById('termsCheckbox');
const emailCheckbox = document.getElementById('emailCheckbox');
const continueBtn = document.getElementById('continueBtn3');

function checkFormValidity() {
    continueBtn.disabled = !termsCheckbox.checked;
}

termsCheckbox.addEventListener('change', checkFormValidity);
emailCheckbox.addEventListener('change', checkFormValidity);

continueBtn.addEventListener('click', function() {
    if (termsCheckbox.checked) {
        window.location.href = 'pagina4.html';
    }
});
