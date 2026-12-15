const filterButtons = document.querySelectorAll('.filter-button');
const activityCards = document.querySelectorAll('.activity-card');
const filterStatus = document.querySelector('.filter-status');
const noResults = document.querySelector('.no-results');

filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const selectedFilter = button.dataset.filter;
        let visibleCount = 0;

        filterButtons.forEach((filterButton) => {
            const isSelected = filterButton === button;
            filterButton.classList.toggle('is-selected', isSelected);
            filterButton.setAttribute('aria-pressed', String(isSelected));
        });

        activityCards.forEach((card) => {
            const tags = card.dataset.tags.split(' ');
            const isVisible = selectedFilter === 'all' || tags.includes(selectedFilter);
            card.hidden = !isVisible;
            if (isVisible) visibleCount += 1;
        });

        filterStatus.textContent = `${visibleCount} ${visibleCount === 1 ? 'idea' : 'ideas'}`;
        noResults.hidden = visibleCount > 0;
    });
});