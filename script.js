const questions = [
    "Mata Cerah, bulat, bersinar",
    "Bulu halus, mengkilap, rapi",
    "Gerakan lincah dan aktif",
    "Nafsu makan tinggi",
    "Lubang dubur/kloaka basah, lebar, dan elastis",
    "Terdapat cacat fisik",
    "Tubuh membulat dan berisi",
    "Warna dubur/kloaka kemerahan/pink",
    "Perut terasa lunak/empuk saat diraba",
    "Berat badan (140g - 160g)"
];

const optionLabels = [
    "Bibit unggul",
    "Bibit standar",
    "Bibit kurang bagus"
];

// Stores selections: { questionIndex: [optionIndex1, optionIndex2] }
let userSelections = {}; 
let finalSubmissionData = [];

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    renderQuestions();
    
    // Prevent default form submission
    document.getElementById('confidenceForm').addEventListener('submit', (e) => {
        e.preventDefault();
        handleSubmit();
    });
});

function renderQuestions() {
    const container = document.getElementById('questionsContainer');
    container.innerHTML = '';

    questions.forEach((q, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        
        let optionsHtml = '';
        optionLabels.forEach((opt, optIndex) => {
            optionsHtml += `
                <label class="option-label">
                    <input type="checkbox" name="q${index}" value="${optIndex}" onchange="handleSelection(${index}, ${optIndex}, this.checked)">
                    ${opt}
                </label>
            `;
        });

        card.innerHTML = `
            <div class="question-title">${index + 1}. ${q}</div>
            <div class="options-group">
                ${optionsHtml}
            </div>
        `;
        container.appendChild(card);
    });
}

function handleSelection(qIndex, optIndex, isChecked) {
    if (!userSelections[qIndex]) {
        userSelections[qIndex] = [];
    }

    if (isChecked) {
        if (!userSelections[qIndex].includes(optIndex)) {
            userSelections[qIndex].push(optIndex);
        }
    } else {
        userSelections[qIndex] = userSelections[qIndex].filter(i => i !== optIndex);
        if (userSelections[qIndex].length === 0) {
            delete userSelections[qIndex];
        }
    }
}

function goToPage2() {
    const sortedQKeys = Object.keys(userSelections);
    if (sortedQKeys.length === 0) {
        alert("Silakan pilih minimal satu jawaban sebelum melanjutkan.");
        return;
    }
    
    // Switch Views
    document.getElementById('page1').classList.add('hidden');
    document.getElementById('page1').classList.remove('active');
    
    document.getElementById('page2').classList.remove('hidden');
    document.getElementById('page2').classList.add('active');
    
    renderConfidenceInputs();
    window.scrollTo(0, 0);
}

function goToPage1() {
    document.getElementById('page2').classList.add('hidden');
    document.getElementById('page2').classList.remove('active');
    
    document.getElementById('page1').classList.remove('hidden');
    document.getElementById('page1').classList.add('active');
    window.scrollTo(0, 0);
}

function renderConfidenceInputs() {
    const container = document.getElementById('confidenceContainer');
    container.innerHTML = '';
    
    const sortedQKeys = Object.keys(userSelections).sort((a,b) => parseInt(a) - parseInt(b));

    sortedQKeys.forEach(qKey => {
        const qIndex = parseInt(qKey);
        const selectedOptions = userSelections[qKey];
        
        // Create a card for the Question
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `<div class="question-title">${qIndex + 1}. ${questions[qIndex]}</div>`;

        // For each selected option, add MB/MD inputs
        selectedOptions.sort().forEach(optIndex => {
            const group = document.createElement('div');
            group.className = 'confidence-group';
            
            group.innerHTML = `
                <div class="confidence-label">Jawaban: ${optionLabels[optIndex]}</div>
                <div class="input-row">
                    <div class="input-wrapper">
                        <label>Tingkat Keyakinan (MB) [0-10]</label>
                        <input type="number" min="0" max="10" name="mb_${qIndex}_${optIndex}" required placeholder="0-10">
                    </div>
                    <div class="input-wrapper">
                        <label>Tingkat Ketidakyakinan (MD) [0-10]</label>
                        <input type="number" min="0" max="10" name="md_${qIndex}_${optIndex}" required placeholder="0-10">
                    </div>
                </div>
            `;
            card.appendChild(group);
        });

        container.appendChild(card);
    });
}

function handleSubmit() {
    // Collect all data
    finalSubmissionData = [];
    const sortedQKeys = Object.keys(userSelections).sort((a,b) => parseInt(a) - parseInt(b));

    sortedQKeys.forEach(qKey => {
        const qIndex = parseInt(qKey);
        const selectedOptions = userSelections[qKey];
        
        selectedOptions.forEach(optIndex => {
            const mb = document.querySelector(`input[name="mb_${qIndex}_${optIndex}"]`).value;
            const md = document.querySelector(`input[name="md_${qIndex}_${optIndex}"]`).value;
            
            finalSubmissionData.push({
                question: questions[qIndex],
                answer: optionLabels[optIndex],
                mb: parseFloat(mb),
                md: parseFloat(md)
            });
        });
    });

    console.log("Submission Data:", finalSubmissionData);
    
    document.getElementById('page2').classList.add('hidden');
    document.getElementById('resultsPage').classList.remove('hidden');
    window.scrollTo(0, 0);
}

function generatePDF() {
    // 1. Prepare the HTML structure for PDF
    const pdfContent = document.getElementById('pdfContent');
    const pdfDate = document.getElementById('pdfDate');
    
    // Set Date
    const now = new Date();
    pdfDate.innerText = now.toLocaleDateString('id-ID') + ' ' + now.toLocaleTimeString('id-ID');

    // Build Content
    let html = '';
    let currentQuestion = '';

    finalSubmissionData.forEach(item => {
        if (item.question !== currentQuestion) {
            if (currentQuestion !== '') html += `</div>`; // Close previous question div
            currentQuestion = item.question;
            html += `
                <div class="pdf-item">
                    <div class="pdf-question">${item.question}</div>
            `;
        }
        
        html += `
            <div class="pdf-answer-row">
                - <strong>${item.answer}</strong> | MB: ${item.mb} | MD: ${item.md}
            </div>
        `;
    });
    
    if (html !== '') html += `</div>`; // Close last div

    pdfContent.innerHTML = html;

    // 2. Options for html2pdf
    const element = document.getElementById('pdfReport');
    // We need to show it temporarily to capture, but html2pdf can render hidden elements if clonned.
    // However, simplest is to temporarily display it off-screen or similar.
    // Better yet, html2pdf handles it by cloning. But styles need to be computed.
    // Let's make it visible but absolute positioned off-screen to ensure rendering is correct before capture?
    // Actually, simply putting 'display: block' immediately before print might be safer.
    
    element.style.display = 'block';

    const opt = {
        margin:       10,
        filename:     'Hasil_Wawancara_Pakar.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2 },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // New Promise-based usage
    html2pdf().set(opt).from(element).save().then(() => {
        element.style.display = 'none'; // Hide again
    });
}
