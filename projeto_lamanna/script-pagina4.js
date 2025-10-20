function selectPlan(plan) {
    console.log(`Plano selecionado: ${plan}`);
    localStorage.setItem('selectedPlan', plan);
    window.location.href = 'pagina3.html';
}
