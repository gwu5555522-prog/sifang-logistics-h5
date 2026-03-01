// 推荐人详情抽屉功能
// 在 admin.html 的 </body> 前添加: <script src="referrer-drawer.js"></script>

// 查看推荐人详情
window.viewReferrerDetail = function(phone) {
    console.log('🔍 查看推荐人详情:', phone);
    
    // 1. 获取推荐人信息
    const data = window.dashboardData || (typeof dashboardData !== 'undefined' ? dashboardData : null);
    console.log('📊 dashboardData:', data);
    
    // 从drivers列表中查找推荐人
    const referrer = data?.drivers?.find(d => d.phone === phone);
    if (!referrer) {
        console.error('❌ 未找到推荐人信息，phone:', phone);
        alert('未找到该推荐人信息');
        return;
    }
    
    console.log('📦 推荐人信息:', referrer);
    
    // 2. 使用统一的名称显示函数
    const displayName = window.getUnifiedDisplayName ? window.getUnifiedDisplayName(phone, 'driver', referrer) : (referrer.nickname || referrer.name || '');
    
    console.log('📝 [DRAWER] 推荐人最终显示名:', { phone, final: displayName });
    
    // 3. 获取该推荐人推荐的货主列表
    const referredShippers = data?.shippers?.filter(s => s.referrerPhone === phone) || [];
    console.log('📋 推荐的货主:', referredShippers.length, '个');
    
    // 4. 计算统计数据
    const totalShippers = referredShippers.length;
    const totalOrders = referredShippers.reduce((sum, s) => sum + (s.orderCount || 0), 0);
    const totalContribution = referredShippers.reduce((sum, s) => sum + (s.totalContribution || 0), 0);
    const totalEarnings = referrer.totalEarnings || 0;
    
    // 5. 构建推荐人信息卡片
    const avatar = referrer.avatar || referrer.wxAvatar || '';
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
                        <div id="referrerNameDisplay" style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                            <!-- 可编辑备注 -->
                            <span onclick="showReferrerNameEditor('${phone}', '${(displayName || '').replace(/'/g, "\\'")}', event)" 
                                  style="font-size: 18px; font-weight: 600; color: ${displayName ? '#1a1a1a' : '#999'}; cursor: pointer; padding: 4px 8px; margin: -4px -8px; border-radius: 4px; transition: all 0.2s;"
                                  onmouseover="this.style.background='#e8e8e8'"
                                  onmouseout="this.style.background='transparent'"
                                  title="点击编辑备注">
                                ${displayName || '未备注'}
                            </span>
                            <span onclick="showReferrerNameEditor('${phone}', '${(displayName || '').replace(/'/g, "\\'")}', event)" 
                                  style="cursor: pointer; color: #999; font-size: 14px; padding: 2px 6px; border-radius: 4px; transition: all 0.2s;"
                                  onmouseover="this.style.background='#e8e8e8'; this.style.color='#666'"
                                  onmouseout="this.style.background='transparent'; this.style.color='#999'"
                                  title="编辑备注">
                                ✏️
                            </span>
                        </div>
                        <!-- 编辑模式（默认隐藏） -->
                        <div id="referrerNameEditor" style="display: none; margin-bottom: 6px;">
                            <div style="display: flex; gap: 8px; align-items: center;">
                                <input type="text" 
                                       id="referrerNameInput" 
                                       value="${displayName || ''}" 
                                       placeholder="输入备注名称"
                                       style="flex: 1; font-size: 16px; padding: 6px 12px; border: 2px solid #722ed1; border-radius: 6px; outline: none;"
                                       onkeydown="handleReferrerNameInputKey(event, '${phone}');"
                                />
                                <button onclick="saveReferrerNameInline('${phone}')" 
                                        style="padding: 6px 16px; background: #722ed1; color: #fff; border: none; border-radius: 6px; font-size: 13px; cursor: pointer;">
                                    保存
                                </button>
                                <button onclick="cancelReferrerNameEdit()" 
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
                    <div style="font-size: 12px; color: #999; margin-bottom: 4px;">归属调度</div>
                    <div style="font-size: 14px; color: #333; font-weight: 500;">${referrer.dispatcherPhone || (window.currentUser && window.currentUser.phone) || '-'}</div>
                </div>
                <div style="background: #fff; padding: 12px; border-radius: 8px; border: 1px solid #e8e8e8;">
                    <div style="font-size: 12px; color: #999; margin-bottom: 4px;">最后推荐</div>
                    <div style="font-size: 14px; color: #333; font-weight: 500;">${referrer.lastReferralDate ? window.formatDate(referrer.lastReferralDate) : '-'}</div>
                </div>
            </div>
        </div>
        
        <!-- 指标卡片（4张小卡） -->
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; padding: 24px; background: #fff;">
            <div style="background: #fafafa; padding: 16px; border-radius: 12px; text-align: center; border: 1px solid #f0f0f0;">
                <div style="font-size: 12px; color: #999; margin-bottom: 8px;">推荐货主数</div>
                <div style="font-size: 28px; font-weight: 600; color: #1a1a1a; line-height: 1;">${totalShippers}</div>
            </div>
            <div style="background: #fafafa; padding: 16px; border-radius: 12px; text-align: center; border: 1px solid #f0f0f0;">
                <div style="font-size: 12px; color: #999; margin-bottom: 8px;">订单总数</div>
                <div style="font-size: 28px; font-weight: 600; color: #1a1a1a; line-height: 1;">${totalOrders}</div>
            </div>
            <div style="background: #fafafa; padding: 16px; border-radius: 12px; text-align: center; border: 1px solid #f0f0f0;">
                <div style="font-size: 12px; color: #999; margin-bottom: 8px;">货主贡献</div>
                <div style="font-size: 28px; font-weight: 600; color: #1a1a1a; line-height: 1;">¥${window.formatMoney ? window.formatMoney(totalContribution) : totalContribution.toFixed(2)}</div>
            </div>
            <div style="background: #fafafa; padding: 16px; border-radius: 12px; text-align: center; border: 1px solid #f0f0f0;">
                <div style="font-size: 12px; color: #999; margin-bottom: 8px;">累计分红</div>
                <div style="font-size: 28px; font-weight: 600; color: #1a1a1a; line-height: 1;">¥${window.formatMoney ? window.formatMoney(totalEarnings) : totalEarnings.toFixed(2)}</div>
            </div>
        </div>
        
        <!-- 推荐的货主列表 -->
        <div style="padding: 24px; background: #fff;">
            <h3 style="margin: 0 0 16px 0; font-size: 18px; font-weight: 600; color: #1a1a1a;">推荐的货主</h3>
            ${renderReferredShippersList(referredShippers)}
        </div>
    `;
    
    // 7. 显示抽屉（支持历史栈）
    // 保存当前抽屉状态到历史栈（如果抽屉已打开）
    const drawer = document.getElementById('rightDrawer');
    console.log('📦 [推荐人抽屉] 检查是否需要保存历史');
    console.log('   - 抽屉是否打开:', drawer.classList.contains('open'));
    
    if (drawer.classList.contains('open')) {
        const currentTitle = document.getElementById('drawerTitle').textContent;
        const currentContent = document.getElementById('drawerContent').innerHTML;
        console.log('   - 当前标题:', currentTitle);
        console.log('   - 是否应该保存:', currentTitle && currentTitle !== '详情' && currentTitle !== '推荐人详情');
        
        if (currentTitle && currentTitle !== '详情' && currentTitle !== '推荐人详情') {
            if (!window.drawerHistory) window.drawerHistory = [];
            window.drawerHistory.push({
                title: currentTitle,
                content: currentContent
            });
            console.log('✅ [推荐人抽屉] 已保存到历史栈，当前栈长度:', window.drawerHistory.length);
        } else {
            console.log('⚠️ [推荐人抽屉] 不保存（标题为空或是默认标题）');
        }
    } else {
        console.log('⚠️ [推荐人抽屉] 抽屉未打开，不保存');
    }
    
    document.getElementById('drawerTitle').textContent = '推荐人详情';
    document.getElementById('drawerContent').innerHTML = drawerContent;
    document.getElementById('rightDrawer').classList.add('open');
    document.getElementById('drawerMask').style.display = 'block';
    
    // 更新返回按钮状态
    if (typeof window.updateBackButton === 'function') {
        console.log('📞 [推荐人抽屉] 调用 updateBackButton');
        window.updateBackButton();
    } else {
        console.warn('⚠️ [推荐人抽屉] updateBackButton 函数不存在');
    }
    
    console.log('✅ 抽屉已打开');
};

// 显示推荐人备注编辑器
window.showReferrerNameEditor = function(phone, currentName, event) {
    if (event) event.stopPropagation();
    
    const display = document.getElementById('referrerNameDisplay');
    const editor = document.getElementById('referrerNameEditor');
    const input = document.getElementById('referrerNameInput');
    
    if (display && editor && input) {
        display.style.display = 'none';
        editor.style.display = 'block';
        
        // 自动聚焦并选中文字
        setTimeout(() => {
            input.focus();
            input.select();
        }, 50);
    }
};

// 处理输入框键盘事件
window.handleReferrerNameInputKey = function(event, phone) {
    if (event.key === 'Enter') {
        event.preventDefault();
        saveReferrerNameInline(phone);
    } else if (event.key === 'Escape') {
        event.preventDefault();
        cancelReferrerNameEdit();
    }
};

// 取消编辑
window.cancelReferrerNameEdit = function() {
    const display = document.getElementById('referrerNameDisplay');
    const editor = document.getElementById('referrerNameEditor');
    
    if (display && editor) {
        display.style.display = 'flex';
        editor.style.display = 'none';
    }
};

// 保存备注（内联）
window.saveReferrerNameInline = function(phone) {
    const input = document.getElementById('referrerNameInput');
    if (!input) return;
    
    const newName = input.value.trim();
    
    // 保存
    saveReferrerName(phone, newName);
};

// 保存推荐人备注名称
function saveReferrerName(phone, newName) {
    const trimmedName = newName.trim();
    
    // 获取原始名称
    const data = window.dashboardData || (typeof dashboardData !== 'undefined' ? dashboardData : null);
    const referrer = data?.drivers?.find(d => d.phone === phone);
    const oldName = referrer?.name || referrer?.nickname || '';
    
    // 如果没有变化，不保存
    if (trimmedName === oldName) {
        console.log('📝 备注未变化，无需保存');
        showToast('📝 备注未变化');
        cancelReferrerNameEdit();
        return;
    }
    
    // 获取当前用户手机号
    const currentUserPhone = (window.currentUser && window.currentUser.phone) || 
                            (typeof currentUser !== 'undefined' && currentUser.phone) || 
                            null;
    
    if (!currentUserPhone) {
        console.error('❌ 无法获取当前用户手机号');
        alert('保存失败：无法获取当前用户信息，请刷新页面重试');
        return;
    }
    
    console.log('💾 保存推荐人备注 API调用:');
    console.log('  - URL: POST /api/driver/update-remark');
    console.log('  - Payload:', { phone, name: trimmedName, dispatcherPhone: currentUserPhone });
    
    // 调用后端API保存
    fetch('/api/driver/update-remark', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + localStorage.getItem('admin_token')
        },
        credentials: 'include',
        body: JSON.stringify({ 
            phone, 
            name: trimmedName,
            dispatcherPhone: currentUserPhone
        })
    })
    .then(res => {
        console.log('📡 API响应状态:', res.status, res.statusText);
        
        if (!res.ok) {
            return res.json().then(data => {
                throw new Error(data.message || `HTTP ${res.status}: ${res.statusText}`);
            }).catch(err => {
                if (err.message.includes('HTTP')) throw err;
                throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            });
        }
        
        return res.json();
    })
    .then(async data => {
        console.log('✅ API返回数据:', data);
        
        if (data.success) {
            console.log('✅ 备注保存成功（已同步到数据库）');
            
            showToast('✅ 备注已保存');
            
            // 重新拉取数据并更新列表
            console.log('🔄 重新拉取数据...');
            
            try {
                // 重新加载数据
                if (typeof window.loadAllData === 'function') {
                    await window.loadAllData();
                }
                
                // 刷新抽屉
                setTimeout(() => {
                    window.viewReferrerDetail(phone);
                }, 100);
                
                console.log('✅ 列表更新完成');
            } catch (err) {
                console.error('❌ 更新列表失败:', err);
                showToast('⚠️ 列表更新失败: ' + err.message, 'warning');
            }
        } else {
            const errorMsg = data.message || '未知错误';
            console.error('❌ 保存失败:', errorMsg);
            showToast('❌ 保存失败：' + errorMsg, 'error');
            alert('保存备注失败\n\n错误信息: ' + errorMsg);
        }
    })
    .catch(err => {
        console.error('❌ 保存备注失败:', err);
        
        let errorMsg = '网络错误';
        
        if (err.message.includes('404')) {
            errorMsg = '接口不存在 (404)';
        } else if (err.message.includes('401')) {
            errorMsg = '未登录或登录已过期 (401)';
        } else if (err.message.includes('403')) {
            errorMsg = '无权限操作 (403)';
        } else if (err.message.includes('500')) {
            errorMsg = '服务器错误 (500)';
        } else {
            errorMsg = err.message;
        }
        
        showToast('❌ ' + errorMsg, 'error');
        alert('保存备注失败\n\n错误信息: ' + errorMsg);
    });
}

// 渲染推荐的货主列表
function renderReferredShippersList(shippers) {
    if (shippers.length === 0) {
        return '<div style="text-align: center; color: #999; padding: 60px 20px; background: #fafafa; border-radius: 12px; border: 1px dashed #e0e0e0;">暂无推荐的货主</div>';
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
        
        // 使用统一的名称显示函数
        const shipperName = window.getUnifiedDisplayName ? window.getUnifiedDisplayName(shipper.phone, 'shipper', shipper) : (shipper.name || shipper.phone);
        
        return `
            <div style="background: #fafafa; border: 1px solid #f0f0f0; border-radius: 12px; padding: 16px; margin-bottom: 12px; transition: all 0.2s; cursor: pointer;" 
                 onclick="window.viewShipperOrders('${shipper.phone}')"
                 onmouseover="this.style.background='#f5f5f5'; this.style.borderColor='#d9d9d9'" 
                 onmouseout="this.style.background='#fafafa'; this.style.borderColor='#f0f0f0'">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <div>
                        <span style="font-weight: 600; font-size: 15px; color: #1a1a1a;">${shipperName || shipper.phone}</span>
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
    // 移除已存在的toast
    const existingToast = document.getElementById('customToast');
    if (existingToast) {
        existingToast.remove();
    }
    
    // 创建新toast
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
    
    // 3秒后自动消失
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

console.log('✅ 推荐人详情抽屉功能已加载');

