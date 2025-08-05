// JavaScript source code

/*
This pen cleverly utilizes SVG filters to create a "Morphing Text" effect. Essentially, it layers 2 text elements on top of each other, and blurs them depending on which text element should be more visible. Once the blurring is applied, both texts are fed through a threshold filter together, which produces the "gooey" effect. Check the CSS - Comment the #container rule's filter out to see how the blurring works!
*/

const elts = {
    text1: document.getElementById("text1"),
    text2: document.getElementById("text2")
};

// The strings to morph between. You can change these to anything you want!
const texts = [
    "HELLO",
    "MY NAME IS",
    "ABDELADIM",
    "AND I AM A",
    "BIM MODELER",
    "WEB",
    "DEVELOPER",
    "A 3D",
    "& GRAPHIC",
    "DESIGNER",
    "MY WORKS",
    "ARE",
    "SIMPLE",
    "CREATIVE",
    "SATISFYING",
    "LET'S TALK!",
];

// Controls the speed of morphing.
const morphTime = 1;
const cooldownTime = 0.25;

let textIndex = texts.length - 1;
let time = new Date();
let morph = 0;
let cooldown = cooldownTime;

elts.text1.textContent = texts[textIndex % texts.length];
elts.text2.textContent = texts[(textIndex + 1) % texts.length];

function doMorph() {
    morph -= cooldown;
    cooldown = 0;

    let fraction = morph / morphTime;

    if (fraction > 1) {
        cooldown = cooldownTime;
        fraction = 1;
    }

    setMorph(fraction);
}

// A lot of the magic happens here, this is what applies the blur filter to the text.
function setMorph(fraction) {
    // Adjust filter and opacity based on fraction
    elts.text2.style.filter = `blur(${Math.min(8 / fraction - 8, 100)}px)`;
    elts.text2.style.opacity = `${Math.pow(fraction, 0.4) * 100}%`;

    fraction = 1 - fraction;
    elts.text1.style.filter = `blur(${Math.min(8 / fraction - 8, 100)}px)`;
    elts.text1.style.opacity = `${Math.pow(fraction, 0.4) * 100}%`;

    elts.text1.textContent = texts[textIndex % texts.length];
    elts.text2.textContent = texts[(textIndex + 1) % texts.length];
}

function doCooldown() {
    morph = 0;

    elts.text2.style.filter = "";
    elts.text2.style.opacity = "100%";

    elts.text1.style.filter = "";
    elts.text1.style.opacity = "0%";
}

// Animation loop, which is called every frame.
function animate() {
    requestAnimationFrame(animate);

    let newTime = new Date();
    let shouldIncrementIndex = cooldown > 0;
    let dt = (newTime - time) / 1000;
    time = newTime;

    cooldown -= dt;

    if (cooldown <= 0) {
        if (shouldIncrementIndex) {
            textIndex++;
        }

        doMorph();
    } else {
        doCooldown();
    }
}

// Responsive design: adjust text size and positioning based on viewport width
function adjustForViewport() {
    const width = window.innerWidth;

    // Ensure the text is centered
    elts.text1.style.display = 'inline-block';
    elts.text2.style.display = 'inline-block';
    elts.text1.style.textAlign = 'center';
    elts.text2.style.textAlign = 'center';

    if (width <= 600) { // Mobile
        elts.text1.style.fontSize = '1.5rem';
        elts.text2.style.fontSize = '1.5rem';
        elts.text1.style.width = '100%';
        elts.text2.style.width = '100%';
    } else if (width <= 1200) { // Tablet/Small desktop
        elts.text1.style.fontSize = '2rem';
        elts.text2.style.fontSize = '2rem';
        elts.text1.style.width = '100%';
        elts.text2.style.width = '100%';
    } else { // Large desktop
        elts.text1.style.fontSize = '3rem';
        elts.text2.style.fontSize = '3rem';
        elts.text1.style.width = '100%';
        elts.text2.style.width = '100%';
    }
}

// Initial setup and event listeners
adjustForViewport();
window.addEventListener('resize', adjustForViewport);

// Start the animation.
animate();
