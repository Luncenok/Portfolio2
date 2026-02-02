/**
 * Genesis Portfolio - Generative Utopian Portfolio
 * 
 * This script dynamically creates a portfolio website where all visual elements
 * are randomly generated on each page load.
 * 
 * Content is loaded from portfolio-data.json, and the visual presentation
 * (colors, shapes, animations) is generated dynamically.
 */

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Generates a random number between min and max (inclusive)
 */
function random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates a random floating point number between min and max
 */
function randomFloat(min, max) {
    return Math.random() * (max - min) + min;
}

/**
 * Returns a random item from an array
 */
function randomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}

/**
 * Clamps a value between min and max
 */
function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

/**
 * Converts HSL values to a CSS color string
 */
function hslToString(h, s, l, a = 1) {
    return `hsla(${h}, ${s}%, ${l}%, ${a})`;
}

/**
 * Generates a random HSL color with constraints for utopian aesthetic
 */
function randomHSL(hueMin = 0, hueMax = 360, satMin = 70, satMax = 90, lightMin = 60, lightMax = 85) {
    const h = random(hueMin, hueMax);
    const s = random(satMin, satMax);
    const l = random(lightMin, lightMax);
    return { h, s, l };
}

/**
 * Creates a CSS variable and sets it in the document root
 */
function setCSSVariable(name, value) {
    document.documentElement.style.setProperty(name, value);
}

// =============================================================================
// COLOR GENERATION
// =============================================================================

/**
 * Generates a harmonious color palette in the utopian aesthetic
 * Returns an object with color variables
 */
function generateUtopianPalette() {
    // Utopian palettes tend to use bright, optimistic colors
    // We'll select a base hue and create variations around it

    // Randomly choose one of several utopian color strategies
    const colorStrategy = random(1, 4);
    let palette = {};
    
    switch (colorStrategy) {
        case 1: // Analogous colors - serene, harmonious
            const baseHue1 = random(180, 270); // Blues and purples are common in utopian designs
            palette = {
                primary: randomHSL(baseHue1, baseHue1 + 20),
                secondary: randomHSL(baseHue1 + 30, baseHue1 + 50),
                accent: randomHSL(baseHue1 + 140, baseHue1 + 180), // Complementary pop
                text: { h: 0, s: 0, l: random(10, 20) }, // Dark but not black
                background: { h: baseHue1, s: random(10, 30), l: random(92, 98) }, // Very light version of base
                card: { h: 0, s: 0, l: 100, a: 0.5 } // Translucent white
            };
            break;
            
        case 2: // Nature-inspired - greens, blues, earth tones
            const baseHue2 = random(140, 210); // Green to blue range
            palette = {
                primary: randomHSL(baseHue2, baseHue2 + 20, 60, 80),
                secondary: randomHSL(baseHue2 - 120, baseHue2 - 80, 60, 80), // Earthy complement
                accent: randomHSL(baseHue2 + 30, baseHue2 + 60, 80, 90),
                text: { h: 0, s: 0, l: random(15, 25) },
                background: { h: baseHue2, s: random(5, 15), l: random(94, 98) },
                card: { h: 0, s: 0, l: 100, a: 0.5 }
            };
            break;
            
        case 3: // Pastel utopia - soft, gentle colors
            const baseHue3 = random(0, 360); // Any hue can work for pastels
            palette = {
                primary: randomHSL(baseHue3, baseHue3 + 20, 50, 70, 70, 85),
                secondary: randomHSL(baseHue3 + 40, baseHue3 + 80, 50, 70, 70, 85),
                accent: randomHSL(baseHue3 + 180, baseHue3 + 220, 70, 90, 65, 75),
                text: { h: 0, s: 0, l: random(20, 30) }, // Softer text for pastel theme
                background: { h: baseHue3, s: random(10, 20), l: random(94, 98) },
                card: { h: 0, s: 0, l: 100, a: 0.5 } // More translucent cards
            };
            break;
            
        case 4: // Tech optimism - vibrant blues, purples with bright accents
            const baseHue4 = random(210, 280); // Blue to purple range
            palette = {
                primary: randomHSL(baseHue4, baseHue4 + 20, 70, 90),
                secondary: randomHSL(baseHue4 - 30, baseHue4 - 10, 70, 90),
                accent: randomHSL(random(20, 40), random(40, 60), 90, 100, 55, 65), // Vibrant orange/yellow accents
                text: { h: 0, s: 0, l: random(15, 25) },
                background: { h: baseHue4, s: random(5, 15), l: random(96, 99) },
                card: { h: 0, s: 0, l: 100, a: 0.5 }
            };
            break;
    }
    
    // Enforce contrast ratios
    palette = ensureAccessiblePalette(palette);
    
    return palette;
}

