// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultsContainer = document.getElementById('resultsContainer');
const resultsContent = document.getElementById('resultsContent');
const scoreValue = document.getElementById('scoreValue');

// Scam Checker Elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const scamTextInput = document.getElementById('scamTextInput');
const scamUrlInput = document.getElementById('scamUrlInput');
const emailInput = document.getElementById('emailInput');
const checkScamBtn = document.getElementById('checkScamBtn');
const checkUrlBtn = document.getElementById('checkUrlBtn');
const checkEmailBtn = document.getElementById('checkEmailBtn');
const scamResults = document.getElementById('scamResults');
const riskLevel = document.getElementById('riskLevel');
const riskText = document.getElementById('riskText');
const scamDetails = document.getElementById('scamDetails');

// Middleman Service Elements
const middlemanTabBtns = document.querySelectorAll('.middleman-tab-btn');
const middlemanTabContents = document.querySelectorAll('.middleman-tab-content');
const createTransactionBtn = document.getElementById('createTransactionBtn');
const verifyTransactionBtn = document.getElementById('verifyTransactionBtn');
const trackTransactionBtn = document.getElementById('trackTransactionBtn');
const middlemanResults = document.getElementById('middlemanResults');
const statusIndicator = document.getElementById('statusIndicator');
const statusText = document.getElementById('statusText');
const transactionDetails = document.getElementById('transactionDetails');

// Payments Elements
const paymentTabBtns = document.querySelectorAll('.payment-tab-btn');
const paymentTabContents = document.querySelectorAll('.payment-tab-content');
const paymentType = document.getElementById('paymentType');
const paymentAmount = document.getElementById('paymentAmount');
const paymentMethod = document.getElementById('paymentMethod');
const paymentEmail = document.getElementById('paymentEmail');
const processPaymentBtn = document.getElementById('processPaymentBtn');
const paymentResults = document.getElementById('paymentResults');
const paymentStatusIndicator = document.getElementById('paymentStatusIndicator');
const paymentStatusText = document.getElementById('paymentStatusText');
const paymentDetails = document.getElementById('paymentDetails');
const historyFilter = document.getElementById('historyFilter');
const dateFilter = document.getElementById('dateFilter');
const paymentHistoryBody = document.getElementById('paymentHistoryBody');

// Navigation
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

// State
let uploadedFile = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    setupSmoothScrolling();
});

// Event Listeners
function setupEventListeners() {
    // Mobile menu toggle
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });

    // File upload
    uploadArea.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleFileDrop);

    // Analyze button
    analyzeBtn.addEventListener('click', analyzeCV);

    // Tab switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Scam checker buttons
    checkScamBtn.addEventListener('click', () => checkScam('text'));
    checkUrlBtn.addEventListener('click', () => checkScam('url'));
    checkEmailBtn.addEventListener('click', () => checkScam('email'));

    // Middleman service tab switching
    middlemanTabBtns.forEach(btn => {
        btn.addEventListener('click', () => switchMiddlemanTab(btn.dataset.tab));
    });

    // Middleman service buttons
    createTransactionBtn.addEventListener('click', createTransaction);
    verifyTransactionBtn.addEventListener('click', verifyTransaction);
    trackTransactionBtn.addEventListener('click', trackTransaction);

    // Payments tab switching
    paymentTabBtns.forEach(btn => {
        btn.addEventListener('click', () => switchPaymentTab(btn.dataset.tab));
    });

    // Payments functionality
    paymentType.addEventListener('change', updatePaymentAmount);
    paymentAmount.addEventListener('input', updatePaymentSummary);
    paymentMethod.addEventListener('change', showPaymentMethodDetails);
    processPaymentBtn.addEventListener('click', processPayment);
    historyFilter.addEventListener('change', loadPaymentHistory);
    dateFilter.addEventListener('change', loadPaymentHistory);
}

// Smooth scrolling
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Navigation helper
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// File Upload Handlers
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        processFile(file);
    }
}

function handleDragOver(e) {
    e.preventDefault();
    uploadArea.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
}

function handleFileDrop(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const file = e.dataTransfer.files[0];
    if (file) {
        processFile(file);
    }
}

function processFile(file) {
    // Validate file type
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
        showMessage('Please upload a PDF, DOC, or DOCX file.', 'error');
        return;
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
        showMessage('File size must be less than 10MB.', 'error');
        return;
    }

    uploadedFile = file;
    updateUploadArea(file.name);
    analyzeBtn.disabled = false;
    
    showMessage('File uploaded successfully!', 'success');
}

