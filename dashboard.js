
document.addEventListener('DOMContentLoaded', async () => {
    // Check if Supabase is available
    if (typeof supabaseClient === 'undefined') {
        alert('Error: Supabase no está configurado correctamente.');
        return;
    }

    try {
        const data = await fetchData();
        if (data.length === 0) {
            document.querySelector('.dashboard-container').innerHTML = '<div style="text-align:center; padding: 4rem;"><h2>No hay datos aún 📉</h2><p>Las respuestas aparecerán aquí cuando los usuarios contesten la encuesta.</p></div>';
            return;
        }

        const stats = processData(data);
        renderDashboard(stats);
    } catch (error) {
        console.error("Dashboard error:", error);
        alert("Hubo un error al cargar los datos. Revisa la consola.");
    }
});

async function fetchData() {
    const { data, error } = await supabaseClient
        .from('respuestas')
        .select('*');

    if (error) throw error;
    return data;
}

function processData(rawData) {
    // Structure: { docente: { q1: [1,4,5...], q2: ... }, ... }
    const grouped = {
        docente: {},
        apoderado: {},
        gestion: {}
    };

    const typesCount = { docente: 0, apoderado: 0, gestion: 0 };
    let latestDate = 0;

    rawData.forEach(entry => {
        const type = entry.tipo_usuario;
        if (!grouped[type]) return; // Safety check

        typesCount[type]++;
        const date = new Date(entry.created_at).getTime();
        if (date > latestDate) latestDate = date;

        const answers = entry.respuestas;
        // answers is { q1: 5, q2: 3 ... }

        for (const [qid, val] of Object.entries(answers)) {
            if (!grouped[type][qid]) grouped[type][qid] = [];
            grouped[type][qid].push(parseInt(val));
        }
    });

    return {
        total: rawData.length,
        counts: typesCount,
        lastUpdate: latestDate,
        dataByType: grouped
    };
}

function renderDashboard(stats) {
    // 1. Header Stats
    document.getElementById('total-responses').textContent = stats.total;
    document.getElementById('last-update').textContent = new Date(stats.lastUpdate).toLocaleDateString();

    // 2. Type Distribution (Pie)
    new Chart(document.getElementById('typeDistributionChart'), {
        type: 'doughnut',
        data: {
            labels: ['Docentes', 'Apoderados', 'Gestión'],
            datasets: [{
                data: [stats.counts.docente, stats.counts.apoderado, stats.counts.gestion],
                backgroundColor: ['#3498db', '#e67e22', '#9b59b6']
            }]
        },
        options: { plugins: { legend: { position: 'bottom' } } }
    });

    // 3. Radar Chart (Dimensions)
    renderRadarChart(stats.dataByType);

    // 4. Detail Charts (Bar per Item)
    renderItemCharts(stats.dataByType);
}

function calculateAverage(arr) {
    if (!arr || arr.length === 0) return 0;
    const sum = arr.reduce((a, b) => a + b, 0);
    return sum / arr.length;
}

function renderRadarChart(groupedData) {
    // We need to calculate avg per dimension per role
    // Dimensions are in INSTRUMENT_DATA.dimensions

    // Map qID to Dimension ID
    // Since questions are identical for all, we can just use the questions list from one type (e.g. 'docente')
    // Wait, in `data.js`, `questions.docente` is an array. We need a map qId -> dimId
    const qMap = {};
    const sampleQuestions = INSTRUMENT_DATA.questions.docente;
    sampleQuestions.forEach(q => {
        qMap[q.id] = q.dimension;
    });

    // Helper to get dim scores for a type
    const getDimScores = (type) => {
        const dimScores = {}; // dimId -> [all values]
        const typeAnswers = groupedData[type];

        if (!typeAnswers) return [];

        for (const [qid, values] of Object.entries(typeAnswers)) {
            const dimId = qMap[qid];
            if (!dimScores[dimId]) dimScores[dimId] = [];
            dimScores[dimId].push(...values);
        }

        // Return ordered avg array based on INSTRUMENT_DATA.dimensions
        return INSTRUMENT_DATA.dimensions.map(d => calculateAverage(dimScores[d.id] || []));
    };

    const datasetDocente = getDimScores('docente');
    const datasetApoderado = getDimScores('apoderado');
    const datasetGestion = getDimScores('gestion');

    new Chart(document.getElementById('radarChart'), {
        type: 'radar',
        data: {
            labels: INSTRUMENT_DATA.dimensions.map(d => d.name),
            datasets: [
                { label: 'Docentes', data: datasetDocente, borderColor: '#3498db', backgroundColor: 'rgba(52, 152, 219, 0.2)' },
                { label: 'Apoderados', data: datasetApoderado, borderColor: '#e67e22', backgroundColor: 'rgba(230, 126, 34, 0.2)' },
                { label: 'Gestión', data: datasetGestion, borderColor: '#9b59b6', backgroundColor: 'rgba(155, 89, 182, 0.2)' }
            ]
        },
        options: {
            scales: {
                r: { min: 0, max: 5, ticks: { stepSize: 1 } }
            }
        }
    });
}

function renderItemCharts(groupedData) {
    const container = document.getElementById('items-wrapper');
    const questions = INSTRUMENT_DATA.questions.docente; // Using docente list as master

    questions.forEach((q, index) => {
        const canvasId = `chart-q${index}`;
        const div = document.createElement('div');
        div.className = 'glass-card area-item';
        div.innerHTML = `
            <h4 style="font-size: 0.8rem; color: var(--text-light); text-transform: uppercase; margin-bottom: 0.5rem; letter-spacing: 0.5px;">${q.dimension}</h4>
            <p style="font-weight: 600; margin-bottom: 1rem; color: var(--text-main); font-size: 0.95rem; line-height: 1.4; height: 3em; overflow: hidden;">${q.text}</p>
            <div class="item-chart-box">
                <canvas id="${canvasId}"></canvas>
            </div>
        `;
        container.appendChild(div);

        const qId = q.id;
        const avgDoc = calculateAverage(groupedData.docente[qId]);
        const avgApo = calculateAverage(groupedData.apoderado[qId]);
        const avgGes = calculateAverage(groupedData.gestion[qId]);

        new Chart(document.getElementById(canvasId), {
            type: 'bar',
            data: {
                labels: ['Doc', 'Apo', 'Ges'],
                datasets: [{
                    label: 'Promedio',
                    data: [avgDoc, avgApo, avgGes],
                    backgroundColor: ['#3498db', '#e67e22', '#9b59b6'],
                    borderRadius: 4
                }]
            },
            options: {
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 5,
                        grid: { display: true, drawBorder: false }
                    },
                    x: {
                        grid: { display: false, drawBorder: false }
                    }
                },
                plugins: { legend: { display: false } }
            }
        });
    });
}