/**
 * Ensures the palette meets WCAG AA standards (4.5:1 contrast ratio)
 */
function ensureAccessiblePalette(palette) {
    const minRatio = 4.5;
    
    // 1. Ensure Text vs Background
    // Darken text if needed
    let safety = 0;
    while (getContrastRatio(palette.text, palette.background) < minRatio && safety < 20) {
        palette.text.l = Math.max(0, palette.text.l - 5);
        safety++;
    }
    
    // 2. Ensure Primary vs Background (for links, text headings)
    // Darken primary if needed
    safety = 0;
    while (getContrastRatio(palette.primary, palette.background) < minRatio && safety < 50) {
        palette.primary.l = Math.max(0, palette.primary.l - 2);
        safety++;
    }
    
    // 3. Ensure Primary vs White (for buttons/tags with white text)
    // If primary is too light for white text, we might need to darken it further,
    // OR we might need to conditionally change the text color on primary elements.
    // For this generic implementation, we'll try to keep primary dark enough for white text.
    const white = { h: 0, s: 0, l: 100 };
    safety = 0;
    while (getContrastRatio(palette.primary, white) < minRatio && safety < 50) {
        palette.primary.l = Math.max(0, palette.primary.l - 2);
        safety++;
    }

    // 4. Ensure Accent vs Background (for name gradient)
    safety = 0;
    while (getContrastRatio(palette.accent, palette.background) < minRatio && safety < 50) {
        palette.accent.l = Math.max(0, palette.accent.l - 2);
        safety++;
    }

    // 5. Ensure Secondary vs Background (end of name gradient)
    safety = 0;
    while (getContrastRatio(palette.secondary, palette.background) < minRatio && safety < 50) {
        palette.secondary.l = Math.max(0, palette.secondary.l - 2);
        safety++;
    }

    return palette;
}

// =============================================================================
// COLOR ACCESSIBILITY HELPERS
// =============================================================================

/**
 * Calculates the contrast ratio between two HSL colors
 * Returns a value between 1 and 21
 */
function getContrastRatio(hsl1, hsl2) {
    const l1 = getLuminance(hslToRgb(hsl1.h, hsl1.s, hsl1.l));
    const l2 = getLuminance(hslToRgb(hsl2.h, hsl2.s, hsl2.l));
    
    const lightest = Math.max(l1, l2);
    const darkest = Math.min(l1, l2);
    
    return (lightest + 0.05) / (darkest + 0.05);
}

/**
 * Calculates the relative luminance of an RGB color
 * Formula from WCAG 2.0
 */
