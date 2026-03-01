// 调度员详情抽屉功能
// 在 admin.html 的 </body> 前添加: <script src="dispatcher-drawer.js"></script>

// 查看调度员详情
window.viewDispatcherDetail = function(phone) {
    if (!phone || phone === '-') return;
    
    console.log('🔍 查看调度员详情:', phone);
    
    // 1. 获取调度员信息
    const data = window.dashboardData || (typeof dashboardData !== 'undefined' ? dashboardData : null);
    const dispatcher = data?.dispatchers?.find(d => d.phone === phone);
    if (!dispatcher) {
        alert('未找到该调度员信息');
        return;
    }
    
    console.log('📦 调度员信息:', dispatcher);
    
    // 2. 获取调度员备注名
    let displayName = dispatcher.name || dispatcher.nickname || '';
    if (displayName === phone) {
        displayName = '';
    }
    
    // 3. 获取该调度员的货主和推荐人
    const dispatcherShippers = data?.shippers?.filter(s => s.dispatcherPhone === phone) || [];
    const dispatcherDrivers = data?.drivers?.filter(d => d.dispatcherPhone === phone) || [];
    
    console.log('📋 调度员货主:', dispatcherShippers.length, '个');
    console.log('📋 调度员推荐人:', dispatcherDrivers.length, '个');
    
    // 4. 计算统计数据
    const totalShippers = dispatcherShippers.length;
    const totalDrivers = dispatcherDrivers.length;
    const totalOrders = dispatcher.monthOrderCount || 0;
    const totalRevenue = dispatcher.monthRevenue || 0;
    
    // 5. 构建调度员信息卡片
    const avatar = dispatcher.avatar || dispatcher.wxAvatar || '';
    const avatarHtml = window.getAvatarHtml ? window.getAvatarHtml(avatar, displayName, phone) : `<div class="user-avatar-placeholder">${displayName ? displayName.charAt(0) : phone.slice(-4)}</div>`;
    
    // 6. 构建抽屉内容
    const drawerContent = `
        <!-- 轻头部 -->
        <div style="background: #f8f9fa; padding: 24px; border-bottom: 1px solid #e8e8e8;">
            <div style="display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px;">
                <!-- 左侧：头像 + 信息 -->
                <div style="display: flex; align-items: center; gap: 16px; flex: 1;">
                    <div style="flex-shrink: 0;">
                        ${avatarHtml.replace(/class="user-avatar/g, 'class="user-avatar" style="border: 2px solid #e0e0e0;')}
                    </div>
                    <div style="flex: 1;">
                        <!-- 备注名称 -->
                        <div id="dispatcherNameDisplay" style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                            <span onclick="showDispatcherNameEditor('${phone}', '${(displayName || '').replace(/'/g, "\\'")}', event)" 
                                  style="font-size: 18px; font-weight: 600; color: ${displayName ? '#1a1a1a' : '#999'}; cursor: pointer; padding: 4px 8px; margin: -4px -8px; border-radius: 4px; transition: all 0.2s;"
                                  onmouseover="this.style.background='#e8e8e8'"
                                  onmouseout="this.style.background='transparent'"
                                  title="点击编辑备注">
                                ${displayName || '未备注'}
                            </span>
                            <span onclick="showDispatcherNameEditor('${phone}', '${(displayName || '').replace(/'/g, "\\'")}', event)" 
                                  style="cursor: pointer; color: #999; font-size: 14px; padding: 2px 6px; border-radius: 4px; transition: all 0.2s;"
                                  onmouseover="this.style.background='#e8e8e8'; this.style.color='#666'"
                                  onmouseout="this.style.background='transparent'; this.style.color='#999'"
                                  title="编辑备注">
                                ✏️
                            </span>
                        </div>
                        <!-- 编辑模式（默认隐藏） -->
                        <div id="dispatcherNameEditor" style="display: none; margin-bottom: 6px;">
                            <div style="display: flex; gap: 8px; align-items: center;">
                                <input type="text" 
                                       id="dispatcherNameInput" 
                                       value="${displayName || ''}" 
                                       placeholder="输入备注名称"
                                       style="flex: 1; font-size: 16px; padding: 6px 12px; border: 2px solid #722ed1; border-radius: 6px; outline: none;"
                                       onkeydown="handleDispatcherNameInputKey(event, '${phone}');"
                                />
                                <button onclick="saveDispatcherNameInline('${phone}')" 
                                        style="padding: 6px 16px; background: #722ed1; color: #fff; border: none; border-radius: 6px; font-size: 13px; cursor: pointer;">
                                    保存
                                </button>
                                <button onclick="cancelDispatcherNameEdit()" 
                                        style="padding: 6px 16px; background: #fff; color: #666; border: 1px solid #d9d9d9; border-radius: 6px; font-size: 13px; cursor: pointer;">
                                    取消
                                </button>
                            </div>
                        </div>
                        <div style="font-size: 13px; color: #666;">
                            <span onclick="copyToClipboard('${phone}')" 
                                  style="cursor: pointer; padding: 2px 4px; border-radius: 3px; transition: all 0.2s;"
                                  onmouseover="this.style.background='#e8e8e8'"
                                  onmouseout="this.style.background='transparent'"
                                  title="点击复制手机号">
                                ${phone}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- 信息卡片（两列） -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                <div style="background: #fff; padding: 12px; border-radius: 8px; border: 1px solid #e8e8e8;">
                    <div style="font-size: 12px; color: #999; margin-bottom: 4px;">最后活跃</div>
                    <div style="font-size: 14px; color: #333; font-weight: 500;">-</div>
                </div>
                <div style="background: #fff; padding: 12px; border-radius: 8px; border: 1px solid #e8e8e8;">
                    <div style="font-size: 12px; color: #999; margin-bottom: 4px;">入职时间</div>
                    <div style="font-size: 14px; color: #333; font-weight: 500;">-</div>
                </div>
            </div>
        </div>
        
        <!-- 指标卡片（4张小卡） -->
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; padding: 24px; background: #fff;">
            <div style="background: #fafafa; padding: 16px; border-radius: 12px; text-align: center; border: 1px solid #f0f0f0;">
                <div style="font-size: 12px; color: #999; margin-bottom: 8px;">货主数</div>
                <div style="font-size: 28px; font-weight: 600; color: #1a1a1a; line-height: 1;">${totalShippers}</div>
            </div>
            <div style="background: #fafafa; padding: 16px; border-radius: 12px; text-align: center; border: 1px solid #f0f0f0;">
                <div style="font-size: 12px; color: #999; margin-bottom: 8px;">推荐人数</div>
                <div style="font-size: 28px; font-weight: 600; color: #1a1a1a; line-height: 1;">${totalDrivers}</div>
            </div>
            <div style="background: #fafafa; padding: 16px; border-radius: 12px; text-align: center; border: 1px solid #f0f0f0;">
                <div style="font-size: 12px; color: #999; margin-bottom: 8px;">本月单量</div>
                <div style="font-size: 28px; font-weight: 600; color: #1a1a1a; line-height: 1;">${totalOrders}</div>
            </div>
            <div style="background: #fafafa; padding: 16px; border-radius: 12px; text-align: center; border: 1px solid #f0f0f0;">
                <div style="font-size: 12px; color: #999; margin-bottom: 8px;">本月分润</div>
                <div style="font-size: 28px; font-weight: 600; color: #1a1a1a; line-height: 1;">¥${window.formatMoney ? window.formatMoney(totalRevenue) : totalRevenue.toFixed(2)}</div>
            </div>
        </div>
        
        <!-- Tab 切换 -->
        <div class="drawer-tabs">
            <div class="d-tab active" data-tab="shippers" onclick="switchDispatcherTab('${phone}', 'shippers')">
                货主 (${totalShippers})
            </div>
            <div class="d-tab" data-tab="drivers" onclick="switchDispatcherTab('${phone}', 'drivers')">
                推荐人 (${totalDrivers})
            </div>
        </div>
        
        <!-- Tab 内容 -->
        <div id="dispatcher-tab-content-${phone}" class="d-content active">
            ${renderDispatcherShippersList(dispatcherShippers)}
        </div>
    `;
    
    // 7. 显示抽屉（支持历史栈）
    const drawer = document.getElementById('rightDrawer');
    console.log('📦 [调度员抽屉] 检查是否需要保存历史');
    
    if (drawer.classList.contains('open')) {
        const currentTitle = document.getElementById('drawerTitle').textContent;
        const currentContent = document.getElementById('drawerContent').innerHTML;
        
        if (currentTitle && currentTitle !== '详情' && currentTitle !== '调度员详情') {
            if (!window.drawerHistory) window.drawerHistory = [];
            window.drawerHistory.push({
                title: currentTitle,
                content: currentContent
            });
            console.log('✅ [调度员抽屉] 已保存到历史栈');
        }
    }
    
    document.getElementById('drawerTitle').textContent = '调度员详情';
    document.getElementById('drawerContent').innerHTML = drawerContent;
    document.getElementById('rightDrawer').classList.add('open');
    document.getElementById('drawerMask').style.display = 'block';
    
    // 更新返回按钮状态
    if (typeof window.updateBackButton === 'function') {
        window.updateBackButton();
    }
    
    // 保存数据到全局变量，供 Tab 切换使用
    window.currentDispatcherData = {
        phone: phone,
        shippers: dispatcherShippers,
        drivers: dispatcherDrivers
    };
    
    console.log('✅ 调度员抽屉已打开');
};

