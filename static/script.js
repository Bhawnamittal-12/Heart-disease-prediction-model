let riskChart;

async function predict() {
    const val = id => {
        const v = document.getElementById(id).value;
        return v === "" ? NaN : Number(v);
    };

    const inputData = {
        age: val('age'),
        sex: val('sex'),
        cp: val('cp'),
        trestbps: val('trestbps'),
        chol: val('chol'),
        fbs: val('fbs'),
        restecg: 0,
        thalach: val('thalach'),
        exang: 0,
        oldpeak: val('oldpeak'),
        slope: val('slope'),
        ca: val('ca'),
        thal: val('thal')
    };

    const allFilled = Object.values(inputData).every(v => !isNaN(v) && v !== null);
    const heart = document.getElementById('heartEmoji');
    const suggestion = document.getElementById('suggestion');

    if (!allFilled) {
        heart.textContent = '⚠️';
        suggestion.textContent = 'Please fill all fields.';
        return;
    }

    try {
        heart.textContent = '💓';
        suggestion.textContent = 'Calculating...';

        const response = await fetch('http://127.0.0.1:5000/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(inputData)
        });

        const result = await response.json();
        const probability = result.probability;

        // Heart emoji reaction and beat speed
        if(probability < 0.33) {
            heart.textContent = '❤️';
            heart.style.animationDuration = '1s';
            suggestion.textContent = 'Heart is healthy! Keep up exercises and diet.';
        } else if(probability < 0.66) {
            heart.textContent = '💛';
            heart.style.animationDuration = '0.8s';
            suggestion.textContent = 'Moderate risk: Walk daily, manage stress.';
        } else {
            heart.textContent = '💔';
            heart.style.animationDuration = '0.6s';
            suggestion.textContent = 'High risk: Consult a doctor immediately!';
        }

        // Bar graph
        const ctx = document.getElementById('riskChart').getContext('2d');
        if(riskChart) riskChart.destroy();
        riskChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Safe', 'Risk'],
                datasets: [{
                    label: 'Heart Health (%)',
                    data: [((1-probability)*100).toFixed(1), (probability*100).toFixed(1)],
                    backgroundColor: ['#2a7a2a','#ff3b3b']
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: true, max: 100, ticks: { color:'#eee' } },
                    x: { ticks: { color:'#eee' } }
                },
                plugins: { legend: { display:false } }
            }
        });

    } catch(err) {
        heart.textContent = '❌';
        suggestion.textContent = 'Server not running!';
        console.error(err);
    }
}
