
/* ========================================
   Hanuman Chalisa Daily
   Version 1.1
   ======================================== */

'use strict';

const reader = document.getElementById('reader');

const smallerButton = document.getElementById('smaller');
const resetButton = document.getElementById('reset');
const largerButton = document.getElementById('larger');

const fullscreenButton = document.getElementById('full');
const topButton = document.getElementById('top');

const shareButton = document.getElementById('share');
const shareStatus = document.getElementById('share-status');
const shareLabel = shareButton.querySelector('span');

const englishButton = document.getElementById('lang-en');
const hindiButton = document.getElementById('lang-hi');

const englishChalisa = document.getElementById('chalisa-en');
const hindiChalisa = document.getElementById('chalisa-hi');

const readingTitle = document.getElementById('reading-title');
const readingSubtitle = document.getElementById('reading-subtitle');


/* ========================================
   Configuration
   ======================================== */

const CONFIG = {
    defaultSize: 1.35,
    minimumSize: 1,
    maximumSize: 2.4,
    sizeStep: 0.1,

    defaultLanguage: 'en',

    websiteUrl: 'https://hanumanchalisadaily.app/',

    storageKeys: {
        fontSize: 'verseSize',
        language: 'chalisaLanguage'
    }
};

let size = CONFIG.defaultSize;
let readingLanguage = CONFIG.defaultLanguage;
let shareTimeout;


/* ========================================
   Local storage helpers
   ======================================== */

