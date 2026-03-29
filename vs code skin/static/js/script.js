const fileInput = document.getElementById('fileInput');
const previewImage = document.getElementById('previewImage');
const previewText = document.getElementById('previewText');
const resultSection = document.getElementById('resultSection');
const resultText = document.getElementById('resultText');
const confidenceFill = document.getElementById('confidenceFill');
const confidenceText = document.getElementById('confidenceText');
const assistantPanel = document.getElementById('assistantPanel');
const assistantContent = document.getElementById('assistantContent');
const predictBtn = document.getElementById('predictBtn');
const loadingIndicator = document.getElementById('loadingIndicator');
const avatarImg = document.getElementById('avatarImg');
const newPredictionBtn = document.getElementById('newPredictionBtn');
const uploadContainer = document.getElementById('uploadContainer');

// --- Data Structure for Predictions and Advice (Must match your label encoder's order/short codes) ---
const skinData = {
    // 0: "akiec" (Actinic Keratoses and Intraepithelial Carcinoma)
    0: {
        name: "Actinic Keratosis (AK)",
        type: "Malignant",
        desc: "⚠️ **Pre-cancerous spots.** Requires medical evaluation to prevent progression.",
        tips: ["Apply broad-spectrum **sunscreen** daily (SPF 30+).", "Wear **protective clothing** and hats.", "Schedule a **yearly check-up** with a dermatologist."],
        precautions: ["❌ Do not use tanning beds.", "❌ Avoid peak sun hours (10 AM - 4 PM)."],
        steps: ["**Schedule medical exam** soon.", "Track changes in size, shape, and texture."]
    },
    // 1: "bcc" (Basal Cell Carcinoma)
    1: {
        name: "Basal Cell Carcinoma (BCC)",
        type: "Malignant",
        desc: "🌱 **Most common, low-grade skin cancer.** Rarely spreads, but should be removed.",
        tips: ["Early treatment leads to a cure rate of nearly 100%.", "Use **SPF 50+** sunscreen, especially on affected areas."],
        precautions: ["❌ Do not attempt to treat it yourself.", "❌ Avoid picking or irritating the lesion."],
        steps: ["**Seek immediate consultation** with a dermatologist.", "Discuss removal or other treatment options."]
    },
    // 2: "bkl" (Benign Keratosis-like lesions)
    2: {
        name: "Benign Keratosis (BKL)",
        type: "Benign",
        desc: "✅ **Non-cancerous (benign) growth.** Common in older adults, usually no treatment needed.",
        tips: ["They are generally harmless, but can be cosmetically removed.", "Moisturizers can reduce dryness and irritation."],
        precautions: ["Monitor for ** rapid changes** in color or bleeding.", "Consult a doctor if it causes discomfort."],
        steps: ["No immediate action needed.", "If concerned, mention it at your next check-up."]
    },
    // 3: "df" (Dermatofibroma)
    3: {
        name: "Dermatofibroma (DF)",
        type: "Benign",
        desc: "✅ **Benign, harmless skin nodule.** Often firm and slightly raised.",
        tips: ["They can persist for years without change.", "Often appears after an insect bite or trauma."],
        precautions: ["Avoid trauma to the area.", "If it grows rapidly or changes, see a doctor."],
        steps: ["No medical intervention required.", "Reassurance that it is benign."]
    },
    // 4: "mel" (Melanoma) - HIGH RISK
    4: {
        name: "Melanoma (MEL)",
        type: "Malignant",
        desc: "🚨 **Highly dangerous form of skin cancer.** Spreads quickly. **Immediate attention required.**",
        tips: ["**Early detection saves lives.**", "Check entire body monthly using the **ABCDE** method."],
        precautions: ["❌ **Never ignore** a suspicious mole.", "❌ Use high SPF and seek shade religiously."],
        steps: ["**Go to a hospital or clinic NOW.**", "Request an immediate biopsy.", "Follow oncology advice strictly."]
    },
    // 5: "nv" (Melanocytic Nevi)
    5: {
        name: "Melanocytic Nevi (NV) - Mole",
        type: "Benign",
        desc: "✅ **Common mole.** Usually harmless, but monitor for changes.",
        tips: ["Apply sunscreen to moles.", "Learn the **ABCDE** rule for early detection."],
        precautions: ["Avoid excessive sun exposure.", "Have a professional skin exam annually."],
        steps: ["Routine monitoring.", "Consult a doctor if it changes shape or color."]
    },
    // 6: "vasc" (Vascular lesions)
    6: {
        name: "Vascular Lesion (VASC)",
        type: "Benign",
        desc: "✅ **Benign blood vessel growth.** Often appears red or purple.",
        tips: ["Usually harmless and may fade.", "Laser treatments are available for removal if desired."],
        precautions: ["Protect the area from harsh rubbing.", "If it bleeds or grows quickly, see a doctor."],
        steps: ["No immediate action needed.", "Monitor for unexpected changes."]
    }
};

// --- Event Handlers ---

fileInput.addEventListener('change', function(e){
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            previewImage.src = event.target.result;
            previewImage.classList.remove('hidden');
            previewText.classList.add('hidden');
            resultSection.classList.add('hidden'); 
            assistantContent.innerHTML = '<p class="initial-msg">Press "Get AI Analysis" to begin!</p>';
            assistantPanel.classList.add('hidden');
            document.body.style.background = "linear-gradient(135deg, #f5f7fa, #c3cfe2)"; 
            newPredictionBtn.classList.add('hidden'); 
            predictBtn.classList.remove('hidden'); 
            predictBtn.disabled = false;
        };
        reader.readAsDataURL(file);
    }
});

