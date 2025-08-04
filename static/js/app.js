// Inisialisasi Chart
const ctx = document.getElementById('tempChart').getContext('2d');
Chart.defaults.color = '#9e9e9e';
const tempChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Suhu (°C)',
            data: [],
            borderColor: '#6ee7b7',
            backgroundColor: 'rgba(110, 231, 183, 0.1)',
            borderWidth: 2,
            tension: 0.3,
            fill: true
        }]
    },
    options: {
        responsive: true,
        plugins: {
            legend: {
                labels: {
                    color: '#e0e0e0'
                }
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(255,255,255,0.05)' }
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.05)' }
            }
        }
    }
});

// Fungsi untuk copy API Key
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('Copied to clipboard!');
    });
}

// Fungsi update suhu dengan animasi
let lastTemp = null;

function updateTemperature(newTemp) {
    const tempElement = document.getElementById('temperature');

    // Animasi perubahan
    if (lastTemp !== null && newTemp !== lastTemp) {
        tempElement.classList.add('temp-changing');
        setTimeout(() => {
            tempElement.classList.remove('temp-changing');
        }, 500);
    }

    // Update nilai dengan efek count
    const duration = 1000; // ms
    const start = lastTemp || 0;
    const increment = (newTemp - start) / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= newTemp) ||
            (increment < 0 && current <= newTemp)) {
            clearInterval(timer);
            current = newTemp;
        }
        tempElement.textContent = current.toFixed(1);
    }, 16);

    lastTemp = newTemp;

    // Update warna berdasarkan suhu
    tempElement.className = '';
    if (newTemp > 30) tempElement.classList.add('temp-hot');
    else if (newTemp < 20) tempElement.classList.add('temp-cold');
    else tempElement.classList.add('temp-normal');
}

// Fungsi update waktu real-time
function updateClock() {
    const now = new Date();
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    document.getElementById('realtimeClock').textContent = now.toLocaleDateString('id-ID', options);
}

// Fungsi update client
async function updateClient(clientId) {
    const newClientId = document.getElementById(`client-id-${clientId}`).value;
    const newDesc = document.getElementById(`desc-${clientId}`).textContent;

    const response = await fetch('/api/update_client', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            id: clientId,
            new_client_id: newClientId,
            new_description: newDesc
        })
    });

    const result = await response.json();
    if (result.status === 'success') {
        alert('Client updated successfully!');
    } else {
        alert('Error updating client');
    }
}

// Event listener untuk semua tombol update
document.querySelectorAll('.update-btn').forEach(button => {
    button.addEventListener('click', function() {
        const clientId = this.getAttribute('data-client-id');
        updateClient(clientId);
    });
});

// Jalankan clock setiap detik
setInterval(updateClock, 1000);
updateClock(); // Jalankan pertama kali

// Simulasi data suhu (untuk demo)
// Di production, ini akan diganti dengan data real dari API
setInterval(() => {
    const randomTemp = (Math.random() * 15 + 15).toFixed(1); // 15-30°C
    updateTemperature(parseFloat(randomTemp));

    // Update chart
    const now = new Date();
    tempChart.data.labels.push(now.toLocaleTimeString());
    if (tempChart.data.labels.length > 15) {
        tempChart.data.labels.shift();
        tempChart.data.datasets[0].data.shift();
    }
    tempChart.data.datasets[0].data.push(randomTemp);
    tempChart.update();
}, 3000);