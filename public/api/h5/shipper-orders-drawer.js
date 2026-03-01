// 货主订单弹窗功能 - 优化版
// 在 admin.html 的 </body> 前添加: <script src="shipper-orders-drawer.js"></script>

// 开发模式开关：设置为 true 时允许使用模拟数据（仅用于开发调试）
const DEV_MOCK = false;

// 查看货主订单列表（优化版：显示货主完整信息）
window.viewShipperOrders = function(phone) {
    console.log('🔍 查看货主订单:', phone);
    
    // 1. 获取货主信息（兼容 window.dashboardData 和全局 dashboardData）
    const data = window.dashboardData || (typeof dashboardData !== 'undefined' ? dashboardData : null);
    console.log('📊 dashboardData:', data);
    
    const shipper = data?.shippers?.find(s => s.phone === phone);
    if (!shipper) {
        console.error('❌ 未找到货主信息，phone:', phone);
        console.log('可用的货主列表:', data?.shippers);
        alert('未找到该货主信息');
        return;
    }
    
    console.log('📦 货主信息:', shipper);
    
    // 2. 调用真实API获取该货主的订单
    console.log('📡 调用API获取订单: /api/shipper/orders?phone=' + phone);
    
    fetch(`/api/shipper/orders?phone=${phone}`, {
        headers: {
            'Authorization': 'Bearer ' + localStorage.getItem('admin_token')
        }
    })
    .then(res => {
        if (!res.ok) {
            throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }
        return res.json();
    })
    .then(data => {
        const orders = data.orders || [];
        console.log('✅ 订单数据加载成功:', orders.length, '条');
        console.log('📋 订单详情:', orders);
        
        // 渲染抽屉（使用真实数据）
        renderDrawerContent(shipper, orders, phone);
    })
    .catch(err => {
        console.error('❌ 加载订单失败:', err);
        
        // 仅在开发模式且开关打开时使用模拟数据
        if (DEV_MOCK) {
            console.warn('⚠️ DEV_MOCK=true，使用模拟数据兜底');
            const mockOrders = [
                {
                    id: 'MOCK001',
                    orderNumber: 'MOCK20260221001',
                    createdAt: '2026-02-20T10:30:00Z',
                    loadAddress: '【模拟】广东省广州市天河区',
                    unloadAddress: '【模拟】湖北省武汉市洪山区',
                    vehicleLength: '9.6',
                    weight: '30',
                    totalPrice: 800,
                    shipperProfit: 200
                }
            ];
            renderDrawerContent(shipper, mockOrders, phone);
        } else {
            // 生产模式：显示错误提示，不使用模拟数据
            alert('加载订单失败，请检查网络连接\n\n错误信息: ' + err.message);
            
            // 渲染空订单列表
            renderDrawerContent(shipper, [], phone);
        }
    });
};