function updateUploadArea(fileName) {
    const uploadContent = uploadArea.querySelector('.upload-content');
    uploadContent.innerHTML = `
        <i class="fas fa-file-check"></i>
        <h3>${fileName}</h3>
        <p>File ready for analysis</p>
        <button class="btn btn-secondary" onclick="clearFile()">
            <i class="fas fa-times"></i> Remove
        </button>
    `;
}

function clearFile() {
    uploadedFile = null;
    fileInput.value = '';
    analyzeBtn.disabled = true;
    resultsContainer.style.display = 'none';
    
    const uploadContent = uploadArea.querySelector('.upload-content');
    uploadContent.innerHTML = `
        <i class="fas fa-cloud-upload-alt"></i>
        <h3>Drop your CV here</h3>
        <p>or click to browse</p>
        <p class="file-types">Supported: PDF, DOC, DOCX (Max 10MB)</p>
    `;
}

// CV Analysis
async function analyzeCV() {
    if (!uploadedFile) {
        showMessage('Please upload a CV first.', 'error');
        return;
    }

    // Show loading state
    analyzeBtn.disabled = true;
    analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
    
    try {
        const formData = new FormData();
        formData.append('cvFile', uploadedFile);
        
        // Add analysis options
        const options = {
            grammar: document.querySelector('input[type="checkbox"]:checked')?.value === 'grammar' || true,
            skills: document.querySelector('input[type="checkbox"]:checked')?.value === 'skills' || true,
            experience: document.querySelector('input[type="checkbox"]:checked')?.value === 'experience' || true,
            education: document.querySelector('input[type="checkbox"]:checked')?.value === 'education' || true
        };
        formData.append('options', JSON.stringify(options));

        const response = await fetch('/api/cv/analyze', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Failed to analyze CV');
        }

        const result = await response.json();
        
        // Poll for results
        pollAnalysisResults(result.analysisId);
        
        showMessage('CV uploaded successfully! Analysis in progress...', 'success');
        
    } catch (error) {
        console.error('CV analysis error:', error);
        showMessage('Failed to analyze CV. Please try again.', 'error');
        
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<i class="fas fa-microscope"></i> Start Analysis';
    }
}

// Poll for analysis results
async function pollAnalysisResults(analysisId) {
    const maxAttempts = 30; // 30 attempts * 2 seconds = 1 minute timeout
    let attempts = 0;

    const poll = async () => {
        try {
            const response = await fetch(`/api/cv/analysis/${analysisId}`);
            
            if (!response.ok) {
                throw new Error('Failed to get analysis results');
            }

            const result = await response.json();
            
            if (result.status === 'completed') {
                displayResults(result.results);
                analyzeBtn.disabled = false;
                analyzeBtn.innerHTML = '<i class="fas fa-microscope"></i> Start Analysis';
                showMessage('CV analysis completed!', 'success');
            } else if (result.status === 'failed') {
                throw new Error('Analysis failed');
            } else if (attempts < maxAttempts) {
                attempts++;
                setTimeout(poll, 2000); // Poll every 2 seconds
            } else {
                throw new Error('Analysis timeout');
            }
        } catch (error) {
            console.error('Polling error:', error);
            showMessage('Failed to get analysis results. Please try again.', 'error');
            
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<i class="fas fa-microscope"></i> Start Analysis';
        }
    };

    poll();
}