function captureImage(){
    alert("Camera capture feature requires a more complex browser/server setup.");
}

// --- API Communication and Prediction ---

async function predictResult() {
    if (fileInput.files.length === 0) {
        alert("Please select an image first!");
        return;
    }

    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append('file', file);

    // UI state: Loading
    predictBtn.disabled = true;
    predictBtn.textContent = '⏳ Analyzing...';
    loadingIndicator.classList.remove('hidden');
    resultSection.classList.add('hidden');
    assistantContent.innerHTML = '<div class="typing-loader"></div><p>Processing image and running model...</p>';
    assistantPanel.classList.remove('hidden');

    try {
        const response = await fetch('/predict', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            const predictedClassIndex = data.predicted_class_index;
            const confidence = data.confidence;
            
            const adviceData = skinData[predictedClassIndex];

            if (adviceData) {
                updateResultUI(adviceData, confidence, predictedClassIndex);
            } else {
                alert(`Prediction Success, but advice data for class index ${predictedClassIndex} is missing in script.js.`);
                resetUI();
            }

        } else {
            alert(`Prediction Error: ${data.error || "An unknown error occurred on the server."}`);
            resetUI();
        }

    } catch (error) {
        console.error('Fetch error:', error);
        alert('Could not connect to the AI model server (Flask app).');
        resetUI();
    }
}


// --- UI Update Logic and Advanced Features ---

function updateResultUI(data, confidence, classIndex) {
    // 1. Result Section Update
    resultSection.classList.remove('hidden');
    
    // NEW: Include the Malignant/Benign classification in the main text
    const resultType = data.type;
    const typeColor = (resultType === "Malignant") ? "#e03131" : "#26a269";

    // Set high-level classification text (Example: 🔬 Malignant: Basal Cell Carcinoma (BCC))
    resultText.innerHTML = `
        <span style="color: ${typeColor}; font-weight: 700;">
            ${(resultType === "Malignant") ? '🚨 Malignant' : '✅ Benign'}
        </span>: ${data.name}
    `;
    
    // Set colors and body background based on risk
    const isHighRisk = (classIndex === 4 || classIndex === 0 || classIndex === 1);
    const riskColor = isHighRisk ? "#e03131" : "#26a269"; 

    confidenceFill.style.width = confidence + "%";
    confidenceFill.style.background = riskColor;
    confidenceText.textContent = `🧠 AI Confidence: ${confidence}%`;

    document.body.style.background = isHighRisk ?
        "linear-gradient(135deg, #ffe5e5, #fff0f0)" : "linear-gradient(135deg, #d4f7e8, #f5fff9)";

    // 2. Assistant Panel Update (Typing Effect)
    assistantContent.innerHTML = ''; 
    
    const cards = [
        { icon: '📝', title: 'Summary & Context', body: [data.desc] },
        { icon: '💡', title: 'Health Tips', body: data.tips },
        { icon: '🛡️️', title: 'Important Precautions', body: data.precautions },
        { icon: '🚨', title: 'Immediate Next Steps', body: data.steps }
    ];
    showAssistantTyping(cards);
    
    // 3. UI State Finalization 
    predictBtn.disabled = true; 
    predictBtn.classList.add('hidden'); 
    loadingIndicator.classList.add('hidden');

    newPredictionBtn.classList.remove('hidden');
    uploadContainer.classList.add('hidden'); 
}

function resetUI() {
    predictBtn.disabled = false;
    predictBtn.textContent = '🔍 Get AI Analysis';
    loadingIndicator.classList.add('hidden');
    resultSection.classList.add('hidden');
    assistantContent.innerHTML = '<p class="initial-msg">An error occurred. Please try another image or check the server console.</p>';
    
    newPredictionBtn.classList.add('hidden');
    predictBtn.classList.remove('hidden');
    uploadContainer.classList.remove('hidden');
}

function togglePanel(){
    assistantPanel.classList.toggle('hidden');
}

function showAssistantTyping(cards){
    assistantPanel.classList.remove('hidden');
    let i = 0;
    
    function showNextCard() {
        if (i >= cards.length) { return; }
        
        const cardData = cards[i];
        const card = document.createElement('div');
        card.className = 'assistant-card';
        card.innerHTML = `<div class="assistant-card-icon">${cardData.icon}</div>
                          <div class="assistant-card-content">
                            <h4>${cardData.title}</h4>
                            <ul id="list-${i}"></ul>
                          </div>`;
        assistantContent.appendChild(card);
        setTimeout(() => { card.classList.add('visible'); }, 50);

        const ul = document.getElementById(`list-${i}`);
        let j = 0;

        function typeNextItem() {
            if (j >= cardData.body.length) {
                i++;
                setTimeout(showNextCard, 800); 
                return;
            }
            
            const li = document.createElement('li');
            li.innerHTML = cardData.body[j];
            ul.appendChild(li);
            li.style.opacity = 0;
            
            setTimeout(() => { li.style.opacity = 1; }, 50);

            j++;
            setTimeout(typeNextItem, 400); 
        }
        
        typeNextItem(); 
    }
    
    showNextCard();
}

let waveInterval;
function startWaving() {
    waveInterval = setInterval(() => {
        avatarImg.classList.add('waving');
        setTimeout(() => avatarImg.classList.remove('waving'), 500); 
    }, 5000); 
}

document.addEventListener('DOMContentLoaded', startWaving);