function getLuminance(rgb) {
    const a = [rgb.r, rgb.g, rgb.b].map(v => {
        v /= 255;
        return v <= 0.03928
            ? v / 12.92
            : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

/**
 * Converts HSL to RGB
 * Assumes h, s, and l are contained in [0, 360], [0, 100], [0, 100]
 * Returns object {r, g, b} in range [0, 255]
 */
function hslToRgb(h, s, l) {
    s /= 100;
    l /= 100;

    let c = (1 - Math.abs(2 * l - 1)) * s,
        x = c * (1 - Math.abs(((h / 60) % 2) - 1)),
        m = l - c / 2,
        r = 0,
        g = 0,
        b = 0;

    if (0 <= h && h < 60) {
        r = c; g = x; b = 0;
    } else if (60 <= h && h < 120) {
        r = x; g = c; b = 0;
    } else if (120 <= h && h < 180) {
        r = 0; g = c; b = x;
    } else if (180 <= h && h < 240) {
        r = 0; g = x; b = c;
    } else if (240 <= h && h < 300) {
        r = x; g = 0; b = c;
    } else if (300 <= h && h < 360) {
        r = c; g = 0; b = x;
    }

    return {
        r: Math.round((r + m) * 255),
        g: Math.round((g + m) * 255),
        b: Math.round((b + m) * 255)
    };
}

/**
 * Applies the generated palette to CSS variables
 */
function applyColorPalette(palette) {
    // Convert HSL objects to strings and set as CSS variables
    setCSSVariable('--primary-color', hslToString(palette.primary.h, palette.primary.s, palette.primary.l));
    setCSSVariable('--secondary-color', hslToString(palette.secondary.h, palette.secondary.s, palette.secondary.l));
    setCSSVariable('--accent-color', hslToString(palette.accent.h, palette.accent.s, palette.accent.l));
    setCSSVariable('--text-color', hslToString(palette.text.h, palette.text.s, palette.text.l));
    setCSSVariable('--background-color', hslToString(palette.background.h, palette.background.s, palette.background.l));
    setCSSVariable('--card-color', hslToString(palette.card.h, palette.card.s, palette.card.l, palette.card.a));
    
    // Generate gradients
    const backgroundGradient = generateGradient(palette.background, 3);
    const accentGradient = generateGradient(palette.accent, 2, palette.secondary);
    
    setCSSVariable('--background-gradient', backgroundGradient);
    setCSSVariable('--accent-gradient', accentGradient);
}

/**
 * Generates a CSS gradient string with multiple color stops
 */
function generateGradient(baseColor, stops = 2, endColor = null) {
    const angle = random(0, 360);
    let gradient = `linear-gradient(${angle}deg, `;
    const colorStops = [];
    
    // Start with base color
    colorStops.push(`${hslToString(baseColor.h, baseColor.s, baseColor.l)} 0%`);
    
    // Create intermediate stops
    for (let i = 1; i < stops; i++) {
        const percent = Math.round((i / stops) * 100);
        
        if (endColor && i === stops - 1) {
            // Use end color for final stop if provided
            colorStops.push(`${hslToString(endColor.h, endColor.s, endColor.l)} ${percent}%`);
        } else {
            // Create variation of base color
            const hueShift = random(-20, 20);
            const satShift = random(-10, 10);
            const lightShift = random(-10, 10);
            
            const h = clamp(baseColor.h + hueShift, 0, 360);
            const s = clamp(baseColor.s + satShift, 0, 100);
            const l = clamp(baseColor.l + lightShift, 0, 100);
            
            colorStops.push(`${hslToString(h, s, l)} ${percent}%`);
        }
    }
    
    // Add final stop if not already added
    if (!endColor) {
        colorStops.push(`${hslToString(baseColor.h, baseColor.s, baseColor.l)} 100%`);
    } else {
        colorStops.push(`${hslToString(endColor.h, endColor.s, endColor.l)} 100%`);
    }
    
    return gradient + colorStops.join(', ') + ')';
}

// =============================================================================
// SVG SHAPE GENERATION
// =============================================================================

/**
 * Generates random SVG shapes for the background
 */
function generateBackgroundShapes(container, palette, count = 20) {
    // Clear any existing shapes
    container.innerHTML = '';
    
    for (let i = 0; i < count; i++) {
        const shapeType = random(1, 3);
        let shape;
        
        switch (shapeType) {
            case 1:
                shape = generateBlob(palette);
                break;
            case 2:
                shape = generateStarburst(palette);
                break;
            case 3:
                shape = generateGeometricPattern(palette);
                break;
        }
        
        container.appendChild(shape);
    }
}

/**
 * Generates a random blob shape as an SVG element
 */
function generateBlob(palette) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    
    // Random position and size
    const size = random(300, 600);
    const x = randomFloat(-100, window.innerWidth - size + 100);
    const y = randomFloat(-100, window.innerHeight - size + 100);
    
    // Set SVG attributes
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.setAttribute('viewBox', '-50 -50 300 300');
    svg.style.position = 'absolute';
    svg.style.left = `${x}px`;
    svg.style.top = `${y}px`;
    svg.style.opacity = randomFloat(0.1, 0.3);
    svg.style.overflow = 'visible';
    
    // Generate random color based on palette
    const baseColor = randomItem([palette.primary, palette.secondary, palette.accent]);
    
    // Create a color variation
    const hueShift = random(-20, 20);
    const satShift = random(-10, 10);
    const lightShift = random(0, 20); // Always brighter for background blobs
    
    const fillColor = hslToString(
        clamp(baseColor.h + hueShift, 0, 360),
        clamp(baseColor.s + satShift, 20, 100),
        clamp(baseColor.l + lightShift, 50, 95)
    );
    
    // Generate blob path
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill', fillColor);
    
    // Generate a random blob path using bezier curves
    const points = random(5, 8); // Number of points for the blob
    let d = 'M 100 100';
    
    for (let i = 0; i < points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const radius = random(50, 100);
        
        const x = 100 + Math.cos(angle) * radius;
        const y = 100 + Math.sin(angle) * radius;
        
        // Control points for bezier curve
        const cp1x = 100 + Math.cos(angle - 0.5) * radius * randomFloat(0.8, 1.2);
        const cp1y = 100 + Math.sin(angle - 0.5) * radius * randomFloat(0.8, 1.2);
        const cp2x = x + randomFloat(-20, 20);
        const cp2y = y + randomFloat(-20, 20);
        
        d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x} ${y}`;
    }
    
    d += ' Z'; // Close path
    path.setAttribute('d', d);
    
    // Add a subtle blur filter
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.setAttribute('id', `blur-${random(1000, 9999)}`);
    
    const gaussianBlur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
    gaussianBlur.setAttribute('stdDeviation', randomFloat(5, 15));
    gaussianBlur.setAttribute('result', 'blur');
    
    filter.appendChild(gaussianBlur);
    svg.appendChild(filter);
    
    path.setAttribute('filter', `url(#${filter.getAttribute('id')})`);
    svg.appendChild(path);
    
    // Apply animation
    applyRandomAnimation(svg);
    
    return svg;
}

/**
 * Generates a starburst pattern as an SVG element
 */
function generateStarburst(palette) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    
    // Random position and size
    const size = random(200, 350);
    const x = randomFloat(-50, window.innerWidth - size + 50);
    const y = randomFloat(-50, window.innerHeight - size + 50);
    
    // Set SVG attributes
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.style.position = 'absolute';
    svg.style.left = `${x}px`;
    svg.style.top = `${y}px`;
    svg.style.opacity = randomFloat(0.1, 0.3);
    
    // Generate random color based on palette
    const baseColor = randomItem([palette.primary, palette.secondary, palette.accent]);
    
    // Create a color variation
    const hueShift = random(-10, 10);
    const satShift = random(-20, 0);
    const lightShift = random(5, 25);
    
    const fillColor = hslToString(
        clamp(baseColor.h + hueShift, 0, 360),
        clamp(baseColor.s + satShift, 30, 100),
        clamp(baseColor.l + lightShift, 60, 95)
    );
    
    // Generate starburst shape
    const points = random(6, 12);
    const outerRadius = 90;
    const innerRadius = random(30, 60);
    const centerX = 100;
    const centerY = 100;
    
    let pathData = '';
    
    for (let i = 0; i < points * 2; i++) {
        const angle = (Math.PI * 2 * i) / (points * 2);
        const radius = i % 2 === 0 ? outerRadius : innerRadius;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        
        if (i === 0) {
            pathData += `M ${x} ${y}`;
        } else {
            pathData += ` L ${x} ${y}`;
        }
    }
    
    pathData += ' Z';
    
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pathData);
    path.setAttribute('fill', fillColor);
    
    // Add a subtle blur filter
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.setAttribute('id', `blur-star-${random(1000, 9999)}`);
    
    const gaussianBlur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
    gaussianBlur.setAttribute('stdDeviation', randomFloat(2, 5));
    gaussianBlur.setAttribute('result', 'blur');
    
    filter.appendChild(gaussianBlur);
    svg.appendChild(filter);
    
    path.setAttribute('filter', `url(#${filter.getAttribute('id')})`);
    svg.appendChild(path);
    
    // Apply animation
    applyRandomAnimation(svg);
    
    return svg;
}

/**
 * Generates a geometric pattern as an SVG element
 */
function generateGeometricPattern(palette) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    
    // Random position and size
    const size = random(200, 400);
    const x = randomFloat(-100, window.innerWidth - size + 100);
    const y = randomFloat(-100, window.innerHeight - size + 100);
    
    // Set SVG attributes
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.style.position = 'absolute';
    svg.style.left = `${x}px`;
    svg.style.top = `${y}px`;
    svg.style.opacity = randomFloat(0.1, 0.25);
    
    // Generate random color based on palette
    const baseColor = randomItem([palette.primary, palette.secondary, palette.accent]);
    
    // Pattern type
    const patternType = random(1, 3);
    
    switch (patternType) {
        case 1: // Circles
            const circleCount = random(3, 8);
            for (let i = 0; i < circleCount; i++) {
                const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                
                // Create a color variation
                const fillColor = hslToString(
                    clamp(baseColor.h + random(-20, 20), 0, 360),
                    clamp(baseColor.s + random(-10, 10), 40, 100),
                    clamp(baseColor.l + random(0, 20), 60, 95)
                );
                
                circle.setAttribute('cx', random(0, 100));
                circle.setAttribute('cy', random(0, 100));
                circle.setAttribute('r', random(5, 30));
                circle.setAttribute('fill', fillColor);
                circle.setAttribute('opacity', randomFloat(0.6, 1));
                
                svg.appendChild(circle);
            }
            break;
            
        case 2: // Triangles
            const triangleCount = random(3, 6);
            for (let i = 0; i < triangleCount; i++) {
                const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
                
                // Create a color variation
                const fillColor = hslToString(
                    clamp(baseColor.h + random(-20, 20), 0, 360),
                    clamp(baseColor.s + random(-10, 10), 40, 100),
                    clamp(baseColor.l + random(0, 20), 60, 95)
                );
                
                // Generate triangle points
                const x1 = random(0, 100);
                const y1 = random(0, 100);
                const x2 = x1 + random(-30, 30);
                const y2 = y1 + random(-30, 30);
                const x3 = x1 + random(-30, 30);
                const y3 = y1 + random(-30, 30);
                
                polygon.setAttribute('points', `${x1},${y1} ${x2},${y2} ${x3},${y3}`);
                polygon.setAttribute('fill', fillColor);
                polygon.setAttribute('opacity', randomFloat(0.6, 1));
                
                svg.appendChild(polygon);
            }
            break;
            
        case 3: // Lines
            const lineCount = random(5, 15);
            for (let i = 0; i < lineCount; i++) {
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                
                // Create a color variation
                const strokeColor = hslToString(
                    clamp(baseColor.h + random(-20, 20), 0, 360),
                    clamp(baseColor.s + random(-10, 10), 40, 100),
                    clamp(baseColor.l + random(0, 20), 60, 95)
                );
                
                line.setAttribute('x1', random(0, 100));
                line.setAttribute('y1', random(0, 100));
                line.setAttribute('x2', random(0, 100));
                line.setAttribute('y2', random(0, 100));
                line.setAttribute('stroke', strokeColor);
                line.setAttribute('stroke-width', random(1, 4));
                line.setAttribute('opacity', randomFloat(0.6, 1));
                
                svg.appendChild(line);
            }
            break;
    }
    
    // Apply animation
    applyRandomAnimation(svg);
    
    return svg;
}