// 渲染抽屉内容（提取为独立函数）
function renderDrawerContent(shipper, orders, phone) {
    // 3. 计算统计数据
    const totalOrders = orders.length;
    const totalContribution = shipper.totalContribution || 0;
    const shipperProfit = orders.reduce((sum, o) => sum + (o.shipperProfit || 0), 0);
    const avgPrice = totalOrders > 0 ? orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0) / totalOrders : 0;
    
    // 4. 构建货主信息卡片
    const avatar = shipper.avatar || shipper.wxAvatar || '';
    // 使用统一的名称显示函数
    const name = window.getUnifiedDisplayName ? window.getUnifiedDisplayName(phone, 'shipper', shipper) : (shipper.name || shipper.nickname || '');
    console.log('📝 [DRAWER] 货主备注名:', { phone, name: shipper.name, nickname: shipper.nickname, final: name });
    const avatarHtml = window.getAvatarHtml ? window.getAvatarHtml(avatar, name, phone) : `<div class="user-avatar-placeholder">${name ? name.charAt(0) : phone.slice(-4)}</div>`;
    
    // 5. 构建弹窗内容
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
                        <!-- 备注名称（可点击编辑） -->
                        <div id="nameDisplay" style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                            <span onclick="showNameEditor('${phone}', '${(name || '').replace(/'/g, "\\'")}', event)" 
                                  style="font-size: 18px; font-weight: 600; color: ${name ? '#1a1a1a' : '#999'}; cursor: pointer; padding: 4px 8px; margin: -4px -8px; border-radius: 4px; transition: all 0.2s;"
                                  onmouseover="this.style.background='#e8e8e8'"
                                  onmouseout="this.style.background='transparent'"
                                  title="点击编辑备注">
                                ${name || '未备注'}
                            </span>
                            <span onclick="showNameEditor('${phone}', '${(name || '').replace(/'/g, "\\'")}', event)" 
                                  style="cursor: pointer; color: #999; font-size: 14px; padding: 2px 6px; border-radius: 4px; transition: all 0.2s;"
                                  onmouseover="this.style.background='#e8e8e8'; this.style.color='#666'"
                                  onmouseout="this.style.background='transparent'; this.style.color='#999'"
                                  title="编辑备注">
                                ✏️
                            </span>
                        </div>
                        <!-- 编辑模式（默认隐藏） -->
                        <div id="nameEditor" style="display: none; margin-bottom: 6px;">
                            <div style="display: flex; gap: 8px; align-items: center;">
                                <input type="text" 
                                       id="nameInput" 
                                       value="${name || ''}" 
                                       placeholder="输入备注名称"
                                       style="flex: 1; font-size: 16px; padding: 6px 12px; border: 2px solid #1890ff; border-radius: 6px; outline: none;"
                                       onkeydown="handleNameInputKey(event, '${phone}');"
                                />
                                <button onclick="saveNameInline('${phone}')" 
                                        style="padding: 6px 16px; background: #1890ff; color: #fff; border: none; border-radius: 6px; font-size: 13px; cursor: pointer;">
                                    保存
                                </button>
                                <button onclick="cancelNameEdit()" 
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
                
                <!-- 右侧：操作按钮（移除，改为点击备注名直接编辑） -->
            </div>
            
            <!-- 信息卡片（两列） -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                <div style="background: #fff; padding: 12px; border-radius: 8px; border: 1px solid #e8e8e8;">
                    <div style="font-size: 12px; color: #999; margin-bottom: 4px;">推荐人</div>
                    <div style="font-size: 14px; color: #333; font-weight: 500;">${shipper.referrerPhone || '-'}</div>
                </div>
                <div style="background: #fff; padding: 12px; border-radius: 8px; border: 1px solid #e8e8e8;">
                    <div style="font-size: 12px; color: #999; margin-bottom: 4px;">维护调度</div>
                    <div style="font-size: 14px; color: #333; font-weight: 500;">${shipper.dispatcherPhone || '-'}</div>
                </div>
                <div style="background: #fff; padding: 12px; border-radius: 8px; border: 1px solid #e8e8e8;">
                    <div style="font-size: 12px; color: #999; margin-bottom: 4px;">注册时间</div>
                    <div style="font-size: 14px; color: #333; font-weight: 500;">${shipper.createdAt ? window.formatDate(shipper.createdAt) : '-'}</div>
                </div>
                <div style="background: #fff; padding: 12px; border-radius: 8px; border: 1px solid #e8e8e8;">
                    <div style="font-size: 12px; color: #999; margin-bottom: 4px;">最后发货</div>
                    <div style="font-size: 14px; color: #333; font-weight: 500;">${shipper.lastOrderDate ? window.formatDate(shipper.lastOrderDate) : '-'}</div>
                </div>
            </div>
        </div>
        
        <!-- 指标卡片（4张小卡） -->
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; padding: 24px; background: #fff;">
            <div style="background: #fafafa; padding: 16px; border-radius: 12px; text-align: center; border: 1px solid #f0f0f0;">
                <div style="font-size: 12px; color: #999; margin-bottom: 8px;">订单总数</div>
                <div style="font-size: 28px; font-weight: 600; color: #1a1a1a; line-height: 1;">${totalOrders}</div>
            </div>
            <div style="background: #fafafa; padding: 16px; border-radius: 12px; text-align: center; border: 1px solid #f0f0f0;">
                <div style="font-size: 12px; color: #999; margin-bottom: 8px;">累计贡献</div>
                <div style="font-size: 28px; font-weight: 600; color: #1a1a1a; line-height: 1;">¥${window.formatMoney ? window.formatMoney(totalContribution) : totalContribution.toFixed(2)}</div>
            </div>
            <div style="background: #fafafa; padding: 16px; border-radius: 12px; text-align: center; border: 1px solid #f0f0f0;">
                <div style="font-size: 12px; color: #999; margin-bottom: 8px;">货主分润</div>
                <div style="font-size: 28px; font-weight: 600; color: #1a1a1a; line-height: 1;">¥${window.formatMoney ? window.formatMoney(shipperProfit) : shipperProfit.toFixed(2)}</div>
            </div>
            <div style="background: #fafafa; padding: 16px; border-radius: 12px; text-align: center; border: 1px solid #f0f0f0;">
                <div style="font-size: 12px; color: #999; margin-bottom: 8px;">平均单价</div>
                <div style="font-size: 28px; font-weight: 600; color: #1a1a1a; line-height: 1;">¥${window.formatMoney ? window.formatMoney(avgPrice) : avgPrice.toFixed(2)}</div>
            </div>
        </div>
        
        <!-- 订单列表 -->
        <div style="padding: 24px; background: #fff;">
            <h3 style="margin: 0 0 16px 0; font-size: 18px; font-weight: 600; color: #1a1a1a;">订单列表</h3>
            ${renderOrdersList(orders)}
        </div>
    `;
    
    // 6. 显示抽屉（支持历史栈）
    // 保存当前抽屉状态到历史栈（如果抽屉已打开）
    const drawer = document.getElementById('rightDrawer');
    console.log('📦 [货主抽屉] 检查是否需要保存历史');
    console.log('   - 抽屉是否打开:', drawer.classList.contains('open'));
    
    if (drawer.classList.contains('open')) {
        const currentTitle = document.getElementById('drawerTitle').textContent;
        const currentContent = document.getElementById('drawerContent').innerHTML;
        console.log('   - 当前标题:', currentTitle);
        console.log('   - 是否应该保存:', currentTitle && currentTitle !== '详情' && currentTitle !== '货主详情');
        
        if (currentTitle && currentTitle !== '详情' && currentTitle !== '货主详情') {
            if (!window.drawerHistory) window.drawerHistory = [];
            window.drawerHistory.push({
                title: currentTitle,
                content: currentContent
            });
            console.log('✅ [货主抽屉] 已保存到历史栈，当前栈长度:', window.drawerHistory.length);
        } else {
            console.log('⚠️ [货主抽屉] 不保存（标题为空或是默认标题）');
        }
    } else {
        console.log('⚠️ [货主抽屉] 抽屉未打开，不保存');
    }
    
    document.getElementById('drawerTitle').textContent = '货主详情';
    document.getElementById('drawerContent').innerHTML = drawerContent;
    document.getElementById('rightDrawer').classList.add('open');
    document.getElementById('drawerMask').style.display = 'block';
    
    // 更新返回按钮状态
    if (typeof window.updateBackButton === 'function') {
        window.updateBackButton();
    }
    
    console.log('✅ 抽屉已打开');
}

// 显示备注编辑器
window.showNameEditor = function(phone, currentName, event) {
    if (event) event.stopPropagation();
    
    const display = document.getElementById('nameDisplay');
    const editor = document.getElementById('nameEditor');
    const input = document.getElementById('nameInput');
    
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
window.handleNameInputKey = function(event, phone) {
    if (event.key === 'Enter') {
        event.preventDefault();
        saveNameInline(phone);
    } else if (event.key === 'Escape') {
        event.preventDefault();
        cancelNameEdit();
    }
};

// 取消编辑
window.cancelNameEdit = function() {
    const display = document.getElementById('nameDisplay');
    const editor = document.getElementById('nameEditor');
    
    if (display && editor) {
        display.style.display = 'flex';
        editor.style.display = 'none';
    }
};

// 保存备注（内联）
window.saveNameInline = function(phone) {
    const input = document.getElementById('nameInput');
    if (!input) return;
    
    const newName = input.value.trim();
    
    // 保存
    window.saveShipperName(phone, newName);
    
    // 显示Toast提示
    showToast('✅ 已保存');
    
    // 刷新抽屉
    setTimeout(() => {
        window.viewShipperOrders(phone);
    }, 100);
};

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
function showToast(message) {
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

// 添加动画样式
if (!document.getElementById('toastAnimations')) {
    const style = document.createElement('style');
    style.id = 'toastAnimations';
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// 内联编辑备注名称（保留旧版本，已废弃）
window.editShipperNameInline = function(phone, currentName, event) {
    if (event) event.stopPropagation();
    
    const newName = prompt('请输入货主备注名称：', currentName || '');
    
    if (newName === null) return;
    
    const trimmedName = newName.trim();
    
    // 保存
    window.saveShipperName(phone, trimmedName);
    
    // 刷新抽屉
    setTimeout(() => {
        window.viewShipperOrders(phone);
    }, 100);
};

// 保存货主备注名称（内联编辑）
window.saveShipperName = function(phone, newName) {
    const trimmedName = newName.trim();
    
    // 获取原始名称
    const data = window.dashboardData || (typeof dashboardData !== 'undefined' ? dashboardData : null);
    const shipper = data?.shippers?.find(s => s.phone === phone);
    const oldName = shipper?.name || '';
    
    // 如果没有变化，不保存
    if (trimmedName === oldName) {
        console.log('📝 备注未变化，无需保存');
        return;
    }
    
    console.log('💾 保存备注 API调用:');
    console.log('  - URL: POST /api/shipper/update-remark');
    console.log('  - Payload:', { phone, name: trimmedName });
    console.log('  - Token:', localStorage.getItem('admin_token') ? '已设置' : '未设置');
    
    // ⚠️ 重要：始终调用后端API保存，确保多端数据同步
    fetch('/api/shipper/update-remark', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + localStorage.getItem('admin_token')
        },
        credentials: 'include',  // 确保携带cookie（同域也建议带）
        body: JSON.stringify({ phone, name: trimmedName })
    })
    .then(res => {
        console.log('📡 API响应状态:', res.status, res.statusText);
        
        // ⚠️ 修复：检查HTTP状态码
        if (!res.ok) {
            return res.json().then(data => {
                throw new Error(data.message || `HTTP ${res.status}: ${res.statusText}`);
            }).catch(err => {
                // 如果响应不是JSON，抛出HTTP错误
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
            
            // ⚠️ 重要：只更新当前货主的备注，不要全量替换 dashboardData
            console.log('🔄 更新内存中的备注...');
            
            const data = window.dashboardData || (typeof dashboardData !== 'undefined' ? dashboardData : null);
            if (data && data.shippers) {
                const shipper = data.shippers.find(s => s.phone === phone);
                if (shipper) {
                    shipper.name = trimmedName;
                    shipper.nickname = trimmedName;
                    console.log('✅ 已更新内存中的备注:', phone, '→', trimmedName);
                }
            }
            
            // 确保引用统一
            window.dashboardData = data || dashboardData;
            
            // 重新渲染货主列表
            if (typeof window.renderShippers === 'function') {
                console.log('🔄 重新渲染货主列表...');
                window.renderShippers();
            } else if (typeof window.renderDispatcherShippers === 'function') {
                console.log('🔄 重新渲染调度员货主列表...');
                window.renderDispatcherShippers(data?.shippers || []);
            } else {
                console.warn('⚠️ window.renderShippers 函数不存在');
            }
            
            // 关闭抽屉
            if (document.getElementById('rightDrawer')) {
                document.getElementById('rightDrawer').classList.remove('open');
            }
            if (document.getElementById('drawerMask')) {
                document.getElementById('drawerMask').style.display = 'none';
            }
            
            console.log('✅ 备注更新完成');
        } else {
            // ⚠️ 修复：显示详细错误信息
            const errorMsg = data.message || '未知错误';
            console.error('❌ 保存失败:', errorMsg);
            showToast('❌ 保存失败：' + errorMsg, 'error');
            alert('保存备注失败\n\n错误信息: ' + errorMsg);
        }
    })
    .catch(err => {
        console.error('❌ 保存备注失败:', err);
        console.error('错误详情:', {
            message: err.message,
            stack: err.stack
        });
        
        // ⚠️ 修复：显示详细错误信息给用户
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
        alert('保存备注失败\n\n错误信息: ' + errorMsg + '\n\n请检查:\n1. 网络连接是否正常\n2. 是否已登录\n3. 后端服务是否运行');
    });
};

// 在抽屉中编辑备注（保留旧版本，以防需要）
window.editShipperRemarkInDrawer = function(phone, currentName, event) {
    if (event) event.stopPropagation();
    
    const newName = prompt('请输入货主备注名称：', currentName || '');
    
    if (newName === null) return;
    
    if (newName.trim() === '' && currentName) {
        if (!confirm('确定要清空备注吗？')) return;
    }
    
    // 临时方案：本地模拟保存
    const isLocalTest = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    if (isLocalTest) {
        const data = window.dashboardData || (typeof dashboardData !== 'undefined' ? dashboardData : null);
        if (data?.shippers) {
            const shipper = data.shippers.find(s => s.phone === phone);
            if (shipper) {
                shipper.name = newName.trim();
                alert('✅ 备注保存成功！');
                // 刷新抽屉内容
                window.viewShipperOrders(phone);
                // 刷新外部列表
                if (window.renderShippers) window.renderShippers();
                return;
            }
        }
    }
    
    // 生产环境：调用API
    fetch('/api/shipper/update-remark', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + localStorage.getItem('admin_token')
        },
        body: JSON.stringify({ phone, name: newName.trim() })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert('✅ 备注保存成功！');
            window.viewShipperOrders(phone);
            if (window.loadAllData) window.loadAllData();
        } else {
            alert('❌ 保存失败：' + (data.message || '未知错误'));
        }
    })
    .catch(err => {
        console.error('保存失败:', err);
        alert('❌ 保存失败，请检查网络连接');
    });
};

// 渲染订单列表
function renderOrdersList(orders) {
    if (orders.length === 0) {
        return '<div style="text-align: center; color: #999; padding: 60px 20px; background: #fafafa; border-radius: 12px; border: 1px dashed #e0e0e0;">暂无订单数据</div>';
    }
    
    return orders.map(order => `
        <div style="background: #fafafa; border: 1px solid #f0f0f0; border-radius: 12px; padding: 16px; margin-bottom: 12px; transition: all 0.2s;" onmouseover="this.style.background='#f5f5f5'; this.style.borderColor='#d9d9d9'" onmouseout="this.style.background='#fafafa'; this.style.borderColor='#f0f0f0'">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <div>
                    <span style="font-weight: 600; font-size: 14px; color: #1a1a1a;">订单号: ${order.orderNumber || order.id || '-'}</span>
                    <span style="margin-left: 12px; font-size: 12px; color: #999;">${order.createdAt ? (window.formatDate ? window.formatDate(order.createdAt) : order.createdAt) : '-'}</span>
                </div>
                <span style="font-size: 20px; font-weight: 600; color: #1890ff;">¥${(order.totalPrice || 0).toFixed(2)}</span>
            </div>
            
            <div style="font-size: 13px; color: #666; line-height: 1.8; margin-bottom: 12px;">
                <div style="margin-bottom: 6px; color: #333;">${order.loadAddress || '-'} → ${order.unloadAddress || '-'}</div>
                <div style="display: flex; gap: 16px; color: #999;">
                    <span>车长: ${order.vehicleLength || '-'}米</span>
                    <span>重量: ${order.weight || '-'}吨</span>
                    <span style="color: #1890ff; font-weight: 500;">货主分润: ¥${(order.shipperProfit || 0).toFixed(2)}</span>
                </div>
            </div>
            
            <div style="padding-top: 12px; border-top: 1px solid #e8e8e8;">
                <button class="btn-link" onclick="viewOrderDetail('${order.id || order.orderNumber}')" style="color: #1890ff; font-size: 13px;">查看详情 →</button>
            </div>
        </div>
    `).join('');
}

console.log('✅ 货主订单弹窗功能已加载（优化版）');