function displayResults(results) {
    scoreValue.textContent = `${results.overall}%`;
    
    // Update score color based on value
    if (results.overall >= 80) {
        scoreValue.style.color = 'var(--success-color)';
    } else if (results.overall >= 60) {
        scoreValue.style.color = 'var(--warning-color)';
    } else {
        scoreValue.style.color = 'var(--danger-color)';
    }
    
    resultsContent.innerHTML = results.sections.map(section => `
        <div class="result-item">
            <h4>${section.title}</h4>
            <p>${section.feedback}</p>
            <span class="score">${section.score}%</span>
            ${section.suggestions.length > 0 ? `
                <div style="margin-top: 1rem;">
                    <strong>Suggestions:</strong>
                    <ul style="margin-top: 0.5rem; padding-left: 1.5rem;">
                        ${section.suggestions.map(suggestion => `<li>${suggestion}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
        </div>
    `).join('');
    
    resultsContainer.style.display = 'block';
    resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Tab Switching
function switchTab(tabName) {
    // Update button states
    tabBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    
    // Update content visibility
    tabContents.forEach(content => {
        content.classList.toggle('active', content.id === `${tabName}-tab`);
    });
    
    // Hide previous results
    scamResults.style.display = 'none';
}

// Scam Detection
async function checkScam(type) {
    let content = '';
    
    switch(type) {
        case 'text':
            content = scamTextInput.value.trim();
            break;
        case 'url':
            content = scamUrlInput.value.trim();
            break;
        case 'email':
            content = emailInput.value.trim();
            break;
    }
    
    if (!content) {
        showMessage('Please enter content to analyze.', 'error');
        return;
    }
    
    // Show loading state
    const button = type === 'text' ? checkScamBtn : type === 'url' ? checkUrlBtn : checkEmailBtn;
    const originalText = button.innerHTML;
    button.disabled = true;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
    
    try {
        const response = await fetch('/api/scam/check', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                type,
                content
            })
        });

        if (!response.ok) {
            throw new Error('Failed to check for scams');
        }

        const result = await response.json();
        
        // Poll for results
        pollScamResults(result.checkId);
        
        showMessage('Scam check initiated! Analysis in progress...', 'success');
        
    } catch (error) {
        console.error('Scam check error:', error);
        showMessage('Failed to check for scams. Please try again.', 'error');
        
        button.disabled = false;
        button.innerHTML = originalText;
    }
}

// Poll for scam check results
async function pollScamResults(checkId) {
    const maxAttempts = 20; // 20 attempts * 2 seconds = 40 seconds timeout
    let attempts = 0;

    const poll = async () => {
        try {
            const response = await fetch(`/api/scam/check/${checkId}`);
            
            if (!response.ok) {
                throw new Error('Failed to get scam check results');
            }

            const result = await response.json();
            
            if (result.status === 'completed') {
                displayScamResults(result.results);
                
                // Re-enable the appropriate button
                const buttonType = result.type === 'text' ? checkScamBtn : 
                                 result.type === 'url' ? checkUrlBtn : checkEmailBtn;
                buttonType.disabled = false;
                buttonType.innerHTML = buttonType.innerHTML.replace('<i class="fas fa-spinner fa-spin"></i> ', '');
                
                showMessage('Scam analysis completed!', 'success');
            } else if (result.status === 'failed') {
                throw new Error('Scam check failed');
            } else if (attempts < maxAttempts) {
                attempts++;
                setTimeout(poll, 2000); // Poll every 2 seconds
            } else {
                throw new Error('Scam check timeout');
            }
        } catch (error) {
            console.error('Scam polling error:', error);
            showMessage('Failed to get scam check results. Please try again.', 'error');
            
            // Re-enable all buttons
            [checkScamBtn, checkUrlBtn, checkEmailBtn].forEach(btn => {
                btn.disabled = false;
                btn.innerHTML = btn.innerHTML.replace('<i class="fas fa-spinner fa-spin"></i> ', '');
            });
        }
    };

    poll();
}

