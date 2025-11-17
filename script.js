// Form submission and data handling
class QuestionnaireForm {
    constructor() {
        this.form = document.getElementById('questionnaire-form');
        this.supabaseUrl = 'https://cbilhubdbwwolmowootb.supabase.co';
        this.supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNiaWxodWJkYnd3b2xtb3dvb3RiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5ODM0MDAsImV4cCI6MjA3ODU1OTQwMH0.7i9-A-jQME813UXS4YfF2MCi23MHMmQzQOk_hp_fvFI';
        
        // Pagination elements
        this.currentSection = 1;
        this.totalSections = 7;
        this.currentQuestion = 0;
        this.questionsInSection = [];
        this.surveyContainer = document.getElementById('survey-container');
        this.progressFill = document.getElementById('progress-fill');
        this.currentSectionText = document.getElementById('current-section');
        this.progressPercentage = document.getElementById('progress-percentage');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.submitBtn = document.getElementById('submit-btn');
        
        console.log('DOM elements found:', {
            surveyContainer: !!this.surveyContainer,
            progressFill: !!this.progressFill,
            currentSectionText: !!this.currentSectionText,
            progressPercentage: !!this.progressPercentage,
            prevBtn: !!this.prevBtn,
            nextBtn: !!this.nextBtn,
            submitBtn: !!this.submitBtn
        });
        
        this.init();
    }

    init() {
        console.log('Initializing QuestionnaireForm...');
        this.setupEventListeners();
        this.setupFormValidation();
        if (this.form) {
            this.form.noValidate = true;
        }
        this.setupPagination();
        this.initializeSections(); // Hide all sections except first
        this.loadSavedState();
        this.updateProgress();
        console.log('Supabase configuration loaded successfully');
    }

    setupPagination() {
        this.prevBtn.addEventListener('click', () => this.previousQuestion());
        this.nextBtn.addEventListener('click', () => this.nextQuestion());
        
        // Validation should only happen when users try to navigate, not on initialization
        // this.validateCurrentSection(); // Removed - this was causing the alert on page load
    }

    initializeSections() {
        const allSections = document.querySelectorAll('.survey-section');
        console.log(`Found ${allSections.length} survey sections`);
        this.questionsInSection = [];
        allSections.forEach((section, index) => {
            if (index === 0) {
                section.style.display = 'block';
                section.classList.add('active');
                console.log(`Section ${index + 1} - showing and active`);
                const groups = section.querySelectorAll('.question-group');
                this.questionsInSection.push(groups.length);
                groups.forEach((q, qi) => {
                    if (qi === 0) {
                        q.style.display = 'block';
                        q.classList.add('question-active');
                    } else {
                        q.style.display = 'none';
                        q.classList.remove('question-active');
                    }
                });
                this.currentQuestion = 0;
            } else {
                section.style.display = 'none';
                section.classList.remove('active');
                console.log(`Section ${index + 1} - hidden`);
                const groups = section.querySelectorAll('.question-group');
                this.questionsInSection.push(groups.length);
                groups.forEach(q => {
                    q.style.display = 'none';
                    q.classList.remove('question-active');
                });
            }
        });
    }

    previousQuestion() {
        const groups = this.getQuestionGroups(this.currentSection);
        if (this.currentQuestion > 0) {
            this.hideQuestion(this.currentSection, this.currentQuestion);
            this.currentQuestion--;
            this.showQuestion(this.currentSection, this.currentQuestion);
            this.saveCurrentQuestionIndex();
            this.updateProgress();
            this.updateNavigationButtons();
            return;
        }
        if (this.currentSection > 1) {
            this.saveCurrentSection();
            this.hideSection(this.currentSection);
            this.currentSection--;
            this.showSection(this.currentSection);
            const prevGroups = this.getQuestionGroups(this.currentSection);
            this.currentQuestion = Math.max(0, prevGroups.length - 1);
            prevGroups.forEach((q, i) => {
                q.style.display = i === this.currentQuestion ? 'block' : 'none';
                q.classList.toggle('question-active', i === this.currentQuestion);
            });
            this.saveCurrentQuestionIndex();
            this.updateProgress();
            this.updateNavigationButtons();
        }
    }

