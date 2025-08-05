// JavaScript source code
/*script slider start */

document.addEventListener('DOMContentLoaded', (event) => {
    const slides = document.querySelectorAll('.slide');
    
    const adjustSlidesForSmallScreens = () => {
        const isSmallScreen = window.innerWidth < 450;

        slides.forEach((slide, index) => {
            const height = isSmallScreen ? '250px' ;
            const hoverHeight = isSmallScreen ? '275px' : '375px';

            slide.style.height = height; // Set initial height for small screens

            slide.addEventListener('mouseenter', () => {
                const prevIndex = index > 0 ? index - 1 : slides.length - 1;
                const nextIndex = index < slides.length - 1 ? index + 1 : 0;

                slides[prevIndex].style.height = hoverHeight; // Increase height of previous slide
                slides[prevIndex].style.borderRadius = '10px'; // Maintain border-radius of previous slide

                slides[nextIndex].style.height = hoverHeight; // Increase height of next slide
                slides[nextIndex].style.borderRadius = '10px'; // Maintain border-radius of next slide
            });

            slide.addEventListener('mouseleave', () => {
                const prevIndex = index > 0 ? index - 1 : slides.length - 1;
                const nextIndex = index < slides.length - 1 ? index + 1 : 0;

                slides[prevIndex].style.height = height; // Reset height of previous slide
                slides[prevIndex].style.borderRadius = '10px'; // Maintain border-radius of previous slide

                slides[nextIndex].style.height = height; // Reset height of next slide
                slides[nextIndex].style.borderRadius = '10px'; // Maintain border-radius of next slide
            });
        });
    };

    adjustSlidesForSmallScreens(); // Initial adjustment

    window.addEventListener('resize', adjustSlidesForSmallScreens); // Adjust on window resize
});
/*script slider end */
  