function displayScamResults(results) {
    // Update risk meter
    riskLevel.style.width = `${results.riskScore}%`;
    riskText.textContent = results.riskLevelText;
    
    // Update risk text color
    riskText.style.color = results.riskScore >= 70 ? 'var(--danger-color)' :
                           results.riskScore >= 40 ? 'var(--warning-color)' :
                           'var(--success-color)';
    
    // Display details
    scamDetails.innerHTML = results.details.map(detail => `
        <div class="detail-item ${detail.type}">
            <h4>${detail.title}</h4>
            <p>${detail.description}</p>
        </div>
    `).join('');
    
    scamResults.style.display = 'block';
    scamResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Message Display
function showMessage(message, type) {
    // Remove existing messages
    const existingMessage = document.querySelector('.success-message, .error-message, .warning-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `${type}-message`;
    
    const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'exclamation-triangle';
    
    messageDiv.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span>${message}</span>
    `;
    
    // Insert at the top of the main content
    const main = document.querySelector('main');
    main.insertBefore(messageDiv, main.firstChild);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}

// Utility Functions
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validateUrl(url) {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K to focus search (if we add search later)
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        // Focus search input when implemented
    }
    
    // Escape to close mobile menu
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
    }
});

// Performance optimization - debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe feature cards for animation
document.addEventListener('DOMContentLoaded', () => {
    const featureCards = document.querySelectorAll('.feature-card');
    featureCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
});

// Middleman Service Functions
function switchMiddlemanTab(tabName) {
    // Update button states
    middlemanTabBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    
    // Update content visibility
    middlemanTabContents.forEach(content => {
        content.classList.toggle('active', content.id === `${tabName}-tab`);
    });
    
    // Hide previous results
    middlemanResults.style.display = 'none';
}

async function createTransaction() {
    const buyerName = document.getElementById('buyerName').value.trim();
    const sellerName = document.getElementById('sellerName').value.trim();
    const itemDescription = document.getElementById('itemDescription').value.trim();
    const amount = document.getElementById('amount').value;
    const paymentMethod = document.getElementById('paymentMethod').value;
    const deliveryMethod = document.getElementById('deliveryMethod').value;
    const deliveryAddress = document.getElementById('deliveryAddress').value.trim();

    // Validation
    if (!buyerName || !sellerName || !itemDescription || !amount || !paymentMethod || !deliveryMethod) {
        showMessage('Ju lutemi plotësoni të gjitha fushat e kërkuara.', 'error');
        return;
    }

    if (parseFloat(amount) <= 0) {
        showMessage('Shuma duhet të jetë më e madhe se 0.', 'error');
        return;
    }

    // Show loading state
    const originalText = createTransactionBtn.innerHTML;
    createTransactionBtn.disabled = true;
    createTransactionBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Duke krijuar...';

    try {
        const response = await fetch('/api/middleman/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                buyerName,
                sellerName,
                itemDescription,
                amount,
                paymentMethod,
                deliveryMethod,
                deliveryAddress
            })
        });

        if (!response.ok) {
            throw new Error('Failed to create transaction');
        }

        const result = await response.json();
        
        displayTransactionResults({
            status: 'created',
            statusText: 'Transaksion i Krijuar',
            transactionId: result.transactionId,
            verificationCode: result.verificationCode,
            buyerName,
            sellerName,
            itemDescription,
            amount,
            paymentMethod,
            deliveryMethod,
            deliveryAddress
        });

        createTransactionBtn.disabled = false;
        createTransactionBtn.innerHTML = originalText;
        
        showMessage(`Transaksion i krijuar me sukses! ID: ${result.transactionId}`, 'success');
        
    } catch (error) {
        console.error('Create transaction error:', error);
        showMessage('Failed to create transaction. Please try again.', 'error');
        
        createTransactionBtn.disabled = false;
        createTransactionBtn.innerHTML = originalText;
    }
}

async function verifyTransaction() {
    const transactionId = document.getElementById('transactionId').value.trim();
    const verificationCode = document.getElementById('verificationCode').value.trim();

    if (!transactionId || !verificationCode) {
        showMessage('Ju lutemi vendosni ID-në e transaksionit dhe kodin e verifikimit.', 'error');
        return;
    }

    // Show loading state
    const originalText = verifyTransactionBtn.innerHTML;
    verifyTransactionBtn.disabled = true;
    verifyTransactionBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Duke verifikuar...';

    try {
        const response = await fetch('/api/middleman/verify', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                transactionId,
                verificationCode
            })
        });

        if (!response.ok) {
            throw new Error('Failed to verify transaction');
        }

        const result = await response.json();

        displayTransactionResults({
            status: result.status,
            statusText: result.statusText,
            transactionId: result.transactionId,
            verifiedAt: result.verifiedAt
        });

        verifyTransactionBtn.disabled = false;
        verifyTransactionBtn.innerHTML = originalText;

        if (result.status === 'verified') {
            showMessage('Transaksioni u verifikua me sukses!', 'success');
        } else {
            showMessage('Kodi i verifikimit është i pavlefshëm.', 'error');
        }
        
    } catch (error) {
        console.error('Verify transaction error:', error);
        showMessage('Failed to verify transaction. Please try again.', 'error');
        
        verifyTransactionBtn.disabled = false;
        verifyTransactionBtn.innerHTML = originalText;
    }
}

async function trackTransaction() {
    const trackingId = document.getElementById('trackingId').value.trim();

    if (!trackingId) {
        showMessage('Ju lutemi vendosni ID-në e transaksionit për gjurmim.', 'error');
        return;
    }

    // Show loading state
    const originalText = trackTransactionBtn.innerHTML;
    trackTransactionBtn.disabled = true;
    trackTransactionBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Duke gjurmuar...';

    try {
        const response = await fetch(`/api/middleman/track/${trackingId}`);

        if (!response.ok) {
            throw new Error('Failed to track transaction');
        }

        const result = await response.json();

        displayTransactionResults({
            status: result.status,
            statusText: result.statusText,
            transactionId: result.transactionId,
            verificationStatus: result.verificationStatus,
            paymentStatus: result.paymentStatus,
            trackingNumber: result.trackingNumber,
            lastUpdated: result.lastUpdated,
            steps: result.timeline,
            buyerName: result.details.buyerName,
            sellerName: result.details.sellerName,
            itemDescription: result.details.itemDescription,
            amount: result.details.amount,
            paymentMethod: result.details.paymentMethod,
            deliveryMethod: result.details.deliveryMethod,
            deliveryAddress: result.details.deliveryAddress
        });

        trackTransactionBtn.disabled = false;
        trackTransactionBtn.innerHTML = originalText;

        showMessage(`Gjendja e transaksionit: ${result.statusText}`, 'success');
        
    } catch (error) {
        console.error('Track transaction error:', error);
        showMessage('Failed to track transaction. Please try again.', 'error');
        
        trackTransactionBtn.disabled = false;
        trackTransactionBtn.innerHTML = originalText;
    }
}

function displayTransactionResults(results) {
    // Update status indicator
    const statusClass = results.status === 'created' || results.status === 'verified' ? 'success' :
                        results.status === 'delivered' ? 'success' :
                        results.status === 'in_transit' ? 'warning' :
                        results.status === 'invalid' ? 'danger' : 'pending';
    
    statusIndicator.className = `status-indicator ${statusClass}`;
    statusText.textContent = results.statusText;

    // Display transaction details
    let detailsHTML = '';
    
    if (results.transactionId) {
        detailsHTML += `<div class="detail-row"><strong>ID e Transaksionit:</strong> ${results.transactionId}</div>`;
    }
    
    if (results.verificationCode) {
        detailsHTML += `<div class="detail-row"><strong>Kodi i Verifikimit:</strong> ${results.verificationCode}</div>`;
    }
    
    if (results.buyerName) {
        detailsHTML += `<div class="detail-row"><strong>Blerësi:</strong> ${results.buyerName}</div>`;
    }
    
    if (results.sellerName) {
        detailsHTML += `<div class="detail-row"><strong>Shitësi:</strong> ${results.sellerName}</div>`;
    }
    
    if (results.itemDescription) {
        detailsHTML += `<div class="detail-row"><strong>Artikulli:</strong> ${results.itemDescription}</div>`;
    }
    
    if (results.amount) {
        detailsHTML += `<div class="detail-row"><strong>Shuma:</strong> €${parseFloat(results.amount).toFixed(2)}</div>`;
    }
    
    if (results.paymentMethod) {
        const methodMap = {
            'bank-transfer': 'Transfer Bankar',
            'paypal': 'PayPal',
            'credit-card': 'Kartë Krediti',
            'crypto': 'Kriptovaluta'
        };
        detailsHTML += `<div class="detail-row"><strong>Metoda e Pagesës:</strong> ${methodMap[results.paymentMethod] || results.paymentMethod}</div>`;
    }
    
    if (results.deliveryMethod) {
        const methodMap = {
            'pickup': 'Marrje personale',
            'courier': 'Kurier',
            'postal': 'Postë'
        };
        detailsHTML += `<div class="detail-row"><strong>Metoda e Dorëzimit:</strong> ${methodMap[results.deliveryMethod] || results.deliveryMethod}</div>`;
    }
    
    if (results.deliveryAddress) {
        detailsHTML += `<div class="detail-row"><strong>Adresa:</strong> ${results.deliveryAddress}</div>`;
    }
    
    if (results.verifiedAt) {
        detailsHTML += `<div class="detail-row"><strong>Verifikuar më:</strong> ${results.verifiedAt}</div>`;
    }
    
    if (results.lastUpdated) {
        detailsHTML += `<div class="detail-row"><strong>Përditësuar së fundmi:</strong> ${results.lastUpdated}</div>`;
    }
    
    if (results.steps) {
        detailsHTML += '<div class="tracking-timeline"><strong>Gjurmimi i Progresit:</strong><ul>';
        results.steps.forEach(step => {
            const stepClass = step.status === 'completed' ? 'completed' : 
                              step.status === 'active' ? 'active' : 'pending';
            detailsHTML += `<li class="${stepClass}">${step.title} - ${step.time}</li>`;
        });
        detailsHTML += '</ul></div>';
    }
    
    transactionDetails.innerHTML = detailsHTML;
    middlemanResults.style.display = 'block';
    middlemanResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Payments Functions
function switchPaymentTab(tabName) {
    // Update button states
    paymentTabBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    
    // Update content visibility
    paymentTabContents.forEach(content => {
        content.classList.toggle('active', content.id === `${tabName}-tab`);
    });
    
    // Hide previous results
    paymentResults.style.display = 'none';
    
    // Load payment history if history tab is selected
    if (tabName === 'history') {
        loadPaymentHistory();
    }
}

function updatePaymentAmount() {
    const typePrices = {
        'cv-analysis': 9.99,
        'scam-check': 4.99,
        'middleman-fee': 19.99,
        'premium': 29.99
    };
    
    const amount = typePrices[paymentType.value] || 0;
    paymentAmount.value = amount.toFixed(2);
    updatePaymentSummary();
}

function updatePaymentSummary() {
    const amount = parseFloat(paymentAmount.value) || 0;
    const tax = amount * 0.2; // 20% tax
    const total = amount + tax;
    
    document.getElementById('subtotal').textContent = `€${amount.toFixed(2)}`;
    document.getElementById('tax').textContent = `€${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `€${total.toFixed(2)}`;
}

function showPaymentMethodDetails() {
    const methodDetails = document.querySelector('.payment-method-details');
    
    const detailsHTML = {
        'credit-card': `
            <div class="card-details">
                <div class="form-row">
                    <div class="form-group">
                        <label for="cardNumber">Numri i Kartës</label>
                        <input type="text" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19">
                    </div>
                    <div class="form-group">
                        <label for="cardName">Emri në Kartë</label>
                        <input type="text" id="cardName" placeholder="John Doe">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="cardExpiry">Data e Skadencës</label>
                        <input type="text" id="cardExpiry" placeholder="MM/YY" maxlength="5">
                    </div>
                    <div class="form-group">
                        <label for="cardCVC">CVC</label>
                        <input type="text" id="cardCVC" placeholder="123" maxlength="3">
                    </div>
                </div>
            </div>
        `,
        'paypal': `
            <div class="paypal-details">
                <p>Do t'u drejtuani në PayPal për të përfunduar pagesën.</p>
                <div class="paypal-info">
                    <i class="fab fa-paypal"></i>
                    <span>Pagesë e sigurt me PayPal</span>
                </div>
            </div>
        `,
        'bank-transfer': `
            <div class="bank-details">
                <h4>Detajet e Transferit Bankar</h4>
                <div class="bank-info">
                    <div class="info-row">
                        <span>Banka:</span>
                        <span>Banka Shqiptare</span>
                    </div>
                    <div class="info-row">
                        <span>Llogaria:</span>
                        <span>123456789</span>
                    </div>
                    <div class="info-row">
                        <span>Emri:</span>
                        <span>CVGuard Sh.p.k</span>
                    </div>
                    <div class="info-row">
                        <span>SWIFT:</span>
                        <span>BKSHALTR</span>
                    </div>
                </div>
                <p class="bank-note">Ju lutemi përdorni ID-në e pagesës si referencë.</p>
            </div>
        `,
        'crypto': `
            <div class="crypto-details">
                <h4>Detajet e Kriptovalutës</h4>
                <div class="crypto-info">
                    <div class="info-row">
                        <span>Bitcoin:</span>
                        <span>1A2b3C4d5E6f7G8h9I0jK</span>
                    </div>
                    <div class="info-row">
                        <span>Ethereum:</span>
                        <span>0x1234567890abcdef1234567890abcdef123456</span>
                    </div>
                </div>
                <p class="crypto-note">Pagesa do të konfirmohet pas 3 konfirmimeve.</p>
            </div>
        `,
        'apple-pay': `
            <div class="apple-pay-details">
                <div class="apple-pay-info">
                    <i class="fab fa-apple"></i>
                    <span>Pagesa me Apple Pay</span>
                </div>
                <p>Duke shtypur "Proceso Pagesën", do të shfaqet dritarja e Apple Pay.</p>
            </div>
        `,
        'google-pay': `
            <div class="google-pay-details">
                <div class="google-pay-info">
                    <i class="fab fa-google"></i>
                    <span>Pagesa me Google Pay</span>
                </div>
                <p>Duke shtypur "Proceso Pagesën", do të shfaqet dritarja e Google Pay.</p>
            </div>
        `
    };
    
    methodDetails.innerHTML = detailsHTML[paymentMethod.value] || '';
    
    // Add card number formatting
    if (paymentMethod.value === 'credit-card') {
        const cardNumberInput = document.getElementById('cardNumber');
        cardNumberInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s/g, '');
            let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = formattedValue;
        });
        
        // Add expiry date formatting
        const expiryInput = document.getElementById('cardExpiry');
        expiryInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.slice(0, 2) + '/' + value.slice(2, 4);
            }
            e.target.value = value;
        });
    }
}

