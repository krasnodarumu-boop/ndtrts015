document.addEventListener('DOMContentLoaded', function() {
    // Проверка загрузки данных
    if (!window.indicators || !window.methodologiesDatabase) {
        console.error("Библиотека данных не загружена!");
        showError();
        return;
    }

    // Получаем уникальные категории из данных
    const allCategories = new Set();
    for (const [name, indicator] of Object.entries(window.indicators)) {
        if (indicator.category) {
            allCategories.add(indicator.category);
        }
    }
    
    // Сортируем категории для стабильного отображения
    const categoriesList = Array.from(allCategories).sort();
    console.log("Найденные категории в данных:", categoriesList);
    
    // Маппинг категорий для отображения (делаем первую букву заглавной)
    const categoryDisplayNames = {};
    for (const cat of categoriesList) {
        const words = cat.split(' ');
        const capitalized = words.map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        categoryDisplayNames[cat] = capitalized;
    }
    
    // Карта для иконок категорий (по ключевым словам)
    const categoryIcons = {
        'токсичные': 'fa-flask',
        'микотоксин': 'fa-biohazard',
        'пестицид': 'fa-spray-can',
        'радионуклид': 'fa-radiation',
        'прочие': 'fa-microscope'
    };
    
    function getCategoryIcon(category) {
        const lowerCat = category.toLowerCase();
        for (const [key, icon] of Object.entries(categoryIcons)) {
            if (lowerCat.includes(key)) {
                return icon;
            }
        }
        return 'fa-tag';
    }
    
    // Функция для получения подкатегории пестицида ИЗ ДАННЫХ
    function getPesticideSubcategory(indicator) {
        if (!indicator) return 'Прочие пестициды';
        
        // Если в данных есть поле pesticideSubgroup - используем его!
        if (indicator.pesticideSubgroup) {
            const subgroup = indicator.pesticideSubgroup.toLowerCase();
            
            // Маппинг значений из Excel в отображаемые названия
            const subcategoryMap = {
                'хлорорганические': 'Хлорорганические пестициды',
                'фосфорорганические': 'Фосфорорганические пестициды',
                'пиретроиды': 'Пиретроиды',
                'ртутьорганические': 'Ртутьорганические пестициды',
                'арилоксиалканкарбоновые_кислоты': 'Гербициды',
                'хлорацетанилиды': 'Гербициды',
                'триазины': 'Гербициды',
                'производные_глицина': 'Гербициды',
                'сульфонилмочевины': 'Гербициды',
                'тиадиазины': 'Гербициды',
                'динитроанилины': 'Гербициды',
                'мочевины': 'Гербициды',
                'бензимидазолы': 'Фунгициды',
                'оксатиины': 'Фунгициды',
                'триазолы': 'Фунгициды',
                'стробилурины': 'Фунгициды',
                'дитиокарбаматы': 'Фунгициды',
                'имидазолы': 'Фунгициды',
                'морфолины': 'Фунгициды',
                'карбаматы': 'Карбаматы',
                'неоникотиноиды': 'Неоникотиноиды',
                'авермектины': 'Авермектины'
            };
            
            // Ищем совпадение в маппинге
            for (const [key, value] of Object.entries(subcategoryMap)) {
                if (subgroup.includes(key)) {
                    return value;
                }
            }
            
            // Если не нашли, возвращаем с заглавной буквы
            return indicator.pesticideSubgroup.charAt(0).toUpperCase() + indicator.pesticideSubgroup.slice(1);
        }
        
        // Fallback: если нет pesticideSubgroup, используем pesticideGroup
        if (indicator.pesticideGroup) {
            const group = indicator.pesticideGroup.toLowerCase();
            if (group.includes('инсектицид')) return 'Инсектициды';
            if (group.includes('гербицид')) return 'Гербициды';
            if (group.includes('фунгицид')) return 'Фунгициды';
            return group.charAt(0).toUpperCase() + group.slice(1);
        }
        
        return 'Прочие пестициды';
    }
    
    // Функция для получения названия группы пестицида для отображения
    function getPesticideGroupDisplay(group) {
        if (!group) return '—';
        const groupLower = group.toLowerCase();
        if (groupLower.includes('инсектицид')) return 'Инсектициды';
        if (groupLower.includes('гербицид')) return 'Гербициды';
        if (groupLower.includes('фунгицид')) return 'Фунгициды';
        if (groupLower.includes('акарицид')) return 'Акарициды';
        return group.charAt(0).toUpperCase() + group.slice(1);
    }
    
    // Получаем все уникальные подкатегории пестицидов из данных
    function getAllPesticideSubcategories() {
        const subcategories = new Set();
        for (const [name, indicator] of Object.entries(window.indicators)) {
            if (indicator.category === 'пестициды') {
                const subcat = getPesticideSubcategory(indicator);
                subcategories.add(subcat);
            }
        }
        
        // Если данных нет, используем стандартный набор
        if (subcategories.size === 0) {
            subcategories.add('Хлорорганические пестициды');
            subcategories.add('Фосфорорганические пестициды');
            subcategories.add('Пиретроиды');
            subcategories.add('Ртутьорганические пестициды');
            subcategories.add('Гербициды');
            subcategories.add('Прочие пестициды');
        }
        
        // Сортируем в логическом порядке
        const order = [
            'Хлорорганические пестициды',
            'Фосфорорганические пестициды',
            'Пиретроиды',
            'Карбаматы',
            'Неоникотиноиды',
            'Авермектины',
            'Гербициды',
            'Фунгициды',
            'Ртутьорганические пестициды',
            'Инсектициды',
            'Прочие пестициды'
        ];
        
        const sorted = Array.from(subcategories).sort((a, b) => {
            const indexA = order.indexOf(a);
            const indexB = order.indexOf(b);
            if (indexA !== -1 && indexB !== -1) return indexA - indexB;
            if (indexA !== -1) return -1;
            if (indexB !== -1) return 1;
            return a.localeCompare(b);
        });
        
        return sorted;
    }
    
    let pesticideSubcategoriesList = [];
    
    // Динамическое создание фильтров категорий
    function createCategoryFilters() {
        const filtersContainer = document.getElementById('filtersGrid');
        if (!filtersContainer) return;
        
        filtersContainer.innerHTML = '';
        
        for (const category of categoriesList) {
            const displayName = categoryDisplayNames[category];
            const iconClass = getCategoryIcon(category);
            const filterId = `filter_${category.replace(/\s+/g, '_')}`;
            
            const filterHtml = `
                <label class="filter-chip">
                    <input type="checkbox" id="${filterId}" checked data-category="${category}">
                    <span><i class="fas ${iconClass}"></i> ${displayName}</span>
                </label>
            `;
            filtersContainer.insertAdjacentHTML('beforeend', filterHtml);
            
            window.dynamicFilters = window.dynamicFilters || {};
            window.dynamicFilters[category] = document.getElementById(filterId);
        }
    }
    
    // Динамическое создание фильтров подкатегорий пестицидов
    function createPesticideSubfilters() {
        const subfiltersContainer = document.getElementById('pesticideSubfiltersGrid');
        if (!subfiltersContainer) return;
        
        subfiltersContainer.innerHTML = '';
        
        pesticideSubcategoriesList = getAllPesticideSubcategories();
        
        const iconMap = {
            'Хлорорганические пестициды': 'fa-atom',
            'Фосфорорганические пестициды': 'fa-biohazard',
            'Пиретроиды': 'fa-bug',
            'Ртутьорганические пестициды': 'fa-skull',
            'Гербициды': 'fa-leaf',
            'Фунгициды': 'fa-spray-can',
            'Инсектициды': 'fa-bug',
            'Карбаматы': 'fa-flask',
            'Неоникотиноиды': 'fa-bolt',
            'Авермектины': 'fa-bacteria',
            'Прочие пестициды': 'fa-question'
        };
        
        for (const subcat of pesticideSubcategoriesList) {
            const iconClass = iconMap[subcat] || 'fa-layer-group';
            const filterId = `subfilter_${subcat.replace(/\s+/g, '_').replace(/[()]/g, '')}`;
            
            const filterHtml = `
                <label class="filter-chip">
                    <input type="checkbox" id="${filterId}" checked data-pesticide-subcat="${subcat}">
                    <span><i class="fas ${iconClass}"></i> ${subcat}</span>
                </label>
            `;
            subfiltersContainer.insertAdjacentHTML('beforeend', filterHtml);
            
            window.dynamicPesticideFilters = window.dynamicPesticideFilters || {};
            window.dynamicPesticideFilters[subcat] = document.getElementById(filterId);
        }
        
        console.log("Созданы фильтры подкатегорий пестицидов:", pesticideSubcategoriesList);
    }
    
    // Элементы DOM
    const elements = {
        culture: document.getElementById('culture'),
        purpose: document.getElementById('purpose'),
        analysisMode: document.getElementById('analysisMode'),
        searchBox: document.getElementById('searchMethodology'),
        clearSearch: document.getElementById('clearSearch'),
        noSelection: document.getElementById('no-selection'),
        result: document.getElementById('result'),
        resultContent: document.getElementById('resultContent'),
        resultsTitle: document.getElementById('resultsTitle'),
        resultsMeta: document.getElementById('resultsMeta'),
        resetFilters: document.getElementById('resetFilters'),
        toggleFilters: document.getElementById('toggleFilters'),
        filtersGrid: document.getElementById('filtersGrid'),
        pesticideSubfilters: document.getElementById('pesticideSubfilters')
    };
    
    createCategoryFilters();
    createPesticideSubfilters();
    
    function getActiveCategories() {
        const active = {};
        for (const category of categoriesList) {
            const filterId = `filter_${category.replace(/\s+/g, '_')}`;
            const filter = document.getElementById(filterId);
            active[category] = filter ? filter.checked : true;
        }
        return active;
    }
    
    function getActivePesticideSubcats() {
        const active = {};
        for (const subcat of pesticideSubcategoriesList) {
            const filterId = `subfilter_${subcat.replace(/\s+/g, '_').replace(/[()]/g, '')}`;
            const filter = document.getElementById(filterId);
            active[subcat] = filter ? filter.checked : true;
        }
        return active;
    }
    
    function updateHeaderStats() {
        if (window.cultureGroups) {
            const cultureCount = Object.keys(window.cultureGroups).length;
            const statCultures = document.getElementById('statCulturesCount');
            if (statCultures) statCultures.innerHTML = cultureCount;
        }
        if (window.indicators) {
            const indicatorCount = Object.keys(window.indicators).length;
            const statIndicators = document.getElementById('statIndicatorsCount');
            if (statIndicators) statIndicators.innerHTML = indicatorCount;
        }
        if (window.methodologiesDatabase) {
            const methodsCount = window.methodologiesDatabase.length;
            const statMethodologies = document.getElementById('statMethodologiesCount');
            if (statMethodologies) statMethodologies.innerHTML = methodsCount;
        }
    }
    updateHeaderStats();
    
    function togglePesticideSubfilters() {
        const activeCategories = getActiveCategories();
        const pesticideActive = activeCategories['пестициды'];
        
        if (elements.pesticideSubfilters) {
            elements.pesticideSubfilters.style.display = pesticideActive ? 'block' : 'none';
        }
    }
    
    document.querySelectorAll('.quick-action').forEach(btn => {
        btn.addEventListener('click', () => {
            if (elements.culture) elements.culture.value = btn.dataset.culture;
            if (elements.purpose) elements.purpose.value = btn.dataset.purpose;
            updateResults();
        });
    });
    
    if (elements.clearSearch) {
        elements.clearSearch.addEventListener('click', () => {
            if (elements.searchBox) elements.searchBox.value = '';
            if (elements.clearSearch) elements.clearSearch.style.display = 'none';
            updateResults();
        });
    }
    
    if (elements.resetFilters) {
        elements.resetFilters.addEventListener('click', () => {
            if (elements.culture) elements.culture.value = '';
            if (elements.purpose) elements.purpose.value = '';
            if (elements.analysisMode) elements.analysisMode.value = 'all';
            if (elements.searchBox) elements.searchBox.value = '';
            if (elements.clearSearch) elements.clearSearch.style.display = 'none';
            
            for (const category of categoriesList) {
                const filterId = `filter_${category.replace(/\s+/g, '_')}`;
                const filter = document.getElementById(filterId);
                if (filter) filter.checked = true;
            }
            
            for (const subcat of pesticideSubcategoriesList) {
                const filterId = `subfilter_${subcat.replace(/\s+/g, '_').replace(/[()]/g, '')}`;
                const filter = document.getElementById(filterId);
                if (filter) filter.checked = true;
            }
            
            togglePesticideSubfilters();
            updateResults();
        });
    }
    
    if (elements.toggleFilters && elements.filtersGrid) {
        let filtersCollapsed = false;
        elements.toggleFilters.addEventListener('click', () => {
            filtersCollapsed = !filtersCollapsed;
            elements.filtersGrid.classList.toggle('collapsed', filtersCollapsed);
            const icon = elements.toggleFilters.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-chevron-down', !filtersCollapsed);
                icon.classList.toggle('fa-chevron-up', filtersCollapsed);
            }
        });
    }
    
    function showError() {
        const noSelection = document.getElementById('no-selection');
        if (noSelection) {
            noSelection.innerHTML = `
                <div class="empty-state-icon">
                    <i class="fas fa-exclamation-triangle" style="color: #c93a3a;"></i>
                </div>
                <h3>Ошибка загрузки</h3>
                <p>Библиотека данных не загружена. Пожалуйста, обновите страницу.</p>
            `;
        }
    }
    
    function getCultureGroup(culture) {
        if (!window.cultureGroups) return culture;
        return window.cultureGroups[culture] || culture;
    }
    
    function getLimit(indicator, culture, purpose, cultureGroup) {
        const limits = purpose === 'пищевые' ? indicator.foodLimits : indicator.feedLimits;
        
        if (limits.all) return limits.all;
        if (limits[culture]) return limits[culture];
        if (limits[cultureGroup]) return limits[cultureGroup];
        if (limits.default) return limits.default;
        
        return 'Не нормируется';
    }
    
    function checkApplicability(method, indicatorName, culture, purpose, cultureGroup) {
        let applicable = true;
        let reasons = [];
        
        if (method.purpose === 'пищевые' && purpose === 'кормовые') {
            applicable = false;
            reasons.push('❌ Методика только для пищевых целей');
        } else if (method.purpose === 'кормовые' && purpose === 'пищевые') {
            applicable = false;
            reasons.push('❌ Методика только для кормовых целей');
        } else if (method.purpose === 'общий') {
            reasons.push('✓ Универсальная методика (пищевые/кормовые)');
        } else {
            reasons.push('✓ Цель использования соответствует');
        }
        
        const indicatorMatch = method.indicators.some(ind => 
            ind === indicatorName || 
            ind.toLowerCase() === indicatorName.toLowerCase()
        );
        
        if (!indicatorMatch) {
            applicable = false;
            reasons.push('❌ Методика не предназначена для этого показателя');
        } else {
            reasons.push('✓ Показатель соответствует');
        }
        
        if (!method.applicableCultures.includes('all') && 
            !method.applicableCultures.includes(culture) && 
            !method.applicableCultures.includes(cultureGroup)) {
            applicable = false;
            reasons.push('❌ Культура не входит в область применения');
        } else {
            reasons.push('✓ Культура входит в область применения');
        }
        
        return { applicable, reasons };
    }
    
    let searchTimeout;
    function updateResults() {
        if (searchTimeout) clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            performUpdate();
        }, 300);
    }
    
    function performUpdate() {
        const culture = elements.culture ? elements.culture.value : '';
        const purpose = elements.purpose ? elements.purpose.value : '';
        
        if (!culture || !purpose) {
            if (elements.noSelection) elements.noSelection.classList.remove('hidden');
            if (elements.result) elements.result.classList.add('hidden');
            return;
        }
        
        if (elements.noSelection) elements.noSelection.classList.add('hidden');
        if (elements.result) elements.result.classList.remove('hidden');
        
        const cultureGroup = getCultureGroup(culture);
        const analysisMode = elements.analysisMode ? elements.analysisMode.value : 'all';
        const searchTerm = elements.searchBox ? elements.searchBox.value.toLowerCase().trim() : '';
        
        if (elements.clearSearch) {
            elements.clearSearch.style.display = searchTerm ? 'block' : 'none';
        }
        
        const activeCategories = getActiveCategories();
        const activePesticideSubcats = getActivePesticideSubcats();
        
        let indicatorsData = [];
        let stats = { total: 0, applicable: 0, nonApplicable: 0 };
        
        for (const [name, indicator] of Object.entries(window.indicators)) {
            if (!activeCategories[indicator.category]) continue;
            
            const limit = getLimit(indicator, culture, purpose, cultureGroup);
            if (limit === 'Не нормируется') continue;
            
            if (indicator.category === 'пестициды') {
                const subcategory = getPesticideSubcategory(indicator);
                if (!activePesticideSubcats[subcategory]) continue;
            }
            
            const methodologies = [];
            
            for (const method of window.methodologiesDatabase) {
                const indicatorMatch = method.indicators.some(ind => 
                    ind === name || 
                    ind.toLowerCase() === name.toLowerCase()
                );
                
                if (!indicatorMatch) continue;
                
                const applicability = checkApplicability(method, name, culture, purpose, cultureGroup);
                
                if (searchTerm) {
                    const searchFields = [
                        method.code,
                        method.name,
                        indicator.displayName,
                        method.notes || '',
                        name
                    ].join(' ').toLowerCase();
                    
                    if (!searchFields.includes(searchTerm)) continue;
                }
                
                if (analysisMode === 'applicable' && !applicability.applicable) continue;
                if (analysisMode === 'non-applicable' && applicability.applicable) continue;
                
                methodologies.push({ ...method, applicability });
                stats.total++;
                if (applicability.applicable) stats.applicable++;
                else stats.nonApplicable++;
            }
            
            if (methodologies.length > 0 || analysisMode === 'violations') {
                indicatorsData.push({
                    name,
                    displayName: indicator.displayName,
                    category: indicator.category,
                    limit,
                    methodologies,
                    pesticideGroup: indicator.pesticideGroup,
                    pesticideSubgroup: indicator.pesticideSubgroup
                });
            }
        }
        
        const grouped = {};
        for (const item of indicatorsData) {
            if (!grouped[item.category]) grouped[item.category] = {};
            
            if (item.category === 'пестициды') {
                const subcategory = getPesticideSubcategory(item);
                if (!grouped[item.category][subcategory]) grouped[item.category][subcategory] = [];
                grouped[item.category][subcategory].push(item);
            } else {
                if (!grouped[item.category]['all']) grouped[item.category]['all'] = [];
                grouped[item.category]['all'].push(item);
            }
        }
        
        const cultureName = culture.charAt(0).toUpperCase() + culture.slice(1);
        const purposeText = purpose === 'пищевые' ? '🍞 Пищевые цели' : '🐄 Кормовые цели';
        if (elements.resultsTitle) elements.resultsTitle.innerHTML = `<i class="fas fa-chart-bar"></i> ${cultureName} - ${purposeText}`;
        if (elements.resultsMeta) elements.resultsMeta.innerHTML = `<i class="fas fa-chart-line"></i> Найдено: ${indicatorsData.length} показателей, ${stats.total} методик`;
        
        let html = `
            <div class="summary-stats">
                <div class="stat-item">
                    <div class="stat-value">${indicatorsData.length}</div>
                    <div class="stat-label">Показателей безопасности</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${stats.total}</div>
                    <div class="stat-label">Всего методик</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value" style="color: #2b7a4b;">${stats.applicable}</div>
                    <div class="stat-label">Применимые методики</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value" style="color: #c93a3a;">${stats.nonApplicable}</div>
                    <div class="stat-label">Неприменимые методики</div>
                </div>
            </div>
        `;
        
        function escapeHtml(text) {
            if (!text) return '';
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
        
        function getCategoryClass(category) {
            const lowerCat = category.toLowerCase();
            if (lowerCat.includes('токсич')) return 'category-toxic';
            if (lowerCat.includes('микотоксин')) return 'category-mycotoxin';
            if (lowerCat.includes('пестицид')) return 'category-pesticide';
            if (lowerCat.includes('радионуклид')) return 'category-radionuclide';
            return 'category-other';
        }
        
        // ========== ОСНОВНОЕ ИСПРАВЛЕНИЕ: Добавляем отображение группы и подгруппы пестицидов ==========
        function renderIndicators(items) {
            let sectionHtml = '';
            for (const item of items) {
                const categoryClass = getCategoryClass(item.category);
                const displayCategory = categoryDisplayNames[item.category] || item.category;
                
                // Формируем HTML для отображения группы и подгруппы пестицида
                let pesticideInfoHtml = '';
                if (item.category === 'пестициды') {
                    const groupDisplay = getPesticideGroupDisplay(item.pesticideGroup);
                    const subgroupDisplay = item.pesticideSubgroup || '—';
                    
                    pesticideInfoHtml = `
                        <div style="background: #f8faf8; border-radius: 12px; padding: 8px 12px; margin: 10px 0; font-size: 0.75rem; border: 1px solid #e2ede5;">
                            <div style="display: flex; flex-wrap: wrap; gap: 12px;">
                                <div>
                                    <i class="fas fa-tag" style="color: #2b7a4b; width: 16px;"></i>
                                    <strong style="color: #1e3a2f;">Группа:</strong> 
                                    <span style="color: #2b7a4b;">${escapeHtml(groupDisplay)}</span>
                                </div>
                                <div>
                                    <i class="fas fa-layer-group" style="color: #5e7c66; width: 16px;"></i>
                                    <strong style="color: #1e3a2f;">Подгруппа:</strong> 
                                    <span style="color: #5e7c66;">${escapeHtml(subgroupDisplay)}</span>
                                </div>
                            </div>
                        </div>
                    `;
                }
                
                sectionHtml += `
                    <div class="indicator-card">
                        <div class="indicator-header">
                            <span class="indicator-name">${escapeHtml(item.displayName)}</span>
                            <span class="indicator-limit">${escapeHtml(item.limit)}</span>
                        </div>
                        <span class="indicator-category ${categoryClass}">${escapeHtml(displayCategory)}</span>
                        ${pesticideInfoHtml}
                `;
                
                if (item.methodologies.length > 0) {
                    sectionHtml += `<div class="methodologies-list">
                        <div class="methodologies-title">Методики испытаний:</div>
                        <div class="methodology-cards">
                    `;
                    
                    for (const method of item.methodologies) {
                        const purposeClass = method.purpose === 'пищевые' ? 'purpose-food' : 
                                            method.purpose === 'кормовые' ? 'purpose-feed' : 'purpose-both';
                        const purposeText = method.purpose === 'пищевые' ? 'пищевые' : 
                                           method.purpose === 'кормовые' ? 'кормовые' : 'общие';
                        
                        sectionHtml += `
                            <div class="methodology-card ${method.applicability.applicable ? 'applicable' : 'not-applicable'}">
                                <div class="methodology-code">
                                    <i class="fas fa-book"></i> ${escapeHtml(method.code)}
                                </div>
                                <div class="methodology-name">${escapeHtml(method.name)}</div>
                                <span class="methodology-purpose ${purposeClass}">${purposeText}</span>
                                <div class="methodology-applicability">
                                    <span class="applicability-badge ${method.applicability.applicable ? 'applicable' : 'not-applicable'}">
                                        ${method.applicability.applicable ? '✓ Применима' : '✗ Неприменима'}
                                    </span>
                                </div>
                                <div class="methodology-reasons">
                                    ${method.applicability.reasons.map(r => `<i class="fas ${r.includes('✓') ? 'fa-check' : 'fa-times'}"></i> ${escapeHtml(r)}`).join('<br>')}
                                </div>
                            </div>
                        `;
                    }
                    
                    sectionHtml += `</div></div>`;
                } else if (analysisMode !== 'violations') {
                    sectionHtml += `<div class="methodologies-list">
                        <div class="methodologies-title">Методики не найдены</div>
                        <div class="note"><i class="fas fa-info-circle"></i> Для данного показателя нет подходящих методик</div>
                    </div>`;
                }
                
                sectionHtml += `</div>`;
            }
            return sectionHtml;
        }
        
        const categoryOrder = categoriesList;
        
        for (const category of categoryOrder) {
            const subcategories = grouped[category];
            if (!subcategories || Object.keys(subcategories).length === 0) continue;
            
            const displayCategory = categoryDisplayNames[category] || category;
            const iconClass = getCategoryIcon(category);
            
            html += `
                <div class="category-section">
                    <div class="category-header">
                        <h3><i class="fas ${iconClass}"></i> ${displayCategory}</h3>
                        <span class="category-badge">${Object.values(subcategories).flat().length} показателей</span>
                    </div>
            `;
            
            if (category === 'пестициды') {
                const subcategoryOrder = pesticideSubcategoriesList;
                for (const subName of subcategoryOrder) {
                    if (subcategories[subName] && subcategories[subName].length > 0) {
                        const subIconClass = {
                            'Хлорорганические пестициды': 'fa-atom',
                            'Фосфорорганические пестициды': 'fa-biohazard',
                            'Пиретроиды': 'fa-bug',
                            'Ртутьорганические пестициды': 'fa-skull',
                            'Гербициды': 'fa-leaf',
                            'Фунгициды': 'fa-spray-can',
                            'Инсектициды': 'fa-bug',
                            'Карбаматы': 'fa-flask',
                            'Неоникотиноиды': 'fa-bolt',
                            'Авермектины': 'fa-bacteria',
                            'Прочие пестициды': 'fa-question'
                        }[subName] || 'fa-layer-group';
                        
                        html += `
                            <div class="subcategory-section">
                                <div class="subcategory-header">
                                    <h4><i class="fas ${subIconClass}"></i> ${subName}</h4>
                                    <span class="subcategory-badge">${subcategories[subName].length}</span>
                                </div>
                                <div class="indicators-grid">
                                    ${renderIndicators(subcategories[subName])}
                                </div>
                            </div>
                        `;
                    }
                }
            } else {
                html += `<div class="indicators-grid">${renderIndicators(subcategories['all'] || [])}</div>`;
            }
            
            html += `</div>`;
        }
        
        if (indicatorsData.length === 0) {
            html = `
                <div class="empty-state">
                    <div class="empty-state-icon">
                        <i class="fas fa-search"></i>
                    </div>
                    <h3>Ничего не найдено</h3>
                    <p>Попробуйте изменить параметры поиска или фильтры</p>
                </div>
            `;
        }
        
        if (analysisMode === 'violations') {
            html += `
                <div class="note warning-note">
                    <i class="fas fa-exclamation-triangle"></i>
                    <strong>Типичные нарушения в протоколах:</strong>
                    <ul style="margin-top: 10px; margin-left: 20px;">
                        <li>Использование кормовых методик для пищевой продукции</li>
                        <li>Использование пищевых методик для кормовой продукции</li>
                        <li>Применение методик не по назначению культуры</li>
                        <li>Отсутствие в протоколе обязательных методик</li>
                    </ul>
                </div>
            `;
        }
        
        html += `
            <div class="note info-note">
                <i class="fas fa-info-circle"></i>
                <strong>Как использовать анализатор:</strong><br>
                1. Выберите культуру и цель использования из протокола<br>
                2. Проверьте, указана ли в протоколе одна из <strong>применимых</strong> методик<br>
                3. Если указана <strong>неприменимая</strong> методика - это нарушение<br>
                4. Обратите внимание на вспомогательные методики (отбор проб, примеси)
            </div>
        `;
        
        if (elements.resultContent) elements.resultContent.innerHTML = html;
    }
    
    if (elements.culture) elements.culture.addEventListener('change', updateResults);
    if (elements.purpose) elements.purpose.addEventListener('change', updateResults);
    if (elements.analysisMode) elements.analysisMode.addEventListener('change', updateResults);
    if (elements.searchBox) elements.searchBox.addEventListener('input', updateResults);
    
    document.addEventListener('change', function(e) {
        if (e.target && e.target.type === 'checkbox') {
            if (e.target.id && e.target.id.startsWith('filter_')) {
                togglePesticideSubfilters();
                updateResults();
            } else if (e.target.id && e.target.id.startsWith('subfilter_')) {
                updateResults();
            }
        }
    });
    
    togglePesticideSubfilters();
    console.log("Анализатор загружен (версия 6.0, централизованная структура)");
    console.log("Найденные категории в данных:", categoriesList);
    console.log("Подкатегории пестицидов из данных:", pesticideSubcategoriesList);
    updateResults();
});