// =============================================================================
// ANIMATION GENERATION
// =============================================================================

/**
 * Applies a random animation to an element
 */
function applyRandomAnimation(element) {
    const animationType = random(1, 4);
    
    // Generate random durations
    const duration = randomFloat(8, 20);
    setCSSVariable('--animation-speed-slow', `${randomFloat(8, 15)}s`);
    setCSSVariable('--animation-speed-medium', `${randomFloat(5, 10)}s`);
    setCSSVariable('--animation-speed-fast', `${randomFloat(2, 5)}s`);
    
    switch (animationType) {
        case 1: // Floating
            element.style.animation = `float ${duration}s ease-in-out infinite alternate`;
            break;
            
        case 2: // Pulsing
            element.style.animation = `pulse ${duration}s ease-in-out infinite`;
            break;
            
        case 3: // Rotating
            element.style.animation = `rotate ${duration}s linear infinite`;
            element.style.transformOrigin = 'center center';
            break;
            
        case 4: // Custom animation
            const animationName = `custom-animation-${random(1000, 9999)}`;
            createCustomAnimation(animationName);
            element.style.animation = `${animationName} ${duration}s ease-in-out infinite alternate`;
            break;
    }
    
    // Add random delay to offset animations
    element.style.animationDelay = `${randomFloat(-5, 0)}s`;
}

