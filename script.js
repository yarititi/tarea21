document.addEventListener('DOMContentLoaded', function() {
    // Elementos del DOM
    const timerElement = document.getElementById('timer');
    const sessionTypeElement = document.getElementById('sessionType');
    const completedSessionsElement = document.getElementById('completedSessions');
    const sessionCounterElement = document.getElementById('sessionCounter');
    
    // Botones de control
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');
    const skipBtn = document.getElementById('skipBtn');
    
    // Configuración
    const workTimeInput = document.getElementById('workTime');
    const shortBreakInput = document.getElementById('shortBreak');
    const longBreakInput = document.getElementById('longBreak');
    const sessionsBeforeLongBreakInput = document.getElementById('sessionsBeforeLongBreak');
    const saveSettingsBtn = document.getElementById('saveSettings');
    
    // Elementos de incremento/decremento
    const decrementButtons = document.querySelectorAll('.btn-decrement');
    const incrementButtons = document.querySelectorAll('.btn-increment');
    
    // Audio
    const timerSound = document.getElementById('timerSound');
    
    // Variables de estado
    let timerInterval = null;
    let isRunning = false;
    let timeLeft = 25 * 60; // 25 minutos en segundos
    let currentSession = 'work'; // 'work', 'shortBreak', 'longBreak'
    let completedSessions = 0;
    let totalSessionsBeforeLongBreak = 4;
    
    // Configuración por defecto
    let settings = {
        workTime: 25,
        shortBreak: 5,
        longBreak: 15,
        sessionsBeforeLongBreak: 4
    };
    
    // Cargar configuración guardada
    loadSettings();
    
    // Inicializar el temporizador
    updateTimerDisplay();
    updateSessionDisplay();
    
    // Event listeners para los botones de control
    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);
    skipBtn.addEventListener('click', skipSession);
    
    // Event listeners para los botones de incremento/decremento
    decrementButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const input = document.getElementById(targetId);
            let value = parseInt(input.value);
            if (value > parseInt(input.min)) {
                input.value = value - 1;
            }
        });
    });
    
    incrementButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const input = document.getElementById(targetId);
            let value = parseInt(input.value);
            if (value < parseInt(input.max)) {
                input.value = value + 1;
            }
        });
    });
    
    // Event listener para guardar configuración
    saveSettingsBtn.addEventListener('click', saveSettings);
    
    // Función para iniciar el temporizador
    function startTimer() {
        if (isRunning) return;
        
        isRunning = true;
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        
        timerInterval = setInterval(() => {
            timeLeft--;
            updateTimerDisplay();
            
            // Verificar si el tiempo se ha agotado
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                timerSound.play();
                
                // Actualizar sesiones completadas
                if (currentSession === 'work') {
                    completedSessions++;
                    completedSessionsElement.textContent = completedSessions;
                    
                    // Verificar si es momento para un descanso largo
                    if (completedSessions % totalSessionsBeforeLongBreak === 0) {
                        currentSession = 'longBreak';
                        timeLeft = settings.longBreak * 60;
                    } else {
                        currentSession = 'shortBreak';
                        timeLeft = settings.shortBreak * 60;
                    }
                } else {
                    // Después de un descanso, volver al trabajo
                    currentSession = 'work';
                    timeLeft = settings.workTime * 60;
                }
                
                updateSessionDisplay();
                
                // Iniciar automáticamente el siguiente temporizador
                setTimeout(startTimer, 2000); // Esperar 2 segundos antes de iniciar
            }
            
            // Efecto visual cuando quedan menos de 10 segundos
            if (timeLeft <= 10) {
                timerElement.classList.add('timer-low');
            } else {
                timerElement.classList.remove('timer-low');
            }
        }, 1000);
    }
    
    // Función para pausar el temporizador
    function pauseTimer() {
        if (!isRunning) return;
        
        clearInterval(timerInterval);
        isRunning = false;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
    }
    
    // Función para reiniciar el temporizador
    function resetTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        
        // Restablecer a los valores iniciales
        if (currentSession === 'work') {
            timeLeft = settings.workTime * 60;
        } else if (currentSession === 'shortBreak') {
            timeLeft = settings.shortBreak * 60;
        } else {
            timeLeft = settings.longBreak * 60;
        }
        
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        
        updateTimerDisplay();
        timerElement.classList.remove('timer-low');
    }
    
    // Función para saltar la sesión actual
    function skipSession() {
        clearInterval(timerInterval);
        isRunning = false;
        
        // Determinar la siguiente sesión
        if (currentSession === 'work') {
            completedSessions++;
            completedSessionsElement.textContent = completedSessions;
            
            if (completedSessions % totalSessionsBeforeLongBreak === 0) {
                currentSession = 'longBreak';
                timeLeft = settings.longBreak * 60;
            } else {
                currentSession = 'shortBreak';
                timeLeft = settings.shortBreak * 60;
            }
        } else {
            currentSession = 'work';
            timeLeft = settings.workTime * 60;
        }
        
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        
        updateTimerDisplay();
        updateSessionDisplay();
        timerElement.classList.remove('timer-low');
    }
    
    // Función para actualizar la visualización del temporizador
    function updateTimerDisplay() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    // Función para actualizar la visualización de la sesión
    function updateSessionDisplay() {
        const timerDisplay = document.querySelector('.timer-display');
        
        // Remover todas las clases de modo
        timerDisplay.classList.remove('work-mode', 'short-break-mode', 'long-break-mode');
        
        if (currentSession === 'work') {
            sessionTypeElement.textContent = 'Sesión de Trabajo';
            timerDisplay.classList.add('work-mode');
        } else if (currentSession === 'shortBreak') {
            sessionTypeElement.textContent = 'Descanso Corto';
            timerDisplay.classList.add('short-break-mode');
        } else {
            sessionTypeElement.textContent = 'Descanso Largo';
            timerDisplay.classList.add('long-break-mode');
        }
        
        // Actualizar contador de sesiones
        sessionCounterElement.innerHTML = `<i class="fas fa-check-circle"></i> Sesiones completadas: <span id="completedSessions">${completedSessions}</span>/${totalSessionsBeforeLongBreak}`;
    }
    
    // Función para guardar la configuración
    function saveSettings() {
        settings.workTime = parseInt(workTimeInput.value);
        settings.shortBreak = parseInt(shortBreakInput.value);
        settings.longBreak = parseInt(longBreakInput.value);
        settings.sessionsBeforeLongBreak = parseInt(sessionsBeforeLongBreakInput.value);
        
        totalSessionsBeforeLongBreak = settings.sessionsBeforeLongBreak;
        
        // Guardar en localStorage
        localStorage.setItem('pomodoroSettings', JSON.stringify(settings));
        
        // Actualizar la visualización si es necesario
        if (currentSession === 'work') {
            timeLeft = settings.workTime * 60;
        } else if (currentSession === 'shortBreak') {
            timeLeft = settings.shortBreak * 60;
        } else {
            timeLeft = settings.longBreak * 60;
        }
        
        // Si el temporizador no está en ejecución, actualizar la visualización
        if (!isRunning) {
            updateTimerDisplay();
            updateSessionDisplay();
        }
        
        // Mostrar confirmación visual
        saveSettingsBtn.innerHTML = '<i class="fas fa-check"></i> ¡Guardado!';
        saveSettingsBtn.style.background = 'linear-gradient(to right, #27ae60, #2ecc71)';
        
        setTimeout(() => {
            saveSettingsBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Configuración';
            saveSettingsBtn.style.background = 'linear-gradient(to right, #4a6fa5, #3a4f7a)';
        }, 2000);
    }
    
    // Función para cargar la configuración guardada
    function loadSettings() {
        const savedSettings = localStorage.getItem('pomodoroSettings');
        
        if (savedSettings) {
            settings = JSON.parse(savedSettings);
            
            // Actualizar los inputs
            workTimeInput.value = settings.workTime;
            shortBreakInput.value = settings.shortBreak;
            longBreakInput.value = settings.longBreak;
            sessionsBeforeLongBreakInput.value = settings.sessionsBeforeLongBreak;
            
            totalSessionsBeforeLongBreak = settings.sessionsBeforeLongBreak;
            
            // Actualizar el temporizador si está en la sesión correspondiente
            if (currentSession === 'work') {
                timeLeft = settings.workTime * 60;
            } else if (currentSession === 'shortBreak') {
                timeLeft = settings.shortBreak * 60;
            } else {
                timeLeft = settings.longBreak * 60;
            }
        }
    }
    
    // Actualizar el año en el footer
    document.getElementById('currentYear').textContent = new Date().getFullYear();
    
    // Permitir pausar/reanudar con la barra espaciadora
    document.addEventListener('keydown', function(event) {
        if (event.code === 'Space') {
            event.preventDefault();
            
            if (isRunning) {
                pauseTimer();
            } else {
                startTimer();
            }
        }
        
        // Permitir reiniciar con la tecla 'R'
        if (event.code === 'KeyR' && event.ctrlKey) {
            event.preventDefault();
            resetTimer();
        }
        
        // Permitir saltar con la tecla 'S'
        if (event.code === 'KeyS' && event.ctrlKey) {
            event.preventDefault();
            skipSession();
        }
    });
});