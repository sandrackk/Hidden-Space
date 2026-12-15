const scrollToMapButton = document.querySelector('.scroll-to-map');
const dateSpotSection = document.getElementById('find-date-spot');

if (scrollToMapButton && dateSpotSection) {
    scrollToMapButton.addEventListener('click', () => {
        const startY = window.scrollY;
        const distance = dateSpotSection.getBoundingClientRect().top;
        const startTime = performance.now();
        const duration = 800;

        const animateScroll = (currentTime) => {
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3);

            window.scrollTo(0, startY + distance * easedProgress);

            if (progress < 1) {
                window.requestAnimationFrame(animateScroll);
            }
        };

        window.requestAnimationFrame(animateScroll);
    });
}
