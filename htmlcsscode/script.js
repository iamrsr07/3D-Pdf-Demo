


        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

        let pdfDoc = null;
        let currentPage = 1;
        let totalPages = 0;
        let pages = [];
        let pageTexts = [];

        const uploadArea = document.getElementById('uploadArea');
        const pdfInput = document.getElementById('pdfInput');
        const loading = document.getElementById('loading');
        const bookContainer = document.getElementById('bookContainer');
        const book = document.getElementById('book');
        const controls = document.getElementById('controls');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const pageInfo = document.getElementById('pageInfo');
        const fab = document.getElementById('fab');
        const fabPanel = document.getElementById('fabPanel');
        const fullscreenBtn = document.getElementById('fullscreen');
        const skinSelect = document.getElementById('skin');
        const searchInput = document.getElementById('search');

        // Toggle FAB panel
        fab.addEventListener('click', () => {
            fabPanel.classList.toggle('show');
        });

        // Upload handling
        uploadArea.addEventListener('click', () => pdfInput.click());
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const file = e.dataTransfer.files[0];
            if (file && file.type === 'application/pdf') {
                loadPDF(file);
            }
        });

        pdfInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                loadPDF(file);
            }
        });

        async function loadPDF(file) {
            loading.textContent = 'Loading PDF...';
            uploadArea.style.display = 'none';
            loading.style.display = 'block';

            try {
                const arrayBuffer = await file.arrayBuffer();
                pdfDoc = await pdfjsLib.getDocument(arrayBuffer).promise;
                totalPages = pdfDoc.numPages;

                loading.textContent = 'Rendering pages...';
                await renderAllPages();

                loading.style.display = 'none';
                bookContainer.style.display = 'block';
                controls.style.display = 'flex';
                prevBtn.classList.add('visible');
                nextBtn.classList.add('visible');
                fab.style.display = 'block';
                
                updateUI();
            } catch (error) {
                console.error('Error loading PDF:', error);
                loading.textContent = 'Error loading PDF. Please try again.';
            }
        }

        async function renderAllPages() {
            book.innerHTML = '';
            pages = [];
            pageTexts = [];

            for (let i = 1; i <= totalPages; i++) {
                const page = await pdfDoc.getPage(i);
                const viewport = page.getViewport({ scale: 4.0 });
                
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                const pixelRatio = window.devicePixelRatio || 1;
                canvas.width = viewport.width * pixelRatio;
                canvas.height = viewport.height * pixelRatio;
                canvas.style.width = viewport.width + 'px';
                canvas.style.height = viewport.height + 'px';
                context.scale(pixelRatio, pixelRatio);
                context.imageSmoothingEnabled = true;
                context.imageSmoothingQuality = 'high';
                await page.render({ canvasContext: context, viewport: viewport }).promise;
                
                const textContent = await page.getTextContent();
                const text = textContent.items.map(item => item.str).join(' ');
                pageTexts.push(text);
                
                const pageDiv = document.createElement('div');
                pageDiv.className = 'page';
                pageDiv.style.zIndex = totalPages - i + 1;
                
                const frontDiv = document.createElement('div');
                frontDiv.className = 'page-front';
                
                const backDiv = document.createElement('div');
                backDiv.className = 'page-back';
                
                const img = document.createElement('img');
                img.src = canvas.toDataURL('image/png');
                img.className = 'page-content';
                frontDiv.appendChild(img);
                
                if (i < totalPages) {
                    const nextPage = await pdfDoc.getPage(i + 1);
                    const nextViewport = nextPage.getViewport({ scale: 4.0 });
                    const nextCanvas = document.createElement('canvas');
                    const nextContext = nextCanvas.getContext('2d');
                    nextCanvas.width = nextViewport.width * pixelRatio;
                    nextCanvas.height = nextViewport.height * pixelRatio;
                    nextCanvas.style.width = nextViewport.width + 'px';
                    nextCanvas.style.height = nextViewport.height + 'px';
                    nextContext.scale(pixelRatio, pixelRatio);
                    nextContext.imageSmoothingEnabled = true;
                    nextContext.imageSmoothingQuality = 'high';
                    await nextPage.render({ canvasContext: nextContext, viewport: nextViewport }).promise;
                    
                    const backImg = document.createElement('img');
                    backImg.src = nextCanvas.toDataURL('image/png');
                    backImg.className = 'page-content';
                    backDiv.appendChild(backImg);
                }
                
                pageDiv.appendChild(frontDiv);
                pageDiv.appendChild(backDiv);
                book.appendChild(pageDiv);
                pages.push(pageDiv);
                
                pageDiv.addEventListener('click', (e) => {
                    if (e.clientX > window.innerWidth / 2) {
                        nextPage();
                    } else {
                        prevPage();
                    }
                });
            }
        }

        function nextPage() {
            if (currentPage < totalPages) {
                pages[currentPage - 1].classList.add('flipped');
                currentPage++;
                updateUI();
            }
        }

        function prevPage() {
            if (currentPage > 1) {
                currentPage--;
                pages[currentPage - 1].classList.remove('flipped');
                updateUI();
            }
        }

        function goToPage(pageNum) {
            while (currentPage < pageNum) {
                nextPage();
            }
            while (currentPage > pageNum) {
                prevPage();
            }
        }

        function updateUI() {
            pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
            prevBtn.disabled = currentPage === 1;
            nextBtn.disabled = currentPage === totalPages;
        }

        prevBtn.addEventListener('click', prevPage);
        nextBtn.addEventListener('click', nextPage);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') prevPage();
            if (e.key === 'ArrowRight') nextPage();
        });

        fullscreenBtn.addEventListener('click', () => {
            if (document.fullscreenElement) {
                document.exitFullscreen();
            } else {
                bookContainer.requestFullscreen();
            }
        });

        skinSelect.addEventListener('change', (e) => {
            if (e.target.value === 'dark') {
                document.body.style.background = 'linear-gradient(135deg, #333 0%, #555 100%)';
                document.querySelectorAll('.page-front, .page-back').forEach(el => {
                    el.style.background = '#444';
                    el.style.color = '#fff';
                });
            } else {
                document.body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                document.querySelectorAll('.page-front, .page-back').forEach(el => {
                    el.style.background = 'white';
                    el.style.color = '#000';
                });
            }
        });

        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase().trim();
            if (term) {
                for (let i = 0; i < pageTexts.length; i++) {
                    if (pageTexts[i].toLowerCase().includes(term)) {
                        goToPage(i + 1);
                        break;
                    }
                }
            }
        });
 
