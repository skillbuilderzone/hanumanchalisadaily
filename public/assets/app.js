const reader = document.getElementById('reader');

let size = 1.35;

// Restore saved reading preferences
try {
    const saved = Number(localStorage.getItem('verseSize'));

    if (saved >= 1 && saved <= 2.4) {
        size = saved;
    }
} catch {}

// Update text size
function update() {
    document.documentElement.style.setProperty(
        '--verse',
        `${size}rem`
    );

    try {
        localStorage.setItem('verseSize', String(size));
    } catch {}
}

update();

// Decrease text size
document.getElementById('smaller').onclick = () => {
    size = Math.max(1, size - 0.1);
    update();
};

// Increase text size
document.getElementById('larger').onclick = () => {
    size = Math.min(2.4, size + 0.1);
    update();
};

// Reset text size
document.getElementById('reset').onclick = () => {
    size = 1.35;
    update();
};

// Fullscreen reading mode
const full = document.getElementById('full');

if (!reader.requestFullscreen) {
    full.hidden = true;
}

full.onclick = async () => {
    try {
        if (document.fullscreenElement) {
            await document.exitFullscreen();
        } else {
            await reader.requestFullscreen();
        }
    } catch {
        full.textContent = 'Fullscreen unavailable';
    }
};

// Update fullscreen button
document.addEventListener('fullscreenchange', () => {
    full.textContent = document.fullscreenElement
        ? 'Exit fullscreen'
        : 'Fullscreen';
});

// Return to the beginning of the Chalisa
document.getElementById('top').onclick = () => {
    if (document.fullscreenElement) {
        reader.scrollTop = 0;
    } else {
        reader.scrollIntoView({
            block: 'start'
        });
    }
};

// Share Hanuman Chalisa

const shareButton = document.getElementById('share');
const shareStatus = document.getElementById('share-status');

const shareData = {
    title: 'Hanuman Chalisa Daily',
    text: '॥ Jai Shri Ram ॥ Jai Bajrangbali ॥\n\n' +
          'Read the complete Shri Hanuman Chalisa ' +
          'in English. A moment of devotion, every day.',
    url: 'https://hanumanchalisadaily.app/'
};

shareButton.addEventListener('click', async () => {
    try {
        if (navigator.share) {
            await navigator.share(shareData);
            return;
        }

        await navigator.clipboard.writeText(shareData.url);

        shareButton.querySelector('span').textContent = 'Copied!';
        shareStatus.textContent = 'Website link copied to clipboard.';

        setTimeout(() => {
            shareButton.querySelector('span').textContent = 'Share';
        }, 2500);

    } catch (error) {
        if (error.name === 'AbortError') {
            return;
        }

        window.prompt('Copy this link to share:', shareData.url);
    }
});