
document.addEventListener('DOMContentLoaded', () => {
    // State
    let currentUserType = null;
    let currentQuestionIndex = 0;
    let answers = {};

    // DOM Elements
    const landingView = document.getElementById('landing-view');
    const instrumentView = document.getElementById('instrument-view');
    const resultsView = document.getElementById('results-view');

    // Initialize
    initLanding();

    function initLanding() {
        showView(landingView);
        document.querySelectorAll('.role-card').forEach(card => {
            card.addEventListener('click', () => {
                const type = card.dataset.type;
                startInstrument(type);
            });
        });
    }

    function startInstrument(type) {
        currentUserType = type;
        currentQuestionIndex = 0;
        answers = {};

        // Update Title
        const typeLabels = {
            'docente': 'Docentes',
            'apoderado': 'Apoderados',
            'gestion': 'Equipo de Gestión'
        };
        document.getElementById('instrument-title').textContent = `Encuesta para ${typeLabels[type]}`;

        showView(instrumentView);
        renderQuestion();
        updateProgress();
    }

    function renderQuestion() {
        const questions = INSTRUMENT_DATA.questions[currentUserType];
        const question = questions[currentQuestionIndex];

        if (!question) {
            finishInstrument();
            return;
        }

        // DOM for question
        const container = document.getElementById('question-container');
        container.innerHTML = `
            <div class="question-card animation-fadeIn">
                <div class="dimension-tag" style="font-size: 0.9rem; color: var(--primary); margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 1px; font-weight: 700;">
                    ${getDimensionname(question.dimension)}
                </div>
                <h3 class="question-text">${question.text}</h3>
                <div class="options-container">
                    ${INSTRUMENT_DATA.scale.map(opt => `
                        <button class="option-btn" onclick="selectOption(${opt.value})">
                            ${opt.label}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function getDimensionname(id) {
        const dim = INSTRUMENT_DATA.dimensions.find(d => d.id === id);
        return dim ? dim.name : '';
    }

    // Expose to global scope for HTML onclick
    window.selectOption = function (value) {
        const questions = INSTRUMENT_DATA.questions[currentUserType];
        const question = questions[currentQuestionIndex];

        answers[question.id] = value;

        // Visual feedback
        const buttons = document.querySelectorAll('.option-btn');
        buttons.forEach((btn, idx) => {
            if (idx + 1 === value) btn.classList.add('selected');
            else btn.classList.remove('selected');
        });

        // Small delay to proceed to next question
        setTimeout(() => {
            nextQuestion();
        }, 300);
    };

    function nextQuestion() {
        const questions = INSTRUMENT_DATA.questions[currentUserType];
        if (currentQuestionIndex < questions.length - 1) {
            currentQuestionIndex++;
            renderQuestion();
            updateProgress();
        } else {
            finishInstrument();
        }
    }

    function prevQuestion() {
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            renderQuestion();
            updateProgress();
        } else {
            // Go back to landing
            currentUserType = null;
            showView(landingView);
        }
    }
    // Bind Back button
    document.getElementById('btn-back').addEventListener('click', prevQuestion);


    function updateProgress() {
        const questions = INSTRUMENT_DATA.questions[currentUserType];
        const progress = ((currentQuestionIndex) / questions.length) * 100;
        document.querySelector('.progress-fill').style.width = `${progress}%`;
        document.getElementById('question-counter').textContent = `Pregunta ${currentQuestionIndex + 1} de ${questions.length}`;
    }

    async function finishInstrument() {
        showView(resultsView);
        console.log('Respuestas:', answers);

        // Show loading state
        const resultsContent = document.getElementById('results-content');
        resultsContent.innerHTML = `
            <div style="text-align: center; padding: 2rem;">
                <div class="spinner" style="border: 4px solid rgba(0,0,0,0.1); border-left-color: var(--primary); border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto 1rem;"></div>
                <h2>Guardando respuestas...</h2>
            </div>
            <style>
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            </style>
        `;

        // Save to Supabase
        const { data, error } = await supabaseClient
            .from('respuestas')
            .insert([
                {
                    tipo_usuario: currentUserType,
                    respuestas: answers,
                    fecha: new Date().toISOString()
                },
            ]);

        // Handle Result
        if (error) {
            console.error('Error saving to Supabase:', error);
            resultsContent.innerHTML = `
                <div style="text-align: center;">
                    <h2 style="color: var(--danger, #e74c3c); margin-bottom: 1rem;">Error al guardar</h2>
                    <p>Hubo un problema al guardar sus respuestas. Por favor, intente nuevamente o guarde el archivo localmente.</p>
                    <p style="font-size: 0.8rem; color: #666;">Detalle: ${error.message}</p>
                    ${getDownloadButtons()}
                </div>
            `;
        } else {
            console.log('Saved to Supabase:', data);
            resultsContent.innerHTML = `
                <div style="text-align: center;">
                    <h2 style="color: var(--success); margin-bottom: 1rem;">¡Gracias por participar!</h2>
                    <p>Sus respuestas han sido registradas exitosamente en la base de datos.</p>
                    ${getDownloadButtons()}
                </div>
            `;
        }
    }

    function getDownloadButtons() {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(answers, null, 2));
        return `
            <div style="margin-top: 2rem; display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
                <a href="${dataStr}" download="respuestas_${currentUserType}_${Date.now()}.json" class="btn btn-secondary" style="text-decoration: none; border: 1px solid var(--text-light);">
                    📥 Descargar Copia Local
                </a>
                <button class="btn btn-primary" onclick="location.reload()">Volver al Inicio</button>
            </div>
        `;
    }

    function showView(viewElement) {
        [landingView, instrumentView, resultsView].forEach(el => el.classList.add('hidden'));
        viewElement.classList.remove('hidden');
    }
});
