/**
 * 创建订单模块
 * 独立的命名空间，避免全局污染
 */

(function() {
    'use strict';
    
    // ===== 模块状态变量 =====
    let shippersList = [];
    let selectedLengthsModal = [];
    let selectedTypesModal = [];
    let selectedMoreRequirementsModal = [];
    let selectedRemarkChips = [];
    let selectedLoadDate = 'today';
    let selectedLoadPeriod = null;
    let selectedLoadStartTime = null;
    let selectedLoadEndTime = null;
    let isLoadAnytime = false;
    
    const MAX_VEHICLE_SELECTIONS = 3;
    const POPULAR_LENGTHS = ['13', '17.5'];
    const POPULAR_TYPES = ['平板', '高栏'];
    
    // ===== 创建全局命名空间 =====
    window.CreateOrder = {
        // 生命周期方法
        init: init,
        destroy: destroy,
        
        // 公开的方法（供 HTML onclick 调用）
        handleSmartParse: handleSmartParse,
        handleShipperPhoneInput: handleShipperPhoneInput,
        toggleLoadTimeCollapse: toggleLoadTimeCollapse,
        toggleVehicleCollapse: toggleVehicleCollapse,
        toggleRemarkCollapse: toggleRemarkCollapse,
        toggleRemarkChip: toggleRemarkChip,
        updateRemarkPreview: updateRemarkPreview,
        handleSubmitCreateOrder: handleSubmitCreateOrder,
        handleResetCreateOrder: handleResetCreateOrder,
        selectShipper: selectShipper,
        initLoadTimeOptions: initLoadTimeOptions  // 暴露为公开方法
    };
    
    // ===== 初始化函数 =====
    function init() {
        console.log('🚀 创建订单模块初始化...');
        
        // 重置状态变量
        selectedLengthsModal = [];
        selectedTypesModal = [];
        selectedMoreRequirementsModal = [];
        selectedRemarkChips = [];
        selectedLoadDate = 'today';
        selectedLoadPeriod = null;
        selectedLoadStartTime = null;
        selectedLoadEndTime = null;
        isLoadAnytime = false;
        
        // 加载货主列表
        loadShippersList();
        
        // 初始化车长车型选项
        initVehicleOptions();
        
        // 初始化装货时间选项（立即初始化，不等待用户点击）
        setTimeout(() => {
            console.log('🕐 初始化装货时间选项...');
            initLoadTimeOptions();
            
            // 恢复之前保存的表单数据
            restoreFormData();
        }, 100);
        
        // 绑定输入监听
        bindInputListeners();
        
        // 绑定点击外部关闭下拉
        bindOutsideClick();
        
        console.log('✅ 创建订单模块初始化完成');
    }
    
    // ===== 销毁函数 =====
    function destroy() {
        console.log('🧹 创建订单模块清理...');
        
        // 保存表单数据到 sessionStorage
        saveFormData();
        
        // 重置状态变量
        selectedLengthsModal = [];
        selectedTypesModal = [];
        selectedMoreRequirementsModal = [];
        selectedRemarkChips = [];
        selectedLoadDate = 'today';
        selectedLoadPeriod = null;
        selectedLoadStartTime = null;
        selectedLoadEndTime = null;
        isLoadAnytime = false;
        
        // 移除事件监听器
        unbindOutsideClick();
        
        console.log('✅ 创建订单模块清理完成');
    }
    
    // ===== 保存表单数据 =====
    function saveFormData() {
        try {
            const formData = {
                shipperPhone: document.getElementById('shipperPhone')?.value || '',
                origin: document.getElementById('origin')?.value || '',
                destination: document.getElementById('destination')?.value || '',
                cargo: document.getElementById('cargo')?.value || '',
                weight: document.getElementById('weight')?.value || '',
                volume: document.getElementById('volume')?.value || '',
                vehicleLengths: document.getElementById('vehicleLengths')?.value || '',
                vehicleTypes: document.getElementById('vehicleTypes')?.value || '',
                moreRequirements: document.getElementById('moreRequirements')?.value || '',
                loadTime: document.getElementById('loadTime')?.value || '',
                remark: document.getElementById('remark')?.value || '',
                selectedLengthsModal: selectedLengthsModal,
                selectedTypesModal: selectedTypesModal,
                selectedMoreRequirementsModal: selectedMoreRequirementsModal,
                selectedLoadDate: selectedLoadDate,
                selectedLoadStartTime: selectedLoadStartTime,
                selectedLoadEndTime: selectedLoadEndTime
            };
            
            sessionStorage.setItem('createOrderFormData', JSON.stringify(formData));
            console.log('💾 表单数据已保存');
        } catch (error) {
            console.warn('⚠️ 保存表单数据失败:', error);
        }
    }
    
    // ===== 恢复表单数据 =====
    function restoreFormData() {
        try {
            const savedData = sessionStorage.getItem('createOrderFormData');
            if (!savedData) {
                console.log('ℹ️ 没有保存的表单数据');
                return;
            }
            
            const formData = JSON.parse(savedData);
            console.log('📂 恢复表单数据:', formData);
            
            // 恢复基本输入字段
            if (formData.shipperPhone) document.getElementById('shipperPhone').value = formData.shipperPhone;
            if (formData.origin) document.getElementById('origin').value = formData.origin;
            if (formData.destination) document.getElementById('destination').value = formData.destination;
            if (formData.cargo) document.getElementById('cargo').value = formData.cargo;
            if (formData.weight) document.getElementById('weight').value = formData.weight;
            if (formData.volume) document.getElementById('volume').value = formData.volume;
            
            // 恢复车长车型
            if (formData.selectedLengthsModal && formData.selectedLengthsModal.length > 0) {
                selectedLengthsModal = formData.selectedLengthsModal;
                formData.selectedLengthsModal.forEach(value => {
                    const btn = document.querySelector(`#lengthOptionsInline [data-value="${value}"]`);
                    if (btn) btn.classList.add('selected');
                });
            }
            
            if (formData.selectedTypesModal && formData.selectedTypesModal.length > 0) {
                selectedTypesModal = formData.selectedTypesModal;
                formData.selectedTypesModal.forEach(value => {
                    const btn = document.querySelector(`#typeOptionsInline [data-value="${value}"]`);
                    if (btn) btn.classList.add('selected');
                });
            }
            
            if (formData.selectedMoreRequirementsModal && formData.selectedMoreRequirementsModal.length > 0) {
                selectedMoreRequirementsModal = formData.selectedMoreRequirementsModal;
                formData.selectedMoreRequirementsModal.forEach(value => {
                    const btn = document.querySelector(`#moreRequirementsInline [data-value="${value}"]`);
                    if (btn) btn.classList.add('selected');
                });
            }
            
            updateVehicleDisplayInline();
            
            // 恢复装货时间
            if (formData.selectedLoadDate) {
                selectedLoadDate = formData.selectedLoadDate;
                const dateBtn = document.querySelector(`#dateOptions [data-value="${formData.selectedLoadDate}"]`);
                if (dateBtn) {
                    document.querySelectorAll('#dateOptions .vehicle-option-btn').forEach(b => b.classList.remove('selected'));
                    dateBtn.classList.add('selected');
                }
            }
            
            if (formData.selectedLoadStartTime) {
                selectedLoadStartTime = formData.selectedLoadStartTime;
            }
            
            if (formData.selectedLoadEndTime) {
                selectedLoadEndTime = formData.selectedLoadEndTime;
            }
            
            updateLoadTimeSelection();
            updateLoadTimeDisplay();
            
            // 恢复备注
            if (formData.remark) {
                const textarea = document.getElementById('remarkTextarea');
                if (textarea) {
                    textarea.value = formData.remark;
                    updateRemarkPreview();
                }
            }
            
            // 触发表单验证
            validateCreateOrderForm();
            
            console.log('✅ 表单数据恢复完成');
        } catch (error) {
            console.warn('⚠️ 恢复表单数据失败:', error);
        }
    }
    
    // ===== 加载货主列表 =====
    function loadShippersList() {
        if (window.dashboardData && window.dashboardData.shippers) {
            shippersList = window.dashboardData.shippers;
            console.log('✅ 已加载货主列表:', shippersList.length, '个');
        }
    }
    
    // ===== 初始化车长车型选项 =====
    function initVehicleOptions() {
        const lengthsContainer = document.getElementById('lengthOptionsInline');
        const typesContainer = document.getElementById('typeOptionsInline');
        const moreReqsContainer = document.getElementById('moreRequirementsInline');
        
        if (!lengthsContainer || !typesContainer || !moreReqsContainer) {
            console.warn('⚠️ 车长车型容器未找到');
            return;
        }
        
        // 清空容器
        lengthsContainer.innerHTML = '';
        typesContainer.innerHTML = '';
        moreReqsContainer.innerHTML = '';
        
        // 生成车长选项
        const lengths = ['13', '17.5', '9.6', '4.2', '6.8', '5', '6.2', '7.7', '8.2', '8.7', '11.7', '12.5', '13.7', '15', '16'];
        lengths.forEach(v => {
            const btn = document.createElement('button');
            btn.className = 'vehicle-option-btn';
            btn.dataset.value = v;
            btn.textContent = v;
            btn.onclick = function() { selectVehicleLengthInline(this); };
            lengthsContainer.appendChild(btn);
        });
        
        // 生成车型选项
        const types = ['平板', '高栏', '厢式', '高低板', '冷藏', '飞翼车', '自卸', '集装箱', '爬梯车', '厢式保温', '棉被车'];
        types.forEach(v => {
            const btn = document.createElement('button');
            btn.className = 'vehicle-option-btn';
            btn.dataset.value = v;
            btn.textContent = v;
            btn.onclick = function() { selectVehicleTypeInline(this); };
            typesContainer.appendChild(btn);
        });
        
        // 生成更多要求选项
        const moreReqs = ['需棉被', '宽体车', '带尾板', '盖篷布', '立柱可拆', '需枕木', '边栏可开', '需绑带', '随车吊'];
        moreReqs.forEach(v => {
            const btn = document.createElement('button');
            btn.className = 'vehicle-option-btn';
            btn.dataset.value = v;
            btn.textContent = v;
            btn.onclick = function() { selectMoreRequirementInline(this); };
            moreReqsContainer.appendChild(btn);
        });
    }
    
    // ===== 绑定输入监听 =====
    function bindInputListeners() {
        const inputIds = ['shipperPhone', 'origin', 'destination', 'cargo', 'weight', 'volume'];
        inputIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('input', validateCreateOrderForm);
            }
        });
    }
    
    // ===== 点击外部关闭下拉 =====
    let outsideClickHandler = null;
    
    function bindOutsideClick() {
        outsideClickHandler = function(e) {
            const dropdown = document.getElementById('shipperPhoneDropdown');
            const input = document.getElementById('shipperPhone');
            if (dropdown && input && e.target !== input && !dropdown.contains(e.target)) {
                dropdown.style.display = 'none';
            }
        };
        document.addEventListener('click', outsideClickHandler);
    }
    
    function unbindOutsideClick() {
        if (outsideClickHandler) {
            document.removeEventListener('click', outsideClickHandler);
            outsideClickHandler = null;
        }
    }
    
    // ===== 智能解析 =====
    function handleSmartParse() {
        const text = document.getElementById('smartParseInput').value.trim();
        if (!text) {
            alert('请输入订单信息');
            return;
        }
        
        // 解析手机号
        const phoneMatch = text.match(/1[3-9]\d{9}/);
        if (phoneMatch) {
            document.getElementById('shipperPhone').value = phoneMatch[0];
        }
        
        // 解析起点终点
        let originMatch = text.match(/(?:从|起点[:：]?\s*)([^\s到至→\-,，]{2,10})(?:到|至|→|\-)/);
        let destMatch = text.match(/(?:到|至|→|\-|终点[:：]?\s*)([^\s,，。]{2,10})/);
        
        if (!originMatch) {
            originMatch = text.match(/起点[:：]\s*([^\s,，。]{2,10})/);
        }
        if (!destMatch) {
            destMatch = text.match(/终点[:：]\s*([^\s,，。]{2,10})/);
        }
        
        if (originMatch) {
            document.getElementById('origin').value = originMatch[1].trim();
        }
        if (destMatch) {
            document.getElementById('destination').value = destMatch[1].trim();
        }
        
        // 解析货物
        const cargoMatch = text.match(/(?:货物|货品|品名)[:：]?\s*([^\s,，。]{2,20})/);
        if (cargoMatch) {
            document.getElementById('cargo').value = cargoMatch[1].trim();
        } else {
            const commonCargo = ['钢材', '煤炭', '水泥', '沙子', '石子', '木材', '家具', '电器', '食品', '服装'];
            for (const cargo of commonCargo) {
                if (text.includes(cargo)) {
                    document.getElementById('cargo').value = cargo;
                    break;
                }
            }
        }
        
        // 解析重量
        const weightMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:吨|t|T|ton)/i);
        if (weightMatch) {
            document.getElementById('weight').value = weightMatch[1] + '吨';
        }
        
        // 解析体积
        const volumeMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:方|立方|m³|m3)/i);
        if (volumeMatch) {
            document.getElementById('volume').value = volumeMatch[1] + '方';
        }
        
        // 解析车长
        const carLengthMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:米|m|M)(?:车)?/);
        if (carLengthMatch) {
            selectedLengthsModal = [carLengthMatch[1]];
            selectedTypesModal = ['高栏'];
            updateVehicleDisplayInline();
        }
        
        alert('解析完成！请检查并补充信息');
        validateCreateOrderForm();
    }
    
    // ===== 货主手机号输入处理 =====
    function handleShipperPhoneInput(event) {
        const input = event.target.value.trim();
        const dropdown = document.getElementById('shipperPhoneDropdown');
        
        if (!input || input.length < 3) {
            dropdown.style.display = 'none';
            return;
        }
        
        // 过滤匹配的货主
        const matches = shippersList.filter(s => s.phone.startsWith(input));
        
        if (matches.length === 0) {
            dropdown.style.display = 'none';
            return;
        }
        
        // 显示下拉列表
        dropdown.innerHTML = matches.map(s => `
            <div class="shipper-dropdown-item" onclick="CreateOrder.selectShipper('${s.phone}')">
                <div class="shipper-name">${s.phone}</div>
                ${s.name ? `<div class="shipper-phone">${s.name}</div>` : ''}
                <div class="shipper-phone">订单数: ${s.orderCount || 0}</div>
            </div>
        `).join('');
        
        dropdown.style.display = 'block';
    }
    
    // ===== 选择货主 =====
    function selectShipper(phone) {
        document.getElementById('shipperPhone').value = phone;
        document.getElementById('shipperPhoneDropdown').style.display = 'none';
        validateCreateOrderForm();
    }
    
    // ===== 车长车型选择 =====
    function toggleVehicleCollapse() {
        const collapse = document.getElementById('vehicleCollapse');
        const arrow = document.getElementById('vehicleArrow');
        const isOpen = collapse.classList.contains('open');
        
        if (isOpen) {
            collapse.classList.remove('open');
            arrow.style.transform = 'rotate(0deg)';
        } else {
            collapse.classList.add('open');
            arrow.style.transform = 'rotate(180deg)';
        }
    }
    
    function selectVehicleLengthInline(btn) {
        const value = btn.dataset.value;
        
        if (btn.classList.contains('selected')) {
            btn.classList.remove('selected');
            selectedLengthsModal = selectedLengthsModal.filter(v => v !== value);
        } else {
            if (selectedLengthsModal.length >= MAX_VEHICLE_SELECTIONS) {
                alert(`最多只能选择${MAX_VEHICLE_SELECTIONS}项车长`);
                return;
            }
            btn.classList.add('selected');
            selectedLengthsModal.push(value);
        }
        
        updateVehicleDisplayInline();
    }
    
    function selectVehicleTypeInline(btn) {
        const value = btn.dataset.value;
        
        if (btn.classList.contains('selected')) {
            btn.classList.remove('selected');
            selectedTypesModal = selectedTypesModal.filter(v => v !== value);
        } else {
            if (selectedTypesModal.length >= MAX_VEHICLE_SELECTIONS) {
                alert(`最多只能选择${MAX_VEHICLE_SELECTIONS}项车型`);
                return;
            }
            btn.classList.add('selected');
            selectedTypesModal.push(value);
        }
        
        updateVehicleDisplayInline();
    }
    
    function selectMoreRequirementInline(btn) {
        const value = btn.dataset.value;
        
        if (btn.classList.contains('selected')) {
            btn.classList.remove('selected');
            selectedMoreRequirementsModal = selectedMoreRequirementsModal.filter(v => v !== value);
        } else {
            btn.classList.add('selected');
            selectedMoreRequirementsModal.push(value);
        }
        
        updateVehicleDisplayInline();
    }
    
    function updateVehicleDisplayInline() {
        const summary = document.getElementById('vehicleSummary');
        
        // 保存到隐藏字段
        document.getElementById('vehicleLengths').value = selectedLengthsModal.join(',');
        document.getElementById('vehicleTypes').value = selectedTypesModal.join(',');
        document.getElementById('moreRequirements').value = selectedMoreRequirementsModal.join(',');
        
        // 更新显示
        if (selectedLengthsModal.length > 0 || selectedTypesModal.length > 0) {
            const lengthsText = selectedLengthsModal.map(v => v + '米').join('、');
            const typesText = selectedTypesModal.join('、');
            let displayText = '';
            
            if (lengthsText) displayText += lengthsText;
            if (typesText) displayText += (displayText ? ' / ' : '') + typesText;
            
            if (selectedMoreRequirementsModal.length > 0) {
                const moreReqsText = selectedMoreRequirementsModal.join('、');
                displayText += ' / ' + moreReqsText;
            }
            
            summary.textContent = displayText;
            summary.style.color = '#333';
        } else {
            summary.textContent = '点击选择车长车型';
            summary.style.color = '#999';
        }
        
        validateCreateOrderForm();
    }
    
    // ===== 装货时间选择 =====
    function toggleLoadTimeCollapse() {
        const collapse = document.getElementById('loadTimeCollapse');
        const arrow = document.getElementById('loadTimeArrow');
        const isOpen = collapse.classList.contains('open');
        
        if (isOpen) {
            collapse.classList.remove('open');
            arrow.style.transform = 'rotate(0deg)';
        } else {
            collapse.classList.add('open');
            arrow.style.transform = 'rotate(180deg)';
            
            // 首次打开时初始化
            const dateOptions = document.getElementById('dateOptions');
            if (dateOptions && !dateOptions.hasChildNodes()) {
                initLoadTimeOptions();
            }
        }
    }
    
    function initLoadTimeOptions() {
        // 生成日期选项
        const dateContainer = document.getElementById('dateOptions');
        if (!dateContainer) return;
        if (dateContainer.dataset.inited === '1') return;
        
        dateContainer.innerHTML = '';
        dateContainer.dataset.inited = '1';
        
        const today = new Date();
        const dates = [
            { value: 'today', label: '今天' },
            { value: 'tomorrow', label: '明天' },
            { value: 'dayAfter', label: '后天' }
        ];
        
        // 添加后面4天
        for (let i = 3; i < 7; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            const dateStr = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            dates.push({ value: dateStr, label: dateStr });
        }
        
        dates.forEach(d => {
            const btn = document.createElement('button');
            btn.className = 'vehicle-option-btn';
            btn.dataset.value = d.value;
            btn.textContent = d.label;
            btn.style.cssText = 'min-height:36px; min-width:65px; flex-shrink:0; font-size:13px;';
            btn.onclick = function() { selectLoadDate(this); };
            if (d.value === 'today') btn.classList.add('selected');
            dateContainer.appendChild(btn);
        });
        
        // 生成时段快捷按钮
        const periodContainer = document.getElementById('periodOptions');
        if (periodContainer) {
            periodContainer.innerHTML = '';
            periodContainer.dataset.inited = '1';
            
            const periods = [
                { value: 'morning', label: '上午', start: '06:00', end: '12:00' },
                { value: 'afternoon', label: '下午', start: '12:00', end: '18:00' },
                { value: 'evening', label: '晚上', start: '18:00', end: '24:00' },
                { value: 'allday', label: '全天', start: '00:00', end: '24:00' }
            ];
            
            periods.forEach(p => {
                const btn = document.createElement('button');
                btn.className = 'vehicle-option-btn';
                btn.dataset.value = p.value;
                btn.dataset.start = p.start;
                btn.dataset.end = p.end;
                btn.textContent = p.label;
                btn.style.cssText = 'min-height:36px; min-width:60px; flex-shrink:0; font-size:13px;';
                btn.onclick = function() { selectLoadPeriod(this); };
                periodContainer.appendChild(btn);
            });
        }
        
        // 生成最早装货时间选项
        const startTimeContainer = document.getElementById('startTimeOptions');
        if (startTimeContainer) {
            startTimeContainer.innerHTML = '';
            startTimeContainer.dataset.inited = '1';
            
            for (let i = 0; i <= 23; i++) {
                const time = `${String(i).padStart(2, '0')}:00`;
                const btn = document.createElement('button');
                btn.className = 'vehicle-option-btn';
                btn.dataset.time = time;
                btn.dataset.col = 'start';
                btn.textContent = time;
                btn.style.cssText = 'min-height:40px; min-width:70px; flex-shrink:0;';
                btn.onclick = function() { selectLoadTime(this); };
                startTimeContainer.appendChild(btn);
            }
        }
        
        // 生成最晚装货时间选项
        const endTimeContainer = document.getElementById('endTimeOptions');
        if (endTimeContainer) {
            endTimeContainer.innerHTML = '';
            endTimeContainer.dataset.inited = '1';
            
            for (let i = 1; i <= 24; i++) {
                const time = `${String(i).padStart(2, '0')}:00`;
                const btn = document.createElement('button');
                btn.className = 'vehicle-option-btn';
                btn.dataset.time = time;
                btn.dataset.col = 'end';
                btn.textContent = time;
                btn.style.cssText = 'min-height:40px; min-width:70px; flex-shrink:0;';
                btn.onclick = function() { selectLoadTime(this); };
                endTimeContainer.appendChild(btn);
            }
        }
        
        // 默认选择今天，时间为当前时间往后1小时
        const now = new Date();
        const currentHour = now.getHours();
        selectedLoadStartTime = `${String(currentHour).padStart(2, '0')}:00`;
        selectedLoadEndTime = `${String(Math.min(currentHour + 1, 24)).padStart(2, '0')}:00`;
        updateLoadTimeSelection();
        updateLoadTimeDisplay();
    }
    
    function selectLoadDate(btn) {
        const value = btn.dataset.value;
        selectedLoadDate = value;
        
        // 更新选中状态
        document.querySelectorAll('#dateOptions .vehicle-option-btn').forEach(b => {
            b.classList.remove('selected');
        });
        btn.classList.add('selected');
        
        updateLoadTimeDisplay();
    }
    
    function selectLoadPeriod(btn) {
        const value = btn.dataset.value;
        const startTime = btn.dataset.start;
        const endTime = btn.dataset.end;
        
        selectedLoadPeriod = value;
        
        // 更新时段按钮选中状态
        document.querySelectorAll('#periodOptions .vehicle-option-btn').forEach(b => {
            b.classList.remove('selected');
        });
        btn.classList.add('selected');
        
        // 设置时间
        selectedLoadStartTime = startTime;
        selectedLoadEndTime = endTime;
        
        updateLoadTimeSelection();
        updateLoadTimeDisplay();
    }
    
    function selectLoadTime(btn) {
        const time = btn.dataset.time;
        const col = btn.dataset.col;
        
        if (col === 'start') {
            selectedLoadStartTime = time;
            const startHour = parseInt(time.split(':')[0]);
            const endHour = startHour + 1;
            selectedLoadEndTime = endHour <= 24 ? `${String(endHour).padStart(2, '0')}:00` : '24:00';
        } else {
            selectedLoadEndTime = time;
        }
        
        updateLoadTimeSelection();
        updateLoadTimeDisplay();
    }
    
    function updateLoadTimeSelection() {
        // 更新最早装货时间选中状态
        document.querySelectorAll('#startTimeOptions .vehicle-option-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        if (selectedLoadStartTime) {
            const startBtn = document.querySelector(`#startTimeOptions [data-time="${selectedLoadStartTime}"]`);
            if (startBtn) {
                startBtn.classList.add('selected');
                startBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }
        }
        
        // 更新最晚装货时间选中状态
        document.querySelectorAll('#endTimeOptions .vehicle-option-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        if (selectedLoadEndTime) {
            const endBtn = document.querySelector(`#endTimeOptions [data-time="${selectedLoadEndTime}"]`);
            if (endBtn) {
                endBtn.classList.add('selected');
                endBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }
        }
    }
    
    function updateLoadTimeDisplay() {
        const summary = document.getElementById('loadTimeSummary');
        const hiddenInput = document.getElementById('loadTime');
        
        if (!summary) return;
        
        // 日期文本
        let dateText = '';
        if (selectedLoadDate === 'today') {
            dateText = '今天';
        } else if (selectedLoadDate === 'tomorrow') {
            dateText = '明天';
        } else if (selectedLoadDate === 'dayAfter') {
            dateText = '后天';
        } else {
            const today = new Date();
            dateText = `${today.getMonth() + 1}月${selectedLoadDate.split('-')[1]}日`;
        }
        
        // 时间文本
        let text = '';
        if (isLoadAnytime) {
            text = `${dateText} 全天都可以`;
        } else if (selectedLoadStartTime && selectedLoadEndTime) {
            text = `${dateText} ${selectedLoadStartTime}-${selectedLoadEndTime}`;
        } else {
            text = `${dateText}`;
        }
        
        summary.textContent = text;
        summary.style.color = '#333';
        
        if (hiddenInput) {
            hiddenInput.value = text;
        }
        
        validateCreateOrderForm();
    }
    
    // ===== 备注选择 =====
    function toggleRemarkCollapse() {
        const collapse = document.getElementById('remarkCollapse');
        const arrow = document.getElementById('remarkArrow');
        const isOpen = collapse.classList.contains('open');
        
        if (isOpen) {
            collapse.classList.remove('open');
            arrow.style.transform = 'rotate(0deg)';
        } else {
            collapse.classList.add('open');
            arrow.style.transform = 'rotate(180deg)';
            
            setTimeout(() => {
                document.getElementById('remarkTextarea')?.focus();
            }, 300);
        }
    }
    
    function toggleRemarkChip(btn) {
        const value = btn.dataset.value;
        const textarea = document.getElementById('remarkTextarea');
        
        if (btn.classList.contains('selected')) {
            btn.classList.remove('selected');
            selectedRemarkChips = selectedRemarkChips.filter(v => v !== value);
            
            let text = textarea.value;
            text = text.replace(new RegExp(value + '[,，、\\s]*', 'g'), '');
            text = text.replace(/^[,，、\s]+|[,，、\s]+$/g, '');
            textarea.value = text;
        } else {
            btn.classList.add('selected');
            selectedRemarkChips.push(value);
            
            let text = textarea.value.trim();
            if (text) {
                textarea.value = text + '，' + value;
            } else {
                textarea.value = value;
            }
        }
        
        updateRemarkPreview();
    }
    
    function updateRemarkPreview() {
        const textarea = document.getElementById('remarkTextarea');
        const text = textarea.value.trim();
        const summary = document.getElementById('remarkSummary');
        const hiddenInput = document.getElementById('remark');
        const charCount = document.getElementById('remarkCharCountInline');
        
        charCount.textContent = textarea.value.length;
        
        if (text) {
            summary.textContent = text.length > 30 ? text.substring(0, 30) + '...' : text;
            summary.style.color = '#333';
        } else {
            summary.textContent = '点击填写备注和服务要求';
            summary.style.color = '#999';
        }
        
        hiddenInput.value = text;
        
        // 同步快捷标签的选中状态
        selectedRemarkChips = [];
        document.querySelectorAll('#remarkChipsInline .remark-chip').forEach(btn => {
            const value = btn.dataset.value;
            if (text.includes(value)) {
                btn.classList.add('selected');
                selectedRemarkChips.push(value);
            } else {
                btn.classList.remove('selected');
            }
        });
    }
    
    // ===== 表单校验 =====
    function validateCreateOrderForm() {
        const phone = document.getElementById('shipperPhone')?.value.trim() || '';
        const origin = document.getElementById('origin')?.value.trim() || '';
        const destination = document.getElementById('destination')?.value.trim() || '';
        const cargo = document.getElementById('cargo')?.value.trim() || '';
        const weight = document.getElementById('weight')?.value.trim() || '';
        const volume = document.getElementById('volume')?.value.trim() || '';
        const vehicleLengths = document.getElementById('vehicleLengths')?.value.trim() || '';
        const vehicleTypes = document.getElementById('vehicleTypes')?.value.trim() || '';
        const loadTime = document.getElementById('loadTime')?.value.trim() || '';
        
        const errors = [];
        
        if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
            errors.push('货主手机号');
        }
        if (!origin) errors.push('起点');
        if (!destination) errors.push('终点');
        if (!cargo) errors.push('货物名称');
        if (!weight && !volume) errors.push('重量或体积');
        if (!vehicleLengths || !vehicleTypes) errors.push('车长车型');
        if (!loadTime) errors.push('装货时间');
        
        const isValid = errors.length === 0;
        const btn = document.getElementById('createOrderBtn');
        const warning = document.getElementById('create-order-warning');
        
        if (btn) btn.disabled = !isValid;
        if (warning) warning.style.display = isValid ? 'none' : 'block';
        
        return isValid;
    }
    
    // ===== 提交表单 =====
    async function handleSubmitCreateOrder() {
        if (!validateCreateOrderForm()) return;
        
        const shipperPhone = document.getElementById('shipperPhone').value.trim();
        const origin = document.getElementById('origin').value.trim();
        const destination = document.getElementById('destination').value.trim();
        const cargo = document.getElementById('cargo').value.trim();
        const weight = document.getElementById('weight').value.trim();
        const volume = document.getElementById('volume').value.trim();
        const vehicleLengths = document.getElementById('vehicleLengths').value.split(',');
        const vehicleTypes = document.getElementById('vehicleTypes').value.split(',');
        const moreRequirements = document.getElementById('moreRequirements').value;
        const loadTime = document.getElementById('loadTime').value.trim();
        const remark = document.getElementById('remark').value.trim();
        
        // 组装车长车型文本
        const lengthsText = vehicleLengths.map(v => v + '米').join('、');
        const typesText = vehicleTypes.join('、');
        let vehicleText = `${lengthsText} / ${typesText}`;
        
        if (moreRequirements) {
            const moreReqsText = moreRequirements.split(',').join('、');
            vehicleText += ` / ${moreReqsText}`;
        }
        
        const remarkLines = [
            `货物：${cargo}`,
            weight ? `重量：${weight}` : '',
            volume ? `体积：${volume}` : '',
            `车长车型：${vehicleText}`
        ];
        
        if (remark) {
            remarkLines.push(`备注：${remark}`);
        }
        
        const payload = {
            shipperPhone,
            origin,
            destination,
            vehicle: vehicleText,
            loadTime,
            remark: remarkLines.filter(Boolean).join('\n'),
            createdByPhone: window.currentUser?.phone || ''
        };
        
        const btn = document.getElementById('createOrderBtn');
        btn.disabled = true;
        btn.textContent = '创建中...';
        
        try {
            const res = await fetch('/api/admin/orders/create-draft', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            
            if (res.ok) {
                const result = await res.json();
                alert('草稿创建成功！');
                
                // 清除保存的表单数据
                sessionStorage.removeItem('createOrderFormData');
                
                handleResetCreateOrder();
                
                // 延迟跳转，确保 alert 显示完成
                setTimeout(() => {
                    // 跳转到订单管理页面
                    const ordersMenuItem = Array.from(document.querySelectorAll('.menu-item')).find(el => {
                        const text = el.textContent.trim();
                        return text.includes('订单管理') || text.includes('订单审计');
                    });
                    
                    if (ordersMenuItem && typeof window.nav === 'function') {
                        console.log('🔄 跳转到订单管理页面...');
                        window.nav('orders', ordersMenuItem);
                    } else {
                        console.warn('⚠️ 未找到订单管理菜单项或 nav 函数');
                        console.log('可用菜单项:', Array.from(document.querySelectorAll('.menu-item')).map(el => el.textContent.trim()));
                    }
                    
                    // 重新加载数据
                    if (typeof window.loadAllData === 'function') {
                        window.loadAllData();
                    }
                }, 100);
            } else {
                const error = await res.json();
                alert('创建失败：' + (error.error || '未知错误'));
            }
        } catch (e) {
            console.error('创建失败:', e);
            alert('创建失败，请重试');
        } finally {
            btn.disabled = false;
            btn.textContent = '创建草稿';
        }
    }
    
    // ===== 重置表单 =====
    function handleResetCreateOrder() {
        document.getElementById('smartParseInput').value = '';
        document.getElementById('shipperPhone').value = '';
        document.getElementById('loadTime').value = '';
        document.getElementById('origin').value = '';
        document.getElementById('destination').value = '';
        document.getElementById('cargo').value = '';
        document.getElementById('weight').value = '';
        document.getElementById('volume').value = '';
        
        // 重置车长车型
        document.getElementById('vehicleLengths').value = '';
        document.getElementById('vehicleTypes').value = '';
        document.getElementById('moreRequirements').value = '';
        document.getElementById('vehicleSummary').textContent = '点击选择车长车型';
        document.getElementById('vehicleSummary').style.color = '#999';
        selectedLengthsModal = [];
        selectedTypesModal = [];
        selectedMoreRequirementsModal = [];
        
        // 重置车长车型按钮状态
        document.querySelectorAll('#lengthOptionsInline .vehicle-option-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        document.querySelectorAll('#typeOptionsInline .vehicle-option-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        document.querySelectorAll('#moreRequirementsInline .vehicle-option-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // 关闭车长车型展开区
        const vehicleCollapse = document.getElementById('vehicleCollapse');
        const vehicleArrow = document.getElementById('vehicleArrow');
        if (vehicleCollapse) vehicleCollapse.classList.remove('open');
        if (vehicleArrow) vehicleArrow.style.transform = 'rotate(0deg)';
        
        // 重置备注
        document.getElementById('remark').value = '';
        document.getElementById('remarkTextarea').value = '';
        document.getElementById('remarkSummary').textContent = '点击填写备注和服务要求';
        document.getElementById('remarkSummary').style.color = '#999';
        document.getElementById('remarkCharCountInline').textContent = '0';
        selectedRemarkChips = [];
        
        // 重置备注快捷标签
        document.querySelectorAll('#remarkChipsInline .remark-chip').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // 关闭备注展开区
        const remarkCollapse = document.getElementById('remarkCollapse');
        const remarkArrow = document.getElementById('remarkArrow');
        if (remarkCollapse) remarkCollapse.classList.remove('open');
        if (remarkArrow) remarkArrow.style.transform = 'rotate(0deg)';
        
        // 重置装货时间显示
        const loadTimeSummary = document.getElementById('loadTimeSummary');
        if (loadTimeSummary) {
            loadTimeSummary.textContent = '点击选择装货时间';
            loadTimeSummary.style.color = '#999';
        }
        
        // 重置装货时间状态
        selectedLoadDate = 'today';
        selectedLoadStartTime = null;
        selectedLoadEndTime = null;
        
        // 清除保存的表单数据
        sessionStorage.removeItem('createOrderFormData');
        console.log('🗑️ 已清除保存的表单数据');
        
        validateCreateOrderForm();
    }
    
})();