function readPreference(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function savePreference(key, value) {
    try {
        localStorage.setItem(key, String(value));
    } catch {
        // Reading remains available if storage is disabled.
    }
}


/* ========================================
   Restore reading preferences
   ======================================== */

function restorePreferences() {

    const savedSize = Number(
        readPreference(CONFIG.storageKeys.fontSize)
    );

    if (
        Number.isFinite(savedSize) &&
        savedSize >= CONFIG.minimumSize &&
        savedSize <= CONFIG.maximumSize
    ) {
        size = savedSize;
    }

    const savedLanguage = readPreference(
        CONFIG.storageKeys.language
    );

    if (savedLanguage === 'hi' || savedLanguage === 'en') {
        readingLanguage = savedLanguage;
    }
}


/* ========================================
   Font size controls
   ======================================== */

function updateFontSize() {

    size = Math.round(size * 100) / 100;

    document.documentElement.style.setProperty(
        '--verse',
        `${size}rem`
    );

    smallerButton.disabled = size <= CONFIG.minimumSize;
    largerButton.disabled = size >= CONFIG.maximumSize;

    savePreference(
        CONFIG.storageKeys.fontSize,
        size
    );
}

smallerButton.addEventListener('click', () => {

    size = Math.max(
        CONFIG.minimumSize,
        size - CONFIG.sizeStep
    );

    updateFontSize();
});

largerButton.addEventListener('click', () => {

    size = Math.min(
        CONFIG.maximumSize,
        size + CONFIG.sizeStep
    );

    updateFontSize();
});

resetButton.addEventListener('click', () => {

    size = CONFIG.defaultSize;

    updateFontSize();
});


/* ========================================
   Language switching
   ======================================== */

function setReadingLanguage(language) {

    const isHindi = language === 'hi';

    readingLanguage = isHindi ? 'hi' : 'en';

    // Show the selected sacred text.

    englishChalisa.hidden = isHindi;
    hindiChalisa.hidden = !isHindi;

    // Update language button states.

    englishButton.setAttribute(
        'aria-pressed',
        String(!isHindi)
    );

    hindiButton.setAttribute(
        'aria-pressed',
        String(isHindi)
    );

    // Update the reading heading.

    readingTitle.textContent = isHindi
        ? 'श्री हनुमान चालीसा'
        : 'Shri Hanuman Chalisa in English';

    readingTitle.lang = isHindi ? 'hi' : 'en';

    // Update the reading subtitle.

    readingSubtitle.textContent = isHindi
        ? 'गोस्वामी तुलसीदास जी'
        : 'English transliteration · Goswami Tulsidas Ji';

    readingSubtitle.lang = isHindi ? 'hi' : 'en';

    // Update the return button.

    topButton.textContent = isHindi
        ? 'आरंभ पर लौटें'
        : 'Return to beginning';

    topButton.lang = isHindi ? 'hi' : 'en';

    // Remember the selected language.

    savePreference(
        CONFIG.storageKeys.language,
        readingLanguage
    );
}

englishButton.addEventListener('click', () => {
    setReadingLanguage('en');
});

hindiButton.addEventListener('click', () => {
    setReadingLanguage('hi');
});


/* ========================================
   Fullscreen reading mode
   ======================================== */

const fullscreenSupported =
    typeof reader.requestFullscreen === 'function' &&
    typeof document.exitFullscreen === 'function' &&
    document.fullscreenEnabled !== false;

if (!fullscreenSupported) {
    fullscreenButton.hidden = true;
}

fullscreenButton.addEventListener('click', async () => {

    try {

        if (document.fullscreenElement) {

            await document.exitFullscreen();

        } else {

            await reader.requestFullscreen();

        }

    } catch {

        fullscreenButton.textContent = 'Unavailable';

        window.setTimeout(() => {

            fullscreenButton.textContent = 'Fullscreen';

        }, 2500);

    }

});

document.addEventListener('fullscreenchange', () => {

    const isFullscreen =
        document.fullscreenElement === reader;

    fullscreenButton.textContent = isFullscreen
        ? 'Exit fullscreen'
        : 'Fullscreen';

    fullscreenButton.setAttribute(
        'aria-pressed',
        String(isFullscreen)
    );

});


/* ========================================
   Return to beginning
   ======================================== */

topButton.addEventListener('click', () => {

    if (document.fullscreenElement === reader) {

        reader.scrollTop = 0;

    } else {

        reader.scrollIntoView({
            block: 'start',
            behavior: 'auto'
        });

    }

});


/* ========================================
   Website sharing
   ======================================== */

function getShareData() {

    if (readingLanguage === 'hi') {

        return {
            title: 'श्री हनुमान चालीसा',

            text:
                '॥ जय श्री राम ॥ जय बजरंगबली ॥\n\n' +
                'सम्पूर्ण श्री हनुमान चालीसा हिन्दी और अंग्रेजी में पढ़ें।',

            url: CONFIG.websiteUrl
        };

    }

    return {
        title: 'Hanuman Chalisa Daily',

        text:
            '॥ Jai Shri Ram ॥ Jai Bajrangbali ॥\n\n' +
            'Read the complete Shri Hanuman Chalisa ' +
            'in English and Hindi. ' +
            'A moment of devotion, every day.',

        url: CONFIG.websiteUrl
    };

}


/* Share feedback */

function showShareFeedback(message, announcement) {

    window.clearTimeout(shareTimeout);

    shareLabel.textContent = message;
    shareStatus.textContent = announcement;

    shareTimeout = window.setTimeout(() => {

        shareLabel.textContent = 'Share';
        shareStatus.textContent = '';

    }, 2500);

}


/* Copy-link fallback */

async function copyWebsiteLink() {

    try {

        if (!navigator.clipboard) {
            throw new Error('Clipboard unavailable');
        }

        await navigator.clipboard.writeText(
            CONFIG.websiteUrl
        );

        showShareFeedback(
            'Copied!',
            'Website link copied to clipboard.'
        );

    } catch {

        window.prompt(
            'Copy this link to share:',
            CONFIG.websiteUrl
        );

    }

}


/* Share button event */

shareButton.addEventListener('click', async () => {

    const shareData = getShareData();

    try {

        if (
            typeof navigator.share === 'function' &&
            (
                typeof navigator.canShare !== 'function' ||
                navigator.canShare(shareData)
            )
        ) {

            await navigator.share(shareData);

            return;

        }

    } catch (error) {

        // Closing the share dialog is not an error.

        if (error.name === 'AbortError') {
            return;
        }

    }

    await copyWebsiteLink();

});


/* ========================================
   Initialise application
   ======================================== */

restorePreferences();

updateFontSize();

setReadingLanguage(readingLanguage);