// 显示调度员备注编辑器
window.showDispatcherNameEditor = function(phone, currentName, event) {
    if (event) event.stopPropagation();
    
    const display = document.getElementById('dispatcherNameDisplay');
    const editor = document.getElementById('dispatcherNameEditor');
    const input = document.getElementById('dispatcherNameInput');
    
    if (display && editor && input) {
        display.style.display = 'none';
        editor.style.display = 'block';
        
        setTimeout(() => {
            input.focus();
            input.select();
        }, 50);
    }
};

// 处理输入框键盘事件
window.handleDispatcherNameInputKey = function(event, phone) {
    if (event.key === 'Enter') {
        event.preventDefault();
        saveDispatcherNameInline(phone);
    } else if (event.key === 'Escape') {
        event.preventDefault();
        cancelDispatcherNameEdit();
    }
};

// 取消编辑
window.cancelDispatcherNameEdit = function() {
    const display = document.getElementById('dispatcherNameDisplay');
    const editor = document.getElementById('dispatcherNameEditor');
    
    if (display && editor) {
        display.style.display = 'flex';
        editor.style.display = 'none';
    }
};

// 保存备注（内联）
window.saveDispatcherNameInline = function(phone) {
    const input = document.getElementById('dispatcherNameInput');
    if (!input) return;
    
    const newName = input.value.trim();
    
    // 更新本地数据
    const data = window.dashboardData || (typeof dashboardData !== 'undefined' ? dashboardData : null);
    const dispatcher = data?.dispatchers?.find(d => d.phone === phone);
    if (dispatcher) {
        dispatcher.name = newName;
        
        // 保存到 localStorage
        try {
            const savedRemarks = JSON.parse(localStorage.getItem('dispatcher_remarks') || '{}');
            savedRemarks[phone] = newName;
            localStorage.setItem('dispatcher_remarks', JSON.stringify(savedRemarks));
        } catch (e) {
            console.error('保存备注失败:', e);
        }
        
        // 刷新抽屉
        setTimeout(() => {
            window.viewDispatcherDetail(phone);
        }, 100);
        
        // 刷新列表
        if (typeof renderDispatchers === 'function') {
            renderDispatchers();
        }
    }
};