async function processPayment() {
    const type = paymentType.value;
    const amount = parseFloat(paymentAmount.value);
    const method = paymentMethod.value;
    const email = paymentEmail.value.trim();
    
    // Validation
    if (!type || !amount || !method || !email) {
        showMessage('Ju lutemi plotësoni të gjitha fushat e kërkuara.', 'error');
        return;
    }
    
    if (amount <= 0) {
        showMessage('Shuma duhet të jetë më e madhe se 0.', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showMessage('Ju lutemi vendosni një email të vlefshëm.', 'error');
        return;
    }
    
    // Additional validation for credit card
    if (method === 'credit-card') {
        const cardNumber = document.getElementById('cardNumber')?.value?.replace(/\s/g, '');
        const cardName = document.getElementById('cardName')?.value?.trim();
        const cardExpiry = document.getElementById('cardExpiry')?.value;
        const cardCVC = document.getElementById('cardCVC')?.value;
        
        if (!cardNumber || cardNumber.length < 16) {
            showMessage('Numri i kartës nuk është i vlefshëm.', 'error');
            return;
        }
        
        if (!cardName) {
            showMessage('Ju lutemi vendosni emrin në kartë.', 'error');
            return;
        }
        
        if (!cardExpiry || !cardExpiry.match(/^\d{2}\/\d{2}$/)) {
            showMessage('Data e skadencës nuk është e vlefshme.', 'error');
            return;
        }
        
        if (!cardCVC || cardCVC.length < 3) {
            showMessage('CVC nuk është i vlefshëm.', 'error');
            return;
        }
    }
    
    // Show loading state
    const originalText = processPaymentBtn.innerHTML;
    processPaymentBtn.disabled = true;
    processPaymentBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Duke procesuar...';
    
    try {
        const response = await fetch('/api/payments/process', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                type,
                amount,
                method,
                email,
                cardDetails: method === 'credit-card' ? {
                    cardNumber: document.getElementById('cardNumber')?.value?.replace(/\s/g, ''),
                    cardName: document.getElementById('cardName')?.value,
                    cardExpiry: document.getElementById('cardExpiry')?.value,
                    cardCVC: document.getElementById('cardCVC')?.value
                } : null
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to process payment');
        }
        
        const result = await response.json();
        
        displayPaymentResults({
            status: 'success',
            statusText: 'Pagesë e Suksesshme',
            paymentId: result.paymentId,
            type,
            amount,
            method,
            email,
            processedAt: new Date().toLocaleString('sq-AL')
        });
        
        // Reset form
        resetPaymentForm();
        
        showMessage('Pagesa u procesua me sukses!', 'success');
        
    } catch (error) {
        console.error('Payment processing error:', error);
        displayPaymentResults({
            status: 'error',
            statusText: 'Pagesë Dështoi',
            error: error.message
        });
        
        showMessage('Pagesa dështoi. Ju lutemi provoni përsëri.', 'error');
    }
    
    processPaymentBtn.disabled = false;
    processPaymentBtn.innerHTML = originalText;
}

function displayPaymentResults(results) {
    // Update status indicator
    const statusClass = results.status === 'success' ? 'success' : 'danger';
    paymentStatusIndicator.className = `status-indicator ${statusClass}`;
    paymentStatusText.textContent = results.statusText;
    
    // Display payment details
    let detailsHTML = '';
    
    if (results.paymentId) {
        detailsHTML += `<div class="detail-row"><strong>ID e Pagesës:</strong> ${results.paymentId}</div>`;
    }
    
    if (results.type) {
        const typeNames = {
            'cv-analysis': 'Analizë CV',
            'scam-check': 'Kontroll Mashtrimi',
            'middleman-fee': 'Tarifa Ndërmjetësi',
            'premium': 'Anëtarësim Premium'
        };
        detailsHTML += `<div class="detail-row"><strong>Lloji:</strong> ${typeNames[results.type] || results.type}</div>`;
    }
    
    if (results.amount) {
        detailsHTML += `<div class="detail-row"><strong>Shuma:</strong> €${results.amount.toFixed(2)}</div>`;
    }
    
    if (results.method) {
        const methodNames = {
            'credit-card': 'Kartë Krediti',
            'debit-card': 'Kartë Debiti',
            'paypal': 'PayPal',
            'bank-transfer': 'Transfer Bankar',
            'crypto': 'Kriptovaluta',
            'apple-pay': 'Apple Pay',
            'google-pay': 'Google Pay'
        };
        detailsHTML += `<div class="detail-row"><strong>Metoda:</strong> ${methodNames[results.method] || results.method}</div>`;
    }
    
    if (results.email) {
        detailsHTML += `<div class="detail-row"><strong>Email:</strong> ${results.email}</div>`;
    }
    
    if (results.processedAt) {
        detailsHTML += `<div class="detail-row"><strong>Procesuar më:</strong> ${results.processedAt}</div>`;
    }
    
    if (results.error) {
        detailsHTML += `<div class="detail-row error"><strong>Gabimi:</strong> ${results.error}</div>`;
    }
    
    paymentDetails.innerHTML = detailsHTML;
    paymentResults.style.display = 'block';
    paymentResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function resetPaymentForm() {
    paymentType.value = '';
    paymentAmount.value = '';
    paymentMethod.value = '';
    paymentEmail.value = '';
    document.querySelector('.payment-method-details').innerHTML = '';
    updatePaymentSummary();
}

async function loadPaymentHistory() {
    try {
        const filter = historyFilter.value;
        const dateRange = dateFilter.value;
        
        const response = await fetch(`/api/payments/history?filter=${filter}&dateRange=${dateRange}`);
        
        if (!response.ok) {
            throw new Error('Failed to load payment history');
        }
        
        const result = await response.json();
        displayPaymentHistory(result.payments);
        
    } catch (error) {
        console.error('Load payment history error:', error);
        paymentHistoryBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 2rem;">
                    <p style="color: var(--text-light);">Dështoi ngarkimi i historikut të pagesave.</p>
                </td>
            </tr>
        `;
    }
}

function displayPaymentHistory(payments) {
    if (!payments || payments.length === 0) {
        paymentHistoryBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 2rem;">
                    <p style="color: var(--text-light);">Nuk u gjetën pagesa.</p>
                </td>
            </tr>
        `;
        return;
    }
    
    const typeNames = {
        'cv-analysis': 'Analizë CV',
        'scam-check': 'Kontroll Mashtrimi',
        'middleman-fee': 'Tarifa Ndërmjetësi',
        'premium': 'Anëtarësim Premium'
    };
    
    const methodNames = {
        'credit-card': 'Kartë Krediti',
        'debit-card': 'Kartë Debiti',
        'paypal': 'PayPal',
        'bank-transfer': 'Transfer Bankar',
        'crypto': 'Kriptovaluta',
        'apple-pay': 'Apple Pay',
        'google-pay': 'Google Pay'
    };
    
    const statusClasses = {
        'completed': 'success',
        'pending': 'warning',
        'failed': 'danger'
    };
    
    const statusNames = {
        'completed': 'E Përfunduar',
        'pending': 'Duke Pritur',
        'failed': 'Dështoi'
    };
    
    paymentHistoryBody.innerHTML = payments.map(payment => `
        <tr>
            <td>${payment.paymentId}</td>
            <td>${new Date(payment.createdAt).toLocaleDateString('sq-AL')}</td>
            <td>${typeNames[payment.type] || payment.type}</td>
            <td>€${payment.amount.toFixed(2)}</td>
            <td>${methodNames[payment.method] || payment.method}</td>
            <td><span class="status-badge ${statusClasses[payment.status]}">${statusNames[payment.status] || payment.status}</span></td>
            <td>
                <button class="btn btn-sm btn-secondary" onclick="viewPaymentDetails('${payment.paymentId}')">
                    <i class="fas fa-eye"></i> Shiko
                </button>
            </td>
        </tr>
    `).join('');
}

async function viewPaymentDetails(paymentId) {
    try {
        const response = await fetch(`/api/payments/${paymentId}`);
        
        if (!response.ok) {
            throw new Error('Failed to load payment details');
        }
        
        const payment = await response.json();
        
        displayPaymentResults({
            status: payment.status,
            statusText: statusNames[payment.status] || payment.status,
            paymentId: payment.paymentId,
            type: payment.type,
            amount: payment.amount,
            method: payment.method,
            email: payment.email,
            processedAt: new Date(payment.createdAt).toLocaleString('sq-AL')
        });
        
        // Switch to process tab to show results
        switchPaymentTab('process');
        
    } catch (error) {
        console.error('View payment details error:', error);
        showMessage('Dështoi ngarkimi i detajeve të pagesës.', 'error');
    }
}