    nextQuestion() {
        const groups = this.getQuestionGroups(this.currentSection);
        const valid = this.validateCurrentQuestion();
        if (!valid) return;
        if (this.currentQuestion < groups.length - 1) {
            this.hideQuestion(this.currentSection, this.currentQuestion);
            this.currentQuestion++;
            this.showQuestion(this.currentSection, this.currentQuestion);
            this.saveCurrentQuestionIndex();
            this.updateProgress();
            this.updateNavigationButtons();
            return;
        }
        if (this.currentSection < this.totalSections) {
            this.saveCurrentSection();
            this.hideSection(this.currentSection);
            this.currentSection++;
            this.showSection(this.currentSection);
            this.currentQuestion = 0;
            const nextGroups = this.getQuestionGroups(this.currentSection);
            nextGroups.forEach((q, i) => {
                q.style.display = i === 0 ? 'block' : 'none';
                q.classList.toggle('question-active', i === 0);
            });
            this.saveCurrentQuestionIndex();
            this.updateProgress();
            this.updateNavigationButtons();
        }
    }

    validateCurrentSection() {
        const currentSectionElement = document.querySelector(`[data-section="${this.currentSection}"]`);
        const requiredFields = currentSectionElement.querySelectorAll('[required]');
        const radioGroups = {};
        
        // Group radio buttons by name
        currentSectionElement.querySelectorAll('input[type="radio"]').forEach(radio => {
            if (!radioGroups[radio.name]) {
                radioGroups[radio.name] = [];
            }
            radioGroups[radio.name].push(radio);
        });
        
        let isValid = true;
        
        // Check required fields
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                field.classList.add('error');
            } else {
                field.classList.remove('error');
            }
        });
        
        // Check radio groups
        Object.keys(radioGroups).forEach(groupName => {
            const hasSelection = radioGroups[groupName].some(radio => radio.checked);
            if (!hasSelection && radioGroups[groupName][0].hasAttribute('required')) {
                isValid = false;
                radioGroups[groupName].forEach(radio => radio.classList.add('error'));
            } else {
                radioGroups[groupName].forEach(radio => radio.classList.remove('error'));
            }
        });
        
        // Check required checkbox groups
        const checkboxGroups = currentSectionElement.querySelectorAll('.checkbox-group');
        checkboxGroups.forEach(group => {
            const checkboxes = group.querySelectorAll('input[type="checkbox"]');
            const hasRequired = Array.from(checkboxes).some(cb => cb.hasAttribute('required'));
            if (hasRequired && !Array.from(checkboxes).some(cb => cb.checked)) {
                isValid = false;
                group.classList.add('error');
            } else {
                group.classList.remove('error');
            }
        });
        
        if (!isValid) {
            this.showMessage('Please complete all required fields in this section.', 'warning');
        }
        
        return isValid;
    }

    hideSection(sectionNumber) {
        const section = document.querySelector(`[data-section="${sectionNumber}"]`);
        console.log(`Hiding section ${sectionNumber}`, section);
        if (section) {
            section.classList.remove('active');
            section.classList.add('prev');
            setTimeout(() => {
                section.style.display = 'none';
                section.classList.remove('prev');
            }, 300);
        }
    }

    showSection(sectionNumber) {
        const section = document.querySelector(`[data-section="${sectionNumber}"]`);
        console.log(`Showing section ${sectionNumber}`, section);
        if (section) {
            section.style.display = 'block';
            setTimeout(() => {
                section.classList.add('active');
            }, 10);
        }
    }

    hideQuestion(sectionNumber, questionIndex) {
        const groups = this.getQuestionGroups(sectionNumber);
        const q = groups[questionIndex];
        if (!q) return;
        q.classList.remove('question-active');
        q.classList.add('question-prev');
        setTimeout(() => {
            q.style.display = 'none';
            q.classList.remove('question-prev');
        }, 300);
    }

    showQuestion(sectionNumber, questionIndex) {
        const groups = this.getQuestionGroups(sectionNumber);
        const q = groups[questionIndex];
        if (!q) return;
        q.style.display = 'block';
        setTimeout(() => {
            q.classList.add('question-active');
        }, 10);
        const focusable = q.querySelector('input, textarea, select, button');
        if (focusable) focusable.focus({ preventScroll: true });
    }

    getSectionElement(sectionNumber) {
        return document.querySelector(`[data-section="${sectionNumber}"]`);
    }

    getQuestionGroups(sectionNumber) {
        const section = this.getSectionElement(sectionNumber);
        if (!section) return [];
        return Array.from(section.querySelectorAll('.question-group'));
    }

    updateProgress() {
        const completedSections = Math.max(0, this.currentSection - 1);
        const total = this.totalSections;
        const questionsCount = this.questionsInSection[this.currentSection - 1] || 1;
        const sectionFraction = Math.min(1, (this.currentQuestion + 1) / questionsCount);
        const progress = ((completedSections + sectionFraction) / total) * 100;
        this.progressFill.style.width = `${progress}%`;
        const qDisplay = `${this.currentSection} of ${this.totalSections} — Question ${Math.min(this.currentQuestion + 1, questionsCount)} of ${questionsCount}`;
        this.currentSectionText.textContent = `Section ${qDisplay}`;
        this.progressPercentage.textContent = `${Math.round(progress)}% Complete`;
        const progressContainer = document.querySelector('.progress-container');
        if (progressContainer) {
            progressContainer.setAttribute('aria-valuenow', Math.round(progress));
        }
    }

    updateNavigationButtons() {
        const isFirst = this.currentSection === 1 && this.currentQuestion === 0;
        this.prevBtn.style.display = isFirst ? 'none' : 'inline-block';
        const questionsCount = this.questionsInSection[this.currentSection - 1] || 1;
        const isLastQuestionOfLastSection = this.currentSection === this.totalSections && this.currentQuestion === questionsCount - 1;
        if (isLastQuestionOfLastSection) {
            this.nextBtn.style.display = 'none';
            this.submitBtn.style.display = 'inline-block';
        } else {
            this.nextBtn.style.display = 'inline-block';
            this.submitBtn.style.display = 'none';
        }
    }

    saveCurrentSection() {
        const currentSectionElement = document.querySelector(`[data-section="${this.currentSection}"]`);
        const inputs = currentSectionElement.querySelectorAll('input, textarea, select');
        const sectionData = {};
        inputs.forEach(el => {
            const name = el.name;
            if (!name) return;
            if (el.type === 'checkbox') {
                sectionData[name] = sectionData[name] || [];
                if (el.checked) sectionData[name].push(el.value);
            } else if (el.type === 'radio') {
                if (el.checked) sectionData[name] = el.value;
            } else {
                sectionData[name] = el.value;
            }
        });
        const savedData = JSON.parse(localStorage.getItem('survey_progress') || '{}');
        savedData[`section_${this.currentSection}`] = sectionData;
        savedData.currentSection = this.currentSection;
        savedData.currentQuestionBySection = savedData.currentQuestionBySection || {};
        savedData.currentQuestionBySection[this.currentSection] = this.currentQuestion;
        localStorage.setItem('survey_progress', JSON.stringify(savedData));
    }

    saveCurrentQuestionIndex() {
        const savedData = JSON.parse(localStorage.getItem('survey_progress') || '{}');
        savedData.currentSection = this.currentSection;
        savedData.currentQuestionBySection = savedData.currentQuestionBySection || {};
        savedData.currentQuestionBySection[this.currentSection] = this.currentQuestion;
        localStorage.setItem('survey_progress', JSON.stringify(savedData));
    }

    loadSavedState() {
        const savedData = JSON.parse(localStorage.getItem('survey_progress') || '{}');
        
        if (savedData.currentSection) {
            this.currentSection = savedData.currentSection;
        }
        if (savedData.currentQuestionBySection && savedData.currentQuestionBySection[this.currentSection] !== undefined) {
            this.currentQuestion = savedData.currentQuestionBySection[this.currentSection];
        } else {
            this.currentQuestion = 0;
        }
        
        // Load saved data into forms
        Object.keys(savedData).forEach(key => {
            if (key.startsWith('section_')) {
                const sectionNumber = parseInt(key.replace('section_', ''));
                const sectionData = savedData[key];
                const sectionElement = document.querySelector(`[data-section="${sectionNumber}"]`);
                
                if (sectionElement && sectionData) {
                    Object.keys(sectionData).forEach(fieldName => {
                        const field = sectionElement.querySelector(`[name="${fieldName}"]`);
                        if (field) {
                            if (field.type === 'checkbox' || field.type === 'radio') {
                                if (Array.isArray(sectionData[fieldName])) {
                                    sectionData[fieldName].forEach(value => {
                                        const input = sectionElement.querySelector(`[name="${fieldName}"][value="${value}"]`);
                                        if (input) input.checked = true;
                                    });
                                } else {
                                    field.checked = sectionData[fieldName] === 'on';
                                }
                            } else {
                                field.value = sectionData[fieldName];
                            }
                        }
                    });
                }
            }
        });
        
        // Hide all sections first, then show current section
        const allSections = document.querySelectorAll('.survey-section');
        allSections.forEach(section => {
            section.style.display = 'none';
            section.classList.remove('active');
        });
        
        this.showSection(this.currentSection);
        const groups = this.getQuestionGroups(this.currentSection);
        groups.forEach((q, i) => {
            q.style.display = i === this.currentQuestion ? 'block' : 'none';
            q.classList.toggle('question-active', i === this.currentQuestion);
        });
        this.updateNavigationButtons();
    }

    validateCurrentQuestion() {
        const sectionEl = this.getSectionElement(this.currentSection);
        if (!sectionEl) return true;
        const groups = this.getQuestionGroups(this.currentSection);
        const currentGroup = groups[this.currentQuestion];
        if (!currentGroup) return true;
        const requiredFields = currentGroup.querySelectorAll('[required]');
        const radioGroups = {};
        currentGroup.querySelectorAll('input[type="radio"]').forEach(radio => {
            if (!radioGroups[radio.name]) {
                radioGroups[radio.name] = [];
            }
            radioGroups[radio.name].push(radio);
        });
        let isValid = true;
        requiredFields.forEach(field => {
            const isEmpty = field.type === 'radio' ? false : !field.value.trim();
            if (isEmpty) {
                isValid = false;
                field.classList.add('error');
            } else {
                field.classList.remove('error');
            }
        });
        Object.keys(radioGroups).forEach(groupName => {
            const hasSelection = radioGroups[groupName].some(radio => radio.checked);
            if (!hasSelection && radioGroups[groupName][0].hasAttribute('required')) {
                isValid = false;
                radioGroups[groupName].forEach(radio => radio.classList.add('error'));
            } else {
                radioGroups[groupName].forEach(radio => radio.classList.remove('error'));
            }
        });
        if (!isValid) {
            this.showMessage('Please complete this question before continuing.', 'warning');
        }
        return isValid;
    }

    setupEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Add validation for checkbox groups
        const checkboxGroups = this.form.querySelectorAll('.checkbox-group');
        checkboxGroups.forEach(group => {
            const checkboxes = group.querySelectorAll('input[type="checkbox"]');
            checkboxes.forEach(checkbox => {
                checkbox.addEventListener('change', () => this.validateCheckboxGroup(group));
            });
        });

        // Handle "Other" checkbox/radio inputs
        this.setupOtherInputs();
        
        // Handle price adjustment frequency "Other" input
        this.setupPriceAdjustmentOtherInput();
    }

    setupOtherInputs() {
        const otherInputs = this.form.querySelectorAll('input[name$="_other"]');
        otherInputs.forEach(input => {
            const baseName = input.name.replace('_other', '');
            const otherCheckbox = this.form.querySelector(`input[name="${baseName}"][value="other"]`) || 
                                 this.form.querySelector(`input[name="${baseName}"][value="other"]`);
            
            if (otherCheckbox) {
                // Enable/disable other input based on "Other" selection
                otherCheckbox.addEventListener('change', () => {
                    input.disabled = !otherCheckbox.checked;
                    if (!otherCheckbox.checked) {
                        input.value = '';
                    }
                });
                
                // Initially disable if not checked
                input.disabled = !otherCheckbox.checked;
            }
        });
    }

    setupFormValidation() {
        // Add custom validation for required fields
        const requiredRadios = this.form.querySelectorAll('input[type="radio"][required]');
        const radioGroups = {};
        
        // Group radios by name
        requiredRadios.forEach(radio => {
            if (!radioGroups[radio.name]) {
                radioGroups[radio.name] = [];
            }
            radioGroups[radio.name].push(radio);
        });

        // Add validation to each radio group
        Object.keys(radioGroups).forEach(groupName => {
            const radios = radioGroups[groupName];
            radios.forEach(radio => {
                radio.addEventListener('change', () => this.validateRadioGroup(radios));
            });
        });
    }

    validateCheckboxGroup(group) {
        const checkboxes = group.querySelectorAll('input[type="checkbox"]');
        const checkedCount = Array.from(checkboxes).filter(cb => cb.checked).length;
        
        // For pain points, limit to 3 selections
        if (group.querySelector('input[name="pain_points"]')) {
            if (checkedCount > 3) {
                const lastChecked = Array.from(checkboxes).filter(cb => cb.checked).pop();
                lastChecked.checked = false;
                this.showMessage('Please select only your top 3 pain points.', 'warning');
            }
        }
    }

    validateRadioGroup(radios) {
        const group = radios[0].name;
        const isValid = radios.some(radio => radio.checked);
        
        if (!isValid) {
            radios.forEach(radio => {
                radio.setCustomValidity('Please select an option');
            });
        } else {
            radios.forEach(radio => {
                radio.setCustomValidity('');
            });
        }
    }

    async handleSubmit(event) {
        event.preventDefault();
        
        if (!this.validateForm()) {
            this.showMessage('Please fill in all required fields.', 'error');
            return;
        }

        const formData = this.collectFormData();
        
        try {
            this.showLoadingState();
            
            if (this.supabaseUrl && this.supabaseKey) {
                await this.submitToSupabase(formData);
            } else {
                // Fallback: log to console and localStorage
                await this.submitToLocalStorage(formData);
            }
            
            this.showSuccessMessage();
            this.form.reset();
            this.resetOtherInputs();
            // Clear localStorage progress after successful submission
            localStorage.removeItem('survey_progress');
            
        } catch (error) {
            console.error('Error submitting form:', error);
            this.showMessage('An error occurred while submitting the form. Please try again.', 'error');
        } finally {
            this.hideLoadingState();
        }
    }

    validateForm() {
        // Custom validation for required sections
        const requiredSections = [
            'product_categories',
            'annual_volume',
            'sourcing_locations',
            'pricing_review',
            'inventory_tracking',
            'inventory_turnover',
            'pricing_method',
            'price_adjustment_frequency'
        ];

        for (const section of requiredSections) {
            const inputs = this.form.querySelectorAll(`input[name="${section}"]`);
            if (inputs.length > 0) {
                const hasSelection = Array.from(inputs).some(input => input.checked);
                if (!hasSelection) {
                    this.highlightMissingSection(section);
                    return false;
                }
            }
        }

        // Validate all questions in all sections
        for (let sectionNum = 1; sectionNum <= this.totalSections; sectionNum++) {
            const groups = this.getQuestionGroups(sectionNum);
            for (let questionNum = 0; questionNum < groups.length; questionNum++) {
                const group = groups[questionNum];
                const requiredFields = group.querySelectorAll('[required]');
                const radioGroups = {};
                const checkboxGroups = {};
                
                group.querySelectorAll('input[type="radio"]').forEach(radio => {
                    if (!radioGroups[radio.name]) {
                        radioGroups[radio.name] = [];
                    }
                    radioGroups[radio.name].push(radio);
                });
                
                group.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
                    if (!checkboxGroups[checkbox.name]) {
                        checkboxGroups[checkbox.name] = [];
                    }
                    checkboxGroups[checkbox.name].push(checkbox);
                });

                // Check required fields
                for (const field of requiredFields) {
                    if (field.type !== 'radio' && field.type !== 'checkbox' && !field.value.trim()) {
                        this.showMessage('Please complete all required fields before submitting.', 'warning');
                        return false;
                    }
                }

                // Check required radio groups
                for (const groupName of Object.keys(radioGroups)) {
                    const hasSelection = radioGroups[groupName].some(radio => radio.checked);
                    if (!hasSelection && radioGroups[groupName][0].hasAttribute('required')) {
                        this.showMessage('Please complete all required fields before submitting.', 'warning');
                        return false;
                    }
                }
                
                // Check required checkbox groups
                for (const groupName of Object.keys(checkboxGroups)) {
                    const hasSelection = checkboxGroups[groupName].some(checkbox => checkbox.checked);
                    if (!hasSelection && checkboxGroups[groupName][0].hasAttribute('required')) {
                        this.showMessage('Please complete all required fields before submitting.', 'warning');
                        return false;
                    }
                }
            }
        }

        return true;
    }

    highlightMissingSection(sectionName) {
        const section = this.form.querySelector(`input[name="${sectionName}"]`)?.closest('.question-group');
        if (section) {
            section.style.borderLeft = '3px solid #ef4444';
            section.style.paddingLeft = '1rem';
            section.style.backgroundColor = '#fef2f2';
            
            setTimeout(() => {
                section.style.borderLeft = '';
                section.style.paddingLeft = '';
                section.style.backgroundColor = '';
            }, 3000);
        }
    }

    collectFormData() {
        const formData = new FormData(this.form);
        const data = {
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };

        // Process all form fields
        for (let [key, value] of formData.entries()) {
            // Handle checkbox groups (fields that should be arrays)
            const checkboxFields = [
                'product_categories',
                'sourcing_locations', 
                'price_adjustment_frequency',
                'automated_processes',
                'pain_points'
            ];
            
            if (checkboxFields.includes(key)) {
                // Handle array fields (checkboxes)
                if (!data[key]) {
                    data[key] = [];
                }
                data[key].push(value);
            } else {
                // Handle single-value fields (radio buttons, text inputs)
                // Only set if not already set (to handle radio button groups)
                if (!data[key]) {
                    data[key] = value;
                }
            }
        }

        const normalizeOtherSelections = () => {
            const transformCheckbox = (field) => {
                const otherField = `${field}_other`;
                if (Array.isArray(data[field])) {
                    const idx = data[field].indexOf('other');
                    if (idx !== -1) {
                        const otherText = (data[otherField] || '').trim();
                        if (otherText) {
                            data[field][idx] = otherText;
                        }
                    }
                }
            };
            const transformRadio = (field) => {
                const otherField = `${field}_other`;
                if (data[field] === 'other') {
                    const otherText = (data[otherField] || '').trim();
                    if (otherText) {
                        data[field] = otherText;
                    }
                }
            };
            transformCheckbox('product_categories');
            transformCheckbox('sourcing_locations');
            transformCheckbox('price_adjustment_frequency');
            transformCheckbox('pain_points');
            transformRadio('inventory_tracking');
            transformRadio('pricing_method');
        };
        normalizeOtherSelections();

        return data;
    }

    async submitToSupabase(data) {
        try {
            console.log('Submitting to Supabase:', data);
            
            // Helper function to convert JavaScript array to PostgreSQL array format
            const formatPostgresArray = (arr) => {
                if (!Array.isArray(arr) || arr.length === 0) return null;
                return `{${arr.map(item => `"${item.replace(/"/g, '\\"')}"`).join(',')}}`;
            };
            
            // Prepare data for the existing table structure
            const supabaseData = {
                product_categories: formatPostgresArray(data.product_categories) || null,
                annual_volume: data.annual_volume || null,
                customers: data.customers || null,
                sourcing_regions: formatPostgresArray(data.sourcing_locations) || null,
                pricing_review: data.pricing_review || null,
                logistics_challenge: data.logistics_challenge || null,
                inventory_tracking: data.inventory_tracking || null,
                inventory_turnover: data.inventory_turnover || null,
                pricing_method: data.pricing_method || null,
                price_adjustment_frequency: formatPostgresArray(data.price_adjustment_frequency) || null,
                price_adjustment_frequency_other: data.price_adjustment_frequency_other || null,
                automated_processes: formatPostgresArray(data.automated_processes) || null,
                pain_points: formatPostgresArray(data.pain_points) || null,
                user_agent: data.userAgent || navigator.userAgent,
                submission_timestamp: data.timestamp || new Date().toISOString(),
                ip_address: null // Will be populated by RLS policy or backend
            };
            
            // Make the API call to Supabase
            const response = await fetch(`${this.supabaseUrl}/rest/v1/questionnaire_responses`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': this.supabaseKey,
                    'Authorization': `Bearer ${this.supabaseKey}`,
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify(supabaseData)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
                throw new Error(`Supabase API error: ${response.status} - ${JSON.stringify(errorData)}`);
            }

            console.log('Successfully submitted to Supabase');
            return true;
            
        } catch (error) {
            console.error('Error submitting to Supabase:', error);
            throw error;
        }
    }

    async submitToLocalStorage(data) {
        // Fallback submission method for development
        const submissions = JSON.parse(localStorage.getItem('questionnaire_submissions') || '[]');
        submissions.push(data);
        localStorage.setItem('questionnaire_submissions', JSON.stringify(submissions));
        
        console.log('Form submission saved to localStorage:', data);
        console.log('All submissions:', submissions);
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
    }

    showLoadingState() {
        const submitButton = this.form.querySelector('.submit-button');
        if (submitButton) {
            submitButton.disabled = true;
            submitButton.innerHTML = '<span class="loading">Submitting...</span>';
            submitButton.style.opacity = '0.7';
        }
    }

    hideLoadingState() {
        const submitButton = this.form.querySelector('.submit-button');
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.innerHTML = 'Submit Questionnaire';
            submitButton.style.opacity = '1';
        }
    }

    showSuccessMessage() {
        this.showMessage('Thank you for completing the questionnaire! Your responses have been recorded. You will receive your report within the next 24 hours.', 'success');
    }

    showMessage(message, type = 'info') {
        // Remove any existing messages
        const existingMessage = document.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `form-message form-message--${type}`;
        messageDiv.textContent = message;
        
        // Style the message based on type
        const styles = {
            success: { backgroundColor: '#10b981', color: 'white' },
            error: { backgroundColor: '#ef4444', color: 'white' },
            warning: { backgroundColor: '#f59e0b', color: 'white' },
            info: { backgroundColor: '#059669', color: 'white' }
        };

        Object.assign(messageDiv.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem 1.5rem',
            borderRadius: '8px',
            fontWeight: '500',
            zIndex: '1000',
            maxWidth: '400px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            ...styles[type]
        });

        document.body.appendChild(messageDiv);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);

        // Remove on click
        messageDiv.addEventListener('click', () => {
            messageDiv.remove();
        });
    }

    setupPriceAdjustmentOtherInput() {
        const otherInput = this.form.querySelector('input[name="price_adjustment_frequency_other"]');
        const otherCheckbox = this.form.querySelector('input[name="price_adjustment_frequency"][value="other"]');
        
        if (otherCheckbox && otherInput) {
            otherCheckbox.addEventListener('change', () => {
                otherInput.disabled = !otherCheckbox.checked;
                if (!otherCheckbox.checked) {
                    otherInput.value = '';
                }
            });
            
            otherInput.disabled = !otherCheckbox.checked;
        }
    }

    resetOtherInputs() {
        const otherInputs = this.form.querySelectorAll('input[name$="_other"]');
        otherInputs.forEach(input => {
            input.disabled = true;
            input.value = '';
        });
    }
}