// 切换调度员详情 Tab
window.switchDispatcherTab = function(phone, tabName) {
    console.log('✅ 切换Tab:', phone, tabName);
    
    // 更新 Tab 样式 - 使用 class 切换
    document.querySelectorAll('.d-tab').forEach(tab => {
        if (tab.dataset.tab === tabName) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });
    
    // 更新内容
    const contentElem = document.getElementById(`dispatcher-tab-content-${phone}`);
    if (!contentElem) {
        console.error('❌ 找不到内容容器');
        return;
    }
    
    const data = window.currentDispatcherData;
    if (!data) {
        console.error('❌ 找不到数据');
        return;
    }
    
    if (tabName === 'shippers') {
        contentElem.innerHTML = renderDispatcherShippersList(data.shippers);
    } else if (tabName === 'drivers') {
        contentElem.innerHTML = renderDispatcherDriversList(data.drivers);
    }
};

// 渲染调度员的货主列表（完全复用推荐人抽屉的货主卡片样式）
function renderDispatcherShippersList(shippers) {
    if (shippers.length === 0) {
        return '<div style="text-align: center; color: #999; padding: 60px 20px; background: #fafafa; border-radius: 12px; border: 1px dashed #e0e0e0;">暂无货主数据</div>';
    }
    
    return shippers.map(shipper => {
        const lastOrderText = shipper.lastOrderDate ? (window.formatDate ? window.formatDate(shipper.lastOrderDate) : shipper.lastOrderDate) : '-';
        const daysSince = shipper.lastOrderDate ? Math.floor((Date.now() - new Date(shipper.lastOrderDate).getTime()) / (1000 * 60 * 60 * 24)) : 999;
        
        let statusTag = '';
        let statusClass = '';
        if (daysSince <= 7) {
            statusTag = '活跃';
            statusClass = 'tag-green';
        } else if (daysSince <= 30) {
            statusTag = '正常';
            statusClass = 'tag-orange';
        } else {
            statusTag = '沉睡';
            statusClass = 'tag-red';
        }
        
        return `
            <div style="background: #fafafa; border: 1px solid #f0f0f0; border-radius: 12px; padding: 16px; margin-bottom: 12px; transition: all 0.2s; cursor: pointer;" 
                 onclick="window.viewShipperOrders('${shipper.phone}')"
                 onmouseover="this.style.background='#f5f5f5'; this.style.borderColor='#d9d9d9'" 
                 onmouseout="this.style.background='#fafafa'; this.style.borderColor='#f0f0f0'">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <div>
                        <span style="font-weight: 600; font-size: 15px; color: #1a1a1a;">${shipper.name || shipper.phone}</span>
                        <span class="tag ${statusClass}" style="margin-left: 8px; font-size: 11px;">${statusTag}</span>
                    </div>
                    <span style="font-size: 16px; font-weight: 600; color: #52c41a;">¥${window.formatMoney ? window.formatMoney(shipper.totalContribution || 0) : (shipper.totalContribution || 0).toFixed(2)}</span>
                </div>
                
                <div style="font-size: 12px; color: #999; display: flex; gap: 16px;">
                    <span>📱 ${shipper.phone}</span>
                    <span>📦 ${shipper.orderCount || 0} 单</span>
                    <span>🕐 最后发货: ${lastOrderText}</span>
                </div>
            </div>
        `;
    }).join('');
}

