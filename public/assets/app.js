
/* ========================================
   Hanuman Chalisa Daily
   Version 1.2.0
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


/* ========================================
   Page language
   ======================================== */

const isHindi =
    document.documentElement.lang === 'hi';


/* ========================================
   Configuration
   ======================================== */

const CONFIG = {
    defaultSize: 1.35,
    minimumSize: 1,
    maximumSize: 2.4,
    sizeStep: 0.1,

    websiteUrl: isHindi
        ? 'https://hanumanchalisadaily.app/hindi/'
        : 'https://hanumanchalisadaily.app/',

    storageKeys: {
        fontSize: 'verseSize'
    }
};

let size = CONFIG.defaultSize;
let shareTimeout;


/* ========================================
   Localised labels
   ======================================== */

const LABELS = isHindi ? {

    fullscreen: 'पूर्ण स्क्रीन',
    exitFullscreen: 'पूर्ण स्क्रीन बंद करें',
    unavailable: 'उपलब्ध नहीं',

    share: 'साझा करें',
    copied: 'कॉपी किया!',
    copiedMessage: 'वेबसाइट का लिंक कॉपी हो गया।',
    copyPrompt: 'साझा करने के लिए लिंक कॉपी करें:',

    shareTitle: 'श्री हनुमान चालीसा',

    shareText:
        '॥ जय श्री राम ॥ जय बजरंगबली ॥\n\n' +
        'श्री हनुमान चालीसा का सम्पूर्ण पाठ हिंदी में पढ़ें। ' +
        'प्रतिदिन श्री हनुमान जी की भक्ति और स्मरण।'

} : {

    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit fullscreen',
    unavailable: 'Unavailable',

    share: 'Share',
    copied: 'Copied!',
    copiedMessage: 'Website link copied to clipboard.',
    copyPrompt: 'Copy this link to share:',

    shareTitle: 'Hanuman Chalisa Daily',

    shareText:
        '॥ Jai Shri Ram ॥ Jai Bajrangbali ॥\n\n' +
        'Read the complete Shri Hanuman Chalisa ' +
        'in English. A moment of devotion, every day.'

};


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

    smallerButton.disabled =
        size <= CONFIG.minimumSize;

    largerButton.disabled =
        size >= CONFIG.maximumSize;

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
   Fullscreen reading mode
   ======================================== */

const fullscreenSupported =
    typeof reader.requestFullscreen === 'function' &&
    typeof document.exitFullscreen === 'function' &&
    document.fullscreenEnabled !== false;

if (!fullscreenSupported) {

    fullscreenButton.hidden = true;

}

function updateFullscreenState() {

    const isFullscreen =
        document.fullscreenElement === reader;

    fullscreenButton.textContent = isFullscreen
        ? LABELS.exitFullscreen
        : LABELS.fullscreen;

    fullscreenButton.setAttribute(
        'aria-pressed',
        String(isFullscreen)
    );

}

fullscreenButton.addEventListener('click', async () => {

    try {

        if (document.fullscreenElement) {

            await document.exitFullscreen();

        } else {

            await reader.requestFullscreen();

        }

    } catch {

        fullscreenButton.textContent =
            LABELS.unavailable;

        window.setTimeout(() => {

            updateFullscreenState();

        }, 2500);

    }

});

document.addEventListener(
    'fullscreenchange',
    updateFullscreenState
);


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

    return {

        title: LABELS.shareTitle,

        text: LABELS.shareText,

        url: CONFIG.websiteUrl

    };

}


/* ========================================
   Share feedback
   ======================================== */

function showShareFeedback(message, announcement) {

    window.clearTimeout(shareTimeout);

    shareLabel.textContent = message;

    shareStatus.textContent = announcement;

    shareTimeout = window.setTimeout(() => {

        shareLabel.textContent = LABELS.share;

        shareStatus.textContent = '';

    }, 2500);

}


/* ========================================
   Copy-link fallback
   ======================================== */

async function copyWebsiteLink() {

    try {

        if (!navigator.clipboard) {

            throw new Error('Clipboard unavailable');

        }

        await navigator.clipboard.writeText(
            CONFIG.websiteUrl
        );

        showShareFeedback(
            LABELS.copied,
            LABELS.copiedMessage
        );

    } catch {

        window.prompt(
            LABELS.copyPrompt,
            CONFIG.websiteUrl
        );

    }

}


/* ========================================
   Share button event
   ======================================== */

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

updateFullscreenState();
