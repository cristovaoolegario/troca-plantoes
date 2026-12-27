// Mostra a escala da abertura antes e depois da troca.
const quadro = document.querySelector('.escala'), botao = document.getElementById('virar'), legenda = document.getElementById('legenda');

botao.addEventListener('click', () => {
  const depois = quadro.dataset.troca === 'antes';
  quadro.dataset.troca = depois ? 'depois' : 'antes';
  legenda.textContent = depois ? 'Depois da troca' : 'Antes da troca';
  botao.textContent = depois ? 'Ver antes da troca' : 'Ver depois da troca';
});
