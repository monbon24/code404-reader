/**
 * Integration: Code 404 — Book Reader Application
 * Arc 1: The Tutorial (Chapters 1-6)
 * FF16-Inspired Dark Theme with Character Highlighting
 */

// Chapter metadata
const chapters = [
    { num: 1, title: "The Sky Cracked Open", arc: 1 },
    { num: 2, title: "First Blood", arc: 1 },
    { num: 3, title: "The Long Walk", arc: 1 },
    { num: 4, title: "The Wipe", arc: 1 },
    { num: 5, title: "Haven", arc: 1 },
    { num: 6, title: "The Assault", arc: 1 }
];

// Main character names for highlighting
const MAIN_CHARACTERS = [
    { name: 'Monica', class: 'char-monica', patterns: ['Monica', "Monica's"] },
    { name: 'Prentiss', class: 'char-prentiss', patterns: ['Prentiss', "Prentiss's", "Prentiss'"] },
    { name: 'Faye', class: 'char-faye', patterns: ['Faye', "Faye's"] },
    { name: 'Josh', class: 'char-josh', patterns: ['Josh', "Josh's"] }
];

// State
let currentChapter = -1;
let fontSize = 'normal';
const fontSizes = ['small', 'normal', 'large', 'xlarge'];
let bookContent = '';
let parsedChapters = [];
let highlights = JSON.parse(localStorage.getItem('highlights') || '{}');

// DOM Elements
let loadingScreen, app, sidebar, arc1List, chapterContent, welcomeScreen;
let bottomNav, menuToggle, fontDecrease, fontIncrease;
let prevBtn, nextBtn, chapterProgress, currentChapterTitle, totalWordsEl, startBtn;
let sidebarOverlay, readingProgress, highlightTooltip;

// Initialize application
async function init() {
    // Cache DOM elements
    loadingScreen = document.getElementById('loading-screen');
    app = document.getElementById('app');
    sidebar = document.getElementById('sidebar');
    arc1List = document.getElementById('arc1-chapters');
    chapterContent = document.getElementById('chapter-content');
    welcomeScreen = document.querySelector('.welcome-screen');
    bottomNav = document.getElementById('chapter-nav');
    menuToggle = document.getElementById('menu-toggle');
    fontDecrease = document.getElementById('font-decrease');
    fontIncrease = document.getElementById('font-increase');
    prevBtn = document.getElementById('prev-chapter');
    nextBtn = document.getElementById('next-chapter');
    chapterProgress = document.getElementById('chapter-progress');
    currentChapterTitle = document.getElementById('current-chapter-title');
    totalWordsEl = document.getElementById('total-words');
    startBtn = document.getElementById('start-reading');
    sidebarOverlay = document.getElementById('sidebar-overlay');
    readingProgress = document.getElementById('reading-progress');

    // Create highlight tooltip
    createHighlightTooltip();

    // Load book content
    try {
        const response = await fetch('content.md');
        if (response.ok) {
            bookContent = await response.text();
            parseBookContent();
        }
    } catch (error) {
        console.error('Error loading book:', error);
    }

    buildChapterList();
    setupEventListeners();
    loadFontSize();
    
    // Hide loading screen
    setTimeout(() => {
        loadingScreen.classList.add('fade-out');
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            app.classList.remove('hidden');
        }, 800);
    }, 1500);
    
    // Update total word count
    const totalWords = bookContent.split(/\s+/).filter(w => w.length > 0).length;
    totalWordsEl.textContent = `~${Math.round(totalWords / 1000)}K`;
}

// Create highlight tooltip element
function createHighlightTooltip() {
    highlightTooltip = document.createElement('div');
    highlightTooltip.className = 'highlight-tooltip';
    highlightTooltip.innerHTML = `
        <button id="highlight-btn" title="Highlight">✨ Highlight</button>
        <button id="remove-highlight-btn" title="Remove">✕ Remove</button>
    `;
    document.body.appendChild(highlightTooltip);
}

// Parse the full book content into chapters
function parseBookContent() {
    const chapterPattern = /# CHAPTER \d+\s*/g;
    const parts = bookContent.split(chapterPattern);
    
    parsedChapters = parts.slice(1).map((content, index) => {
        let cleaned = content.trim();
        
        const endMatch = cleaned.match(/\*\*END CHAPTER \d+\*\*/);
        if (endMatch) {
            cleaned = cleaned.substring(0, endMatch.index).trim();
        }
        
        return {
            ...chapters[index],
            content: cleaned
        };
    });
    
    chapters.forEach((ch, i) => {
        if (parsedChapters[i]) {
            chapters[i].content = parsedChapters[i].content;
        }
    });
}