/**
 * Creates a custom keyframe animation and adds it to the document
 */
function createCustomAnimation(name) {
    // Generate random keyframes for a custom animation
    const keyframes = `
        @keyframes ${name} {
            0% {
                transform: translate(${random(-20, 20)}px, ${random(-20, 20)}px) rotate(${random(-5, 5)}deg) scale(${randomFloat(0.95, 1.05)});
                opacity: ${randomFloat(0.7, 1)};
            }
            
            50% {
                transform: translate(${random(-40, 40)}px, ${random(-40, 40)}px) rotate(${random(-10, 10)}deg) scale(${randomFloat(0.9, 1.1)});
                opacity: ${randomFloat(0.6, 1)};
            }
            
            100% {
                transform: translate(${random(-20, 20)}px, ${random(-20, 20)}px) rotate(${random(-5, 5)}deg) scale(${randomFloat(0.95, 1.05)});
                opacity: ${randomFloat(0.7, 1)};
            }
        }
    `;
    
    // Add the keyframes to the document
    const style = document.createElement('style');
    style.textContent = keyframes;
    document.head.appendChild(style);
}

/**
 * Applies random hover animations to interactive elements
 */
function applyHoverAnimations() {
    // Cards hover effect
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        // We'll use the existing hover transform in CSS but add some random variations
        const translateY = randomFloat(-7, -3);
        const shadow = `0 ${random(10, 15)}px ${random(20, 30)}px rgba(0, 0, 0, ${randomFloat(0.05, 0.15)})`;
        
        card.style.setProperty('--hover-translate-y', `${translateY}px`);
        card.style.setProperty('--hover-shadow', shadow);
    });
    
    // Contact links hover effect
    const contactLinks = document.querySelectorAll('.contact-link');
    contactLinks.forEach(link => {
        const scale = randomFloat(1.03, 1.08);
        link.style.setProperty('--hover-scale', scale);
    });
}