// Utility functions
class FormAnalytics {
    constructor() {
        this.trackFormInteractions();
    }

    trackFormInteractions() {
        const form = document.getElementById('questionnaire-form');
        if (!form) return;

        const startTime = Date.now();
        let interactions = 0;

        // Track form interactions
        form.addEventListener('change', (e) => {
            interactions++;
            this.logInteraction(e.target.name, e.target.value, 'change');
        });

        form.addEventListener('focus', (e) => {
            if (e.target.type !== 'submit') {
                this.logInteraction(e.target.name, '', 'focus');
            }
        }, true);

        // Track completion time
        form.addEventListener('submit', () => {
            const completionTime = Date.now() - startTime;
            const minutes = Math.floor(completionTime / 60000);
            const seconds = Math.floor((completionTime % 60000) / 1000);
            
            console.log(`Form completed in ${minutes}m ${seconds}s with ${interactions} interactions`);
            
            // Store analytics data
            localStorage.setItem('last_form_analytics', JSON.stringify({
                completionTime,
                interactions,
                timestamp: new Date().toISOString()
            }));
        });
    }

    logInteraction(fieldName, value, action) {
        console.log(`Form interaction: ${action} on ${fieldName}${value ? ` with value: ${value}` : ''}`);
    }
}

// Initialize the form when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded - Starting initialization...');
    new QuestionnaireForm();
    new FormAnalytics();
    setTimeout(() => {
        try {
            new HelperWidget().init();
        } catch (e) {
            console.error('HelperWidget init error', e);
        }
    }, 2000);
    
    console.log('Questionnaire form initialized successfully');
});