// Build chapter navigation list
function buildChapterList() {
    arc1List.innerHTML = '';
    chapters.forEach((chapter, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <a href="#" data-chapter="${index}">
                <span class="chapter-num">${String(chapter.num).padStart(2, '0')}</span>
                ${chapter.title}
            </a>
        `;
        arc1List.appendChild(li);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Chapter links
    arc1List.addEventListener('click', (e) => {
        const link = e.target.closest('a[data-chapter]');
        if (link) {
            e.preventDefault();
            loadChapter(parseInt(link.dataset.chapter));
            closeSidebar();
        }
    });
    
    // Start reading button
    startBtn.addEventListener('click', () => loadChapter(0));
    
    // Menu toggle
    menuToggle.addEventListener('click', toggleSidebar);
    
    // Sidebar overlay
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', closeSidebar);
    }
    
    // Font size controls
    fontDecrease.addEventListener('click', () => changeFontSize(-1));
    fontIncrease.addEventListener('click', () => changeFontSize(1));
    
    // Navigation buttons
    prevBtn.addEventListener('click', () => loadChapter(currentChapter - 1));
    nextBtn.addEventListener('click', () => loadChapter(currentChapter + 1));
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (currentChapter < 0) return;
        
        if (e.key === 'ArrowLeft' && currentChapter > 0) {
            loadChapter(currentChapter - 1);
        } else if (e.key === 'ArrowRight' && currentChapter < chapters.length - 1) {
            loadChapter(currentChapter + 1);
        } else if (e.key === 'Escape') {
            closeSidebar();
            hideHighlightTooltip();
        }
    });
    
    // Reading progress on scroll
    window.addEventListener('scroll', updateReadingProgress, { passive: true });
    
    // Text selection for highlighting
    document.addEventListener('mouseup', handleTextSelection);
    document.addEventListener('touchend', handleTextSelection);
    
    // Highlight tooltip buttons
    document.getElementById('highlight-btn').addEventListener('click', applyHighlight);
    document.getElementById('remove-highlight-btn').addEventListener('click', removeHighlight);
    
    // Click outside tooltip to hide
    document.addEventListener('mousedown', (e) => {
        if (!highlightTooltip.contains(e.target)) {
            hideHighlightTooltip();
        }
    });
    
    // Swipe navigation
    let touchStartX = 0;
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    document.addEventListener('touchend', (e) => {
        const touchEndX = e.changedTouches[0].screenX;
        const diff = touchEndX - touchStartX;
        
        if (Math.abs(diff) > 100 && currentChapter >= 0) {
            if (diff > 0 && currentChapter > 0) {
                loadChapter(currentChapter - 1);
            } else if (diff < 0 && currentChapter < chapters.length - 1) {
                loadChapter(currentChapter + 1);
            }
        }
    }, { passive: true });
}

// Toggle sidebar
function toggleSidebar() {
    sidebar.classList.toggle('open');
    if (sidebarOverlay) sidebarOverlay.classList.toggle('active');
}

// Close sidebar
function closeSidebar() {
    sidebar.classList.remove('open');
    if (sidebarOverlay) sidebarOverlay.classList.remove('active');
}

// Update reading progress bar
function updateReadingProgress() {
    if (currentChapter < 0) return;
    
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPos = window.scrollY;
    const progress = Math.min(scrollPos / docHeight, 1);
    
    if (readingProgress) {
        readingProgress.style.transform = `scaleX(${progress})`;
    }
}

// Handle text selection for highlighting
function handleTextSelection(e) {
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();
    
    if (selectedText.length > 0 && selectedText.length < 500) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        
        // Position tooltip above selection
        highlightTooltip.style.left = `${rect.left + rect.width / 2 - 80}px`;
        highlightTooltip.style.top = `${rect.top - 50 + window.scrollY}px`;
        highlightTooltip.classList.add('visible');
        
        // Store selection for later use
        highlightTooltip.dataset.selectedText = selectedText;
    }
}

// Hide highlight tooltip
function hideHighlightTooltip() {
    highlightTooltip.classList.remove('visible');
}

// Apply highlight to selected text
function applyHighlight() {
    const selection = window.getSelection();
    if (selection.rangeCount === 0) return;
    
    const range = selection.getRangeAt(0);
    const selectedText = selection.toString().trim();
    
    if (selectedText.length > 0) {
        const span = document.createElement('span');
        span.className = 'user-highlight';
        span.dataset.highlightId = Date.now();
        
        try {
            range.surroundContents(span);
            
            // Save highlight
            const chapterKey = `chapter_${currentChapter}`;
            if (!highlights[chapterKey]) highlights[chapterKey] = [];
            highlights[chapterKey].push({
                id: span.dataset.highlightId,
                text: selectedText
            });
            localStorage.setItem('highlights', JSON.stringify(highlights));
        } catch (e) {
            console.log('Could not highlight - selection spans multiple elements');
        }
    }
    
    selection.removeAllRanges();
    hideHighlightTooltip();
}

// Remove highlight
function removeHighlight() {
    const selection = window.getSelection();
    if (selection.rangeCount === 0) {
        hideHighlightTooltip();
        return;
    }
    
    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer;
    
    // Find parent highlight span
    let highlightSpan = container.nodeType === 3 ? container.parentElement : container;
    while (highlightSpan && !highlightSpan.classList?.contains('user-highlight')) {
        highlightSpan = highlightSpan.parentElement;
    }
    
    if (highlightSpan && highlightSpan.classList.contains('user-highlight')) {
        const text = document.createTextNode(highlightSpan.textContent);
        highlightSpan.parentNode.replaceChild(text, highlightSpan);
        
        // Remove from storage
        const chapterKey = `chapter_${currentChapter}`;
        if (highlights[chapterKey]) {
            highlights[chapterKey] = highlights[chapterKey].filter(
                h => h.id !== highlightSpan.dataset.highlightId
            );
            localStorage.setItem('highlights', JSON.stringify(highlights));
        }
    }
    
    selection.removeAllRanges();
    hideHighlightTooltip();
}

// Load and display a chapter
function loadChapter(index) {
    if (index < 0 || index >= chapters.length) return;
    
    currentChapter = index;
    const chapter = chapters[index];
    
    // Update UI state
    welcomeScreen.classList.add('hidden');
    chapterContent.classList.remove('hidden');
    bottomNav.classList.remove('hidden');
    
    // Update active state in sidebar
    document.querySelectorAll('#arc1-chapters li').forEach((li, i) => {
        li.classList.toggle('active', i === index);
    });
    
    // Update navigation
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === chapters.length - 1;
    chapterProgress.textContent = `Chapter ${index + 1} of ${chapters.length}`;
    currentChapterTitle.textContent = `Chapter ${chapter.num}: ${chapter.title}`;
    
    // Render chapter content
    chapterContent.innerHTML = renderChapter(chapter);
    
    // Reset progress bar
    if (readingProgress) readingProgress.style.transform = 'scaleX(0)';
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Save reading position
    localStorage.setItem('lastChapter', index);
    
    closeSidebar();
}

// Render chapter content to HTML
function renderChapter(chapter) {
    let content = chapter.content || '';
    
    // Calculate word count
    const wordCount = content.split(/\s+/).filter(w => w.length > 0).length;
    
    // Parse System notifications
    content = parseSystemNotifications(content);
    
    // Parse scene breaks
    content = content.replace(/^---$/gm, '<hr class="scene-break">');
    
    // Parse bold and italic
    content = content.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
    content = content.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    content = content.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    
    // Parse paragraphs
    const paragraphs = content.split(/\n\n+/).filter(p => p.trim());
    let htmlContent = paragraphs.map(p => {
        p = p.trim();
        
        if (p.startsWith('<div') || p.startsWith('<hr')) return p;
        
        // Highlight character names
        p = highlightCharacterNames(p);
        
        return `<p>${p.replace(/\n/g, ' ')}</p>`;
    }).join('\n');
    
    return `
        <div class="chapter-header">
            <div class="chapter-number">Chapter ${chapter.num}</div>
            <h1 class="chapter-title">${chapter.title}</h1>
            <div class="chapter-meta">${wordCount.toLocaleString()} words</div>
        </div>
        <div class="chapter-body">
            ${htmlContent}
        </div>
    `;
}

// Highlight main character names
function highlightCharacterNames(text) {
    MAIN_CHARACTERS.forEach(char => {
        char.patterns.forEach(pattern => {
            // Use word boundary to avoid partial matches
            const regex = new RegExp(`\\b(${pattern})\\b`, 'g');
            text = text.replace(regex, `<span class="${char.class}">$1</span>`);
        });
    });
    return text;
}

// Parse System notifications from markdown
function parseSystemNotifications(content) {
    const codeBlockPattern = /```\s*([\s\S]*?)```/g;
    
    return content.replace(codeBlockPattern, (match, innerContent) => {
        const lines = innerContent.trim().split('\n').map(line => {
            return line.replace(/^\[/, '').replace(/\]$/, '').trim();
        }).filter(line => line.length > 0);
        
        if (lines.length === 0) return '';
        
        // Determine notification type
        let className = 'system-notification';
        const allText = lines.join(' ').toUpperCase();
        
        if (allText.includes('SELIA') || allText.includes('DIVINE') || 
            allText.includes('BLESSING') || allText.includes('PATRON')) {
            className += ' divine-message';
        } else if (allText.includes('WARNING') || allText.includes('DANGER') ||
                   allText.includes('THREAT')) {
            className += ' system-warning';
        } else if (allText.includes('COMBAT') || allText.includes('DEFEATED')) {
            className += ' combat-result';
        } else if (allText.includes('CHARACTER SHEET') || allText.includes('STATS')) {
            className += ' character-sheet';
        }
        
        const htmlLines = lines.map(line => `<p class="system-line">${line}</p>`).join('\n');
        
        return `<div class="${className}">\n${htmlLines}\n</div>\n\n`;
    });
}

// Font size management
function changeFontSize(delta) {
    const currentIndex = fontSizes.indexOf(fontSize);
    const newIndex = Math.max(0, Math.min(fontSizes.length - 1, currentIndex + delta));
    fontSize = fontSizes[newIndex];
    
    document.body.className = document.body.className.replace(/font-size-\w+/g, '');
    document.body.classList.add(`font-size-${fontSize}`);
    
    localStorage.setItem('fontSize', fontSize);
}

function loadFontSize() {
    fontSize = localStorage.getItem('fontSize') || 'normal';
    document.body.classList.add(`font-size-${fontSize}`);
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
