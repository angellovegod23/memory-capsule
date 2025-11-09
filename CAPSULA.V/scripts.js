// Variables globales
        let mediaRecorder;
        let audioChunks = [];
        let isRecording = false;
        let capsules = JSON.parse(localStorage.getItem('memoryCapsules')) || [];

        // Elementos DOM
        const capsuleForm = document.getElementById('capsule-form');
        const mediaUpload = document.getElementById('media-upload');
        const mediaFiles = document.getElementById('media-files');
        const mediaPreview = document.getElementById('media-preview');
        const recordBtn = document.getElementById('record-btn');
        const recordingStatus = document.getElementById('recording-status');
        const audioPreview = document.getElementById('audio-preview');
        const createCapsuleBtn = document.getElementById('create-capsule');
        const capsuleList = document.getElementById('capsule-list');
        const capsuleModal = document.getElementById('capsule-modal');
        const closeModal = document.getElementById('close-modal');
        const modalTitle = document.getElementById('modal-title');
        const modalDate = document.getElementById('modal-date');
        const modalContent = document.getElementById('modal-content');

        // Inicialización
        document.addEventListener('DOMContentLoaded', function() {
            // Cargar cápsulas existentes
            renderCapsules();
            
            // Configurar eventos
            setupEventListeners();
            
            // Verificar cápsulas que deben desbloquearse
            checkUnlockDates();
        });

        // Configurar event listeners
        function setupEventListeners() {
            // Subida de archivos
            mediaUpload.addEventListener('click', () => mediaFiles.click());
            mediaFiles.addEventListener('change', handleMediaUpload);
            
            // Grabación de audio
            recordBtn.addEventListener('click', toggleRecording);
            
            // Envío del formulario
            capsuleForm.addEventListener('submit', createCapsule);
            
            // Modal
            closeModal.addEventListener('click', () => capsuleModal.classList.add('hidden'));
            capsuleModal.addEventListener('click', (e) => {
                if (e.target === capsuleModal) {
                    capsuleModal.classList.add('hidden');
                }
            });
        }

        // Manejar subida de archivos multimedia
        function handleMediaUpload(e) {
            const files = e.target.files;
            mediaPreview.innerHTML = '';
            
            for (let file of files) {
                const fileType = file.type.split('/')[0];
                const previewItem = document.createElement('div');
                previewItem.className = 'preview-item';
                
                if (fileType === 'image') {
                    const img = document.createElement('img');
                    img.src = URL.createObjectURL(file);
                    img.style.maxWidth = '100px';
                    img.style.maxHeight = '100px';
                    previewItem.appendChild(img);
                } else if (fileType === 'video') {
                    const video = document.createElement('video');
                    video.src = URL.createObjectURL(file);
                    video.controls = true;
                    video.style.maxWidth = '200px';
                    video.style.maxHeight = '150px';
                    previewItem.appendChild(video);
                }
                
                const fileName = document.createElement('p');
                fileName.textContent = file.name;
                previewItem.appendChild(fileName);
                
                mediaPreview.appendChild(previewItem);
            }
        }

        // Manejar grabación de audio
        function toggleRecording() {
            if (!isRecording) {
                startRecording();
            } else {
                stopRecording();
            }
        }

        // Iniciar grabación de audio
        async function startRecording() {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaRecorder = new MediaRecorder(stream);
                audioChunks = [];
                
                mediaRecorder.ondataavailable = (event) => {
                    audioChunks.push(event.data);
                };
                
                mediaRecorder.onstop = () => {
                    const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
                    const audioUrl = URL.createObjectURL(audioBlob);
                    audioPreview.src = audioUrl;
                    audioPreview.style.display = 'block';
                };
                
                mediaRecorder.start();
                isRecording = true;
                recordBtn.classList.add('recording');
                recordingStatus.textContent = 'Grabando... Haz clic para detener';
            } catch (error) {
                console.error('Error al acceder al micrófono:', error);
                alert('No se pudo acceder al micrófono. Por favor, permite el acceso e intenta de nuevo.');
            }
        }

        // Detener grabación de audio
        function stopRecording() {
            if (mediaRecorder && isRecording) {
                mediaRecorder.stop();
                isRecording = false;
                recordBtn.classList.remove('recording');
                recordingStatus.textContent = 'Grabación completada. Reproduce para escuchar';
                
                // Detener todas las pistas de medios
                mediaRecorder.stream.getTracks().forEach(track => track.stop());
            }
        }

        // Crear nueva cápsula
        function createCapsule(e) {
            e.preventDefault();
            
            const name = document.getElementById('capsule-name').value;
            const unlockDate = document.getElementById('unlock-date').value;
            const message = document.getElementById('message').value;
            
            if (!name || !unlockDate) {
                alert('Por favor, completa al menos el nombre y la fecha de desbloqueo.');
                return;
            }
            
            // Crear objeto de cápsula
            const capsule = {
                id: Date.now().toString(),
                name,
                unlockDate,
                message,
                createdDate: new Date().toISOString(),
                media: [], // En una implementación real, aquí subirías los archivos
                audio: audioPreview.src || null,
                isUnlocked: false
            };
            
            // Añadir a la lista
            capsules.push(capsule);
            
            // Guardar en localStorage
            localStorage.setItem('memoryCapsules', JSON.stringify(capsules));
            
            // Actualizar la interfaz
            renderCapsules();
            
            // Limpiar formulario
            capsuleForm.reset();
            mediaPreview.innerHTML = '';
            audioPreview.style.display = 'none';
            audioPreview.src = '';
            
            alert('¡Cápsula creada exitosamente! Se desbloqueará en la fecha seleccionada.');
        }

        // Renderizar lista de cápsulas
        function renderCapsules() {
            capsuleList.innerHTML = '';
            
            if (capsules.length === 0) {
                capsuleList.innerHTML = '<p>No tienes cápsulas creadas todavía. ¡Crea tu primera cápsula!</p>';
                return;
            }
            
            capsules.forEach(capsule => {
                const capsuleItem = document.createElement('div');
                capsuleItem.className = 'capsule-item';
                
                const capsuleTitle = document.createElement('h3');
                capsuleTitle.className = 'capsule-title';
                capsuleTitle.textContent = capsule.name;
                
                const capsuleDate = document.createElement('p');
                capsuleDate.className = 'capsule-date';
                capsuleDate.textContent = `Desbloqueo: ${formatDate(capsule.unlockDate)}`;
                
                const capsuleStatus = document.createElement('span');
                capsuleStatus.className = `capsule-status ${capsule.isUnlocked ? 'status-open' : 'status-sealed'}`;
                capsuleStatus.textContent = capsule.isUnlocked ? 'Abierta' : 'Sellada';
                
                capsuleItem.appendChild(capsuleTitle);
                capsuleItem.appendChild(capsuleDate);
                capsuleItem.appendChild(capsuleStatus);
                
                // Añadir evento para abrir la cápsula
                capsuleItem.addEventListener('click', () => openCapsule(capsule));
                
                capsuleList.appendChild(capsuleItem);
            });
        }

        // Abrir cápsula (solo si está desbloqueada)
        function openCapsule(capsule) {
            if (!capsule.isUnlocked) {
                const today = new Date();
                const unlockDate = new Date(capsule.unlockDate);
                
                if (today >= unlockDate) {
                    // Desbloquear cápsula
                    capsule.isUnlocked = true;
                    localStorage.setItem('memoryCapsules', JSON.stringify(capsules));
                    renderCapsules();
                } else {
                    alert('Esta cápsula aún no está disponible. Se desbloqueará el ' + formatDate(capsule.unlockDate));
                    return;
                }
            }
            
            // Mostrar contenido de la cápsula en el modal
            modalTitle.textContent = capsule.name;
            modalDate.textContent = `Creada el ${formatDate(capsule.createdDate)} - Desbloqueada el ${formatDate(capsule.unlockDate)}`;
            
            let contentHTML = '';
            
            if (capsule.message) {
                contentHTML += `<div class="preview-item"><strong>Mensaje:</strong><p>${capsule.message}</p></div>`;
            }
            
            if (capsule.audio) {
                contentHTML += `<div class="preview-item"><strong>Audio:</strong><audio controls src="${capsule.audio}"></audio></div>`;
            }
            
            if (capsule.media && capsule.media.length > 0) {
                contentHTML += `<div class="preview-item"><strong>Archivos multimedia:</strong><p>${capsule.media.length} archivos adjuntos</p></div>`;
            }
            
            modalContent.innerHTML = contentHTML;
            capsuleModal.classList.remove('hidden');
        }

        // Verificar fechas de desbloqueo
        function checkUnlockDates() {
            const today = new Date();
            let updated = false;
            
            capsules.forEach(capsule => {
                const unlockDate = new Date(capsule.unlockDate);
                if (today >= unlockDate && !capsule.isUnlocked) {
                    capsule.isUnlocked = true;
                    updated = true;
                }
            });
            
            if (updated) {
                localStorage.setItem('memoryCapsules', JSON.stringify(capsules));
                renderCapsules();
            }
        }

        // Formatear fecha para mostrar
        function formatDate(dateString) {
            const options = { year: 'numeric', month: 'long', day: 'numeric' };
            return new Date(dateString).toLocaleDateString('es-ES', options);
        }