// Floating helper widget for market report
class HelperWidget {
    constructor() {
        this.REPORT_URL = 'https://betobe.ai/market-report';
        this.KEY_VIEWED = 'mr_prompt_viewed';
        this.KEY_VIEWED_AT = 'mr_prompt_viewed_at';
        this.KEY_DISMISSED_AT = 'mr_prompt_dismissed_at';
        this.KEY_METRICS = 'mr_prompt_metrics';
        this.widgetEl = null;
    }

    init() {
        if (!this.shouldShow()) return;
        this.render();
        this.show();
        this.updateMetrics('impression');
    }

    shouldShow() {
        try {
            const viewed = localStorage.getItem(this.KEY_VIEWED) === 'true';
            if (viewed) return false;
            const dismissedAt = localStorage.getItem(this.KEY_DISMISSED_AT);
            if (!dismissedAt) return true;
            const dismissedTime = new Date(dismissedAt).getTime();
            const now = Date.now();
            const hours24 = 24 * 60 * 60 * 1000;
            return now - dismissedTime >= hours24;
        } catch (_) {
            return true;
        }
    }

    render() {
        const container = document.createElement('div');
        container.className = 'helper-widget';
        container.setAttribute('role', 'dialog');
        container.setAttribute('aria-label', 'Market report prompt');
        container.setAttribute('aria-modal', 'false');

        const content = document.createElement('div');
        content.className = 'helper-widget__content';

        const text = document.createElement('div');
        text.className = 'helper-widget__text';
        text.textContent = 'Would you like to view our latest market report?';

        const controls = document.createElement('div');

        const cta = document.createElement('button');
        cta.type = 'button';
        cta.className = 'helper-widget__cta';
        cta.setAttribute('aria-label', 'View Report');
        cta.textContent = 'View Report';
        cta.addEventListener('click', () => this.onView());

        const dismiss = document.createElement('button');
        dismiss.type = 'button';
        dismiss.className = 'helper-widget__dismiss';
        dismiss.setAttribute('aria-label', 'Dismiss');
        dismiss.innerHTML = '✕';
        dismiss.addEventListener('click', () => this.onDismiss());

        controls.appendChild(cta);
        controls.appendChild(dismiss);

        content.appendChild(text);
        content.appendChild(controls);
        container.appendChild(content);
        document.body.appendChild(container);
        this.widgetEl = container;
    }

