let currentIndex = 0;

const slider = document.querySelector('.service-slider');
const slides = document.querySelectorAll('.ser-slide');

function autoSlide() {
    currentIndex++;
    if (currentIndex >= slides.length) {
        currentIndex = 0;
    }
    slider.style.transform = `translateX(-${currentIndex * 100}%)`;
}

setInterval(autoSlide, 3000); // Change slide every 3 seconds