// =============================================================================
// CONTENT LOADING & INITIALIZATION
// =============================================================================

/**
 * Loads portfolio data from JSON file and initializes the website
 */
async function loadPortfolioData() {
    try {
        const response = await fetch('portfolio-data.json');
        if (!response.ok) {
            throw new Error('Failed to load portfolio data');
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error loading portfolio data:', error);
        document.body.innerHTML = `<div class="error-message">Failed to load portfolio data. Please check that portfolio-data.json exists and is valid JSON.</div>`;
        throw error;
    }
}

/**
 * Populates the personal information section
 */
function populatePersonalInfo(data) {
    // Set name and tagline
    document.getElementById('name').textContent = data.personalInfo.name;
    document.getElementById('tagline').textContent = data.personalInfo.tagline;
    
    // Set bio
    document.getElementById('bio').textContent = data.personalInfo.bio;
    
    // Create contact links
    const contactList = document.getElementById('contact-list');
    data.personalInfo.contact.forEach(item => {
        const link = document.createElement('a');
        link.href = item.url;
        link.className = 'contact-link';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        
        // Add icon if available
        if (item.icon) {
            const icon = document.createElement('span');
            icon.className = `icon icon-${item.icon}`;
            icon.innerHTML = generateIconSVG(item.icon);
            link.appendChild(icon);
        }
        
        const text = document.createElement('span');
        text.textContent = item.platform;
        link.appendChild(text);
        
        contactList.appendChild(link);
    });
}

/**
 * Generates a simple SVG icon based on platform name
 */
function generateIconSVG(iconName) {
    // Simple SVG icons for common platforms
    const icons = {
        email: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>',
        linkedin: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.68 1.68 0 0 0-1.68 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>',
        github: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>',
        scholar: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/></svg>'
    };
    
    return icons[iconName] || '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="10" fill="currentColor"/></svg>';
}

/**
 * Populates the university courses section
 */
function populateUniversity(data) {
    if (!data.university || !Array.isArray(data.university)) {
        return; // Exit if no university data
    }
    
    const universityList = document.getElementById('university-list');
    
    // Clear existing courses to avoid duplicates
    universityList.innerHTML = '';
    
    data.university.forEach(course => {
        const courseCard = document.createElement('article');
        courseCard.className = 'card university-card';
        
        const title = document.createElement('h3');
        title.textContent = course.title;
        
        const description = document.createElement('p');
        description.textContent = course.description;
        
        const tags = document.createElement('div');
        tags.className = 'tags';
        
        course.tags.forEach(tag => {
            const tagElement = document.createElement('span');
            tagElement.className = 'tag';
            tagElement.textContent = tag;
            tags.appendChild(tagElement);
        });
        
        courseCard.appendChild(title);
        courseCard.appendChild(description);
        courseCard.appendChild(tags);
        
        // Only add link if it exists
        if (course.link) {
            const link = document.createElement('a');
            link.href = course.link;
            link.className = 'project-link';
            link.textContent = 'View Project';
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            courseCard.appendChild(link);
        }
        
        universityList.appendChild(courseCard);
    });
}

/**
 * Populates the research papers section
 */
function populateResearchPapers(data) {
    const papersList = document.getElementById('papers-list');
    
    data.researchPapers.forEach(paper => {
        const paperCard = document.createElement('article');
        paperCard.className = 'card paper-card';
        
        const title = document.createElement('h3');
        title.textContent = paper.title;
        
        const authors = document.createElement('p');
        authors.className = 'card-meta';
        authors.textContent = paper.authors;
        
        const venue = document.createElement('p');
        venue.className = 'card-meta';
        venue.textContent = paper.venue;
        
        const abstract = document.createElement('p');
        abstract.textContent = paper.abstract;
        
        const link = document.createElement('a');
        link.href = paper.link;
        link.className = 'paper-link';
        link.textContent = 'View Paper';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        
        paperCard.appendChild(title);
        paperCard.appendChild(authors);
        paperCard.appendChild(venue);
        paperCard.appendChild(abstract);
        if (paper.link !== null) {
            paperCard.appendChild(link);
        }
        
        papersList.appendChild(paperCard);
    });
}

/**
 * Populates the projects section
 */
function populateProjects(data) {
    const projectsList = document.getElementById('projects-list');
    
    data.projects.forEach(project => {
        const projectCard = document.createElement('article');
        projectCard.className = `card project-card project-${project.type}`;
        projectCard.dataset.type = project.type;
        
        const title = document.createElement('h3');
        title.textContent = project.title;
        
        const description = document.createElement('p');
        description.textContent = project.description;
        
        const tags = document.createElement('div');
        tags.className = 'tags';
        
        project.tags.forEach(tag => {
            const tagElement = document.createElement('span');
            tagElement.className = 'tag';
            tagElement.textContent = tag;
            tags.appendChild(tagElement);
        });
        
        const link = document.createElement('a');
        link.href = project.link;
        link.className = 'project-link';
        link.textContent = 'View Project';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        
        projectCard.appendChild(title);
        projectCard.appendChild(description);
        projectCard.appendChild(tags);
        projectCard.appendChild(link);
        
        projectsList.appendChild(projectCard);
    });
    
    // Initialize project filters
    initProjectFilters();
}

/**
 * Sets up the project filter functionality
 */
function initProjectFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to current button
            button.classList.add('active');
            
            const filter = button.dataset.filter;
            
            // Show/hide projects based on filter
            projectCards.forEach(card => {
                if (filter === 'all' || card.dataset.type === filter) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

/**
 * Initialize the page, fetch data, and apply generative styling
 */
async function initializePage() {
    try {
        // Update current year in footer
        document.getElementById('current-year').textContent = new Date().getFullYear();
        
        // Generate color palette
        const palette = generateUtopianPalette();
        applyColorPalette(palette);
        
        // Generate background shapes
        const backgroundContainer = document.querySelector('.generative-background');
        generateBackgroundShapes(backgroundContainer, palette, random(4, 7));
        
        // Load data from JSON
        const portfolioData = await loadPortfolioData();
        
        // Populate content sections
        populatePersonalInfo(portfolioData);
        populateResearchPapers(portfolioData);
        populateUniversity(portfolioData);
        populateProjects(portfolioData);
        
        // Apply hover animations to interactive elements
        applyHoverAnimations();
        
    } catch (error) {
        console.error('Error initializing page:', error);
    }
}

// Initialize the page when DOM is fully loaded
document.addEventListener('DOMContentLoaded', initializePage);

// Regenerate visuals on window resize (with debounce)
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        const backgroundContainer = document.querySelector('.generative-background');
        const palette = {
            primary: { h: getComputedStyle(document.documentElement).getPropertyValue('--primary-color') },
            secondary: { h: getComputedStyle(document.documentElement).getPropertyValue('--secondary-color') },
            accent: { h: getComputedStyle(document.documentElement).getPropertyValue('--accent-color') }
        };
        
        // Regenerate background shapes on resize
        generateBackgroundShapes(backgroundContainer, palette, random(4, 7));
    }, 300);
});