// 渲染调度员的推荐人列表（完全复用推荐人抽屉的卡片样式）
function renderDispatcherDriversList(drivers) {
    if (drivers.length === 0) {
        return '<div style="text-align: center; color: #999; padding: 60px 20px; background: #fafafa; border-radius: 12px; border: 1px dashed #e0e0e0;">暂无推荐人数据</div>';
    }
    
    // 获取全局数据用于查找货主/调度员备注
    const data = window.dashboardData || (typeof dashboardData !== 'undefined' ? dashboardData : null);
    
    return drivers.map(driver => {
        // 优先级：货主备注 > 调度员备注 > 推荐人备注
        let displayName = driver.name || driver.nickname || '';
        
        // 1. 检查该推荐人是否也是货主
        const shipperInfo = data?.shippers?.find(s => s.phone === driver.phone);
        if (shipperInfo && shipperInfo.name && shipperInfo.name !== driver.phone) {
            displayName = shipperInfo.name;
        }
        // 2. 检查该推荐人是否也是调度员
        else {
            const dispatcherInfo = data?.dispatchers?.find(d => d.phone === driver.phone);
            if (dispatcherInfo && dispatcherInfo.name && dispatcherInfo.name !== driver.phone) {
                displayName = dispatcherInfo.name;
            }
        }
        
        // 如果没有备注，显示手机号
        if (!displayName || displayName === driver.phone) {
            displayName = driver.phone;
        }
        
        return `
            <div style="background: #fafafa; border: 1px solid #f0f0f0; border-radius: 12px; padding: 16px; margin-bottom: 12px; transition: all 0.2s; cursor: pointer;" 
                 onclick="window.viewReferrerDetail('${driver.phone}')"
                 onmouseover="this.style.background='#f5f5f5'; this.style.borderColor='#d9d9d9'" 
                 onmouseout="this.style.background='#fafafa'; this.style.borderColor='#f0f0f0'">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <div>
                        <span style="font-weight: 600; font-size: 15px; color: #1a1a1a;">${displayName}</span>
                    </div>
                    <span style="font-size: 16px; font-weight: 600; color: #52c41a;">¥${window.formatMoney ? window.formatMoney(driver.totalEarnings || 0) : (driver.totalEarnings || 0).toFixed(2)}</span>
                </div>
                
                <div style="font-size: 12px; color: #999; display: flex; gap: 16px;">
                    <span>📱 ${driver.phone}</span>
                    <span>👥 推荐 ${driver.shipperCount || driver.referralCount || 0} 人</span>
                    <span>📦 ${driver.orderCount || 0} 单</span>
                </div>
            </div>
        `;
    }).join('');
}

// 复制到剪贴板
window.copyToClipboard = function(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('📋 已复制: ' + text);
        }).catch(err => {
            console.error('复制失败:', err);
            fallbackCopy(text);
        });
    } else {
        fallbackCopy(text);
    }
};

// 降级复制方案
function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand('copy');
        showToast('📋 已复制: ' + text);
    } catch (err) {
        console.error('复制失败:', err);
        showToast('❌ 复制失败');
    }
    document.body.removeChild(textarea);
}

// 显示Toast提示
function showToast(message, type = 'success') {
    const existingToast = document.getElementById('customToast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.id = 'customToast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 80px;
        right: 24px;
        background: #1a1a1a;
        color: #fff;
        padding: 12px 20px;
        border-radius: 8px;
        font-size: 14px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10001;
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

console.log('✅ 调度员详情抽屉功能已加载');
