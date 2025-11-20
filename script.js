document.addEventListener('DOMContentLoaded', () => {
    const imageUpload = document.getElementById('imageUpload');
    const originalImage = document.getElementById('originalImage');
    const processedImage = document.getElementById('processedImage');
    const downloadButton = document.getElementById('downloadButton');
    const uploadArea = document.querySelector('.upload-area');
    const loadingIndicator = document.getElementById('loading');
    
    // Referencias a los nuevos botones
    const greenBgButton = document.getElementById('greenBgButton');
    const transparentBgButton = document.getElementById('transparentBgButton');

    // Variable para almacenar la opción de fondo seleccionada
    let selectedBgOption = 'transparent'; // Por defecto, es transparente
    let uploadedFile = null;

    // --- CONFIGURACIÓN PARA REMOVE.BG ---
    // Clave de API proporcionada (¡Recuerda mantenerla privada!)
    const API_KEY = 'UEjDqH4Aqy6tnnaPMiMWzPad'; 
    const API_ENDPOINT = 'https://api.remove.bg/v1.0/removebg';

    // 1. Manejo de subida y drag-and-drop
    imageUpload.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            uploadedFile = file;
            displayOriginalImage(file);
            processImage(file);
        }
    });

    uploadArea.addEventListener('dragover', (event) => {
        event.preventDefault();
        uploadArea.classList.add('highlight');
    });

    uploadArea.addEventListener('dragleave', (event) => {
        event.preventDefault();
        uploadArea.classList.remove('highlight');
    });

    uploadArea.addEventListener('drop', (event) => {
        event.preventDefault();
        uploadArea.classList.remove('highlight');
        const file = event.dataTransfer.files[0];
        if (file) {
            uploadedFile = file;
            displayOriginalImage(file);
            processImage(file);
        }
    });

    // 2. Manejo de la vista previa
    function displayOriginalImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            originalImage.src = e.target.result;
            originalImage.style.display = 'block';
            processedImage.style.display = 'none';
            downloadButton.style.display = 'none';
        };
        reader.readAsDataURL(file);
    }

    // 3. Lógica de los botones de opción (cambia la variable y reprocesa)
    greenBgButton.addEventListener('click', () => {
        selectedBgOption = 'green';
        greenBgButton.classList.add('active');
        transparentBgButton.classList.remove('active');
        if (uploadedFile) { 
            processImage(uploadedFile);
        }
    });

    transparentBgButton.addEventListener('click', () => {
        selectedBgOption = 'transparent';
        transparentBgButton.classList.add('active');
        greenBgButton.classList.remove('active');
        if (uploadedFile) { 
            processImage(uploadedFile);
        }
    });

    // 4. FUNCIÓN PRINCIPAL: LLAMADA A LA API DE REMOVE.BG
    async function processImage(file) {
        loadingIndicator.style.display = 'block';

        const formData = new FormData();
        formData.append('image_file', file);
        formData.append('size', 'auto'); 

        // Usa la opción seleccionada por el usuario
        if (selectedBgOption === 'green') {
            formData.append('bg_color', 'green');
            formData.append('output_format', 'jpg'); 
        } else { // 'transparent'
            formData.append('output_format', 'png'); 
        }

        try {
            // Realizar la petición a la API
            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: { 
                    'X-Api-Key': API_KEY 
                }, 
                body: formData 
            });

            // Manejar errores de la respuesta HTTP
            if (!response.ok) {
                const errorData = await response.json();
                console.error('Error de API:', errorData);
                throw new Error(`Error ${response.status}: ${errorData.errors ? errorData.errors[0].title : 'Desconocido'}.`);
            }

            // Obtener y mostrar la imagen sin fondo
            const resultBlob = await response.blob();
            const processedImageUrl = URL.createObjectURL(resultBlob);
            processedImage.src = processedImageUrl;
            processedImage.style.display = 'block';
            downloadButton.style.display = 'block';

        } catch (error) {
            console.error('Error durante el procesamiento:', error);
            alert(`¡Algo salió mal! Revisa la Consola (F12) para detalles.`);
            processedImage.style.display = 'none';
            downloadButton.style.display = 'none';
        } finally {
            loadingIndicator.style.display = 'none';
        }
    }


    // 5. Manejar la descarga
    downloadButton.addEventListener('click', () => {
        if (processedImage.src && processedImage.src !== '#') {
            const a = document.createElement('a');
            a.href = processedImage.src;
            // Nombra el archivo según el modo seleccionado
            a.download = `imagen_${selectedBgOption === 'green' ? 'fondo_verde.jpg' : 'transparente.png'}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
    });
});