    show() {
        if (!this.widgetEl) return;
        this.widgetEl.classList.add('helper-widget--visible');
        const dismissBtn = this.widgetEl.querySelector('.helper-widget__dismiss');
        if (dismissBtn) dismissBtn.focus({ preventScroll: true });
    }

    onView() {
        this.updateMetrics('view_report');
        try {
            localStorage.setItem(this.KEY_VIEWED, 'true');
            localStorage.setItem(this.KEY_VIEWED_AT, new Date().toISOString());
        } catch (_) {}
        const url = new URL(this.REPORT_URL);
        url.searchParams.set('utm_source', 'site');
        url.searchParams.set('utm_medium', 'helper_widget');
        url.searchParams.set('utm_campaign', 'market_report_prompt');
        window.open(url.toString(), '_blank', 'noopener,noreferrer');
        this.hide();
    }

    onDismiss() {
        this.updateMetrics('dismiss');
        try {
            localStorage.setItem(this.KEY_DISMISSED_AT, new Date().toISOString());
        } catch (_) {}
        this.hide();
    }

    hide() {
        if (!this.widgetEl) return;
        this.widgetEl.classList.remove('helper-widget--visible');
        setTimeout(() => {
            if (this.widgetEl && this.widgetEl.parentNode) {
                this.widgetEl.parentNode.removeChild(this.widgetEl);
            }
        }, 200);
    }

    updateMetrics(type) {
        try {
            const raw = localStorage.getItem(this.KEY_METRICS) || '{}';
            const m = JSON.parse(raw);
            m.impressions = m.impressions || 0;
            m.views = m.views || 0;
            m.dismisses = m.dismisses || 0;
            const nowIso = new Date().toISOString();
            if (type === 'impression') {
                m.impressions++;
                m.last_impression_at = nowIso;
            } else if (type === 'view_report') {
                m.views++;
                m.last_view_at = nowIso;
            } else if (type === 'dismiss') {
                m.dismisses++;
                m.last_dismiss_at = nowIso;
            }
            localStorage.setItem(this.KEY_METRICS, JSON.stringify(m));
            const conversion = m.impressions ? (m.views / m.impressions) : 0;
            console.log(`HelperWidget metrics: impressions=${m.impressions}, views=${m.views}, dismisses=${m.dismisses}, conversion=${(conversion*100).toFixed(1)}%`);
        } catch (e) {
            console.warn('HelperWidget metrics error', e);
        }
    }
}
