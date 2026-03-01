// 货主推荐人名称显示修复脚本
// 自动修复货主列表中推荐人列显示的手机号和"自拓"等文本

(function() {
    console.log('🔧 [名称修复] 货主推荐人名称修复脚本已加载');
    
    /**
     * 修复货主列表中的推荐人显示
     */
    function fixShipperReferrerNames() {
        const tbody = document.getElementById('shippers-tbody');
        if (!tbody) {
            console.warn('⚠️ [名称修复] 未找到货主表格');
            return;
        }
        
        const rows = tbody.querySelectorAll('tr');
        let fixedCount = 0;
        
        rows.forEach((row, index) => {
            const referrerCell = row.querySelector('td:nth-child(2)');
            if (!referrerCell) return;
            
            const referrerText = referrerCell.textContent.trim();
            
            // 跳过已经是链接的单元格（已经被修复过）
            if (referrerCell.querySelector('span[onclick]')) {
                return;
            }
            
            let needFix = false;
            let referrerPhone = null;
            let displayName = null;
            
            // 情况1: 显示的是"自拓"
            if (referrerText === '自拓') {
                // 从第一列提取货主手机号
                const firstCell = row.querySelector('td:first-child');
                const phoneMatch = firstCell?.textContent.match(/\d{11}/);
                
                if (phoneMatch) {
                    const shipperPhone = phoneMatch[0];
                    const shipper = window.dashboardData?.shippers?.find(s => s.phone === shipperPhone);
                    
                    if (shipper && shipper.referrerPhone) {
                        referrerPhone = shipper.referrerPhone;
                        displayName = window.getUnifiedDisplayName(referrerPhone, 'driver');
                        needFix = true;
                    }
                }
            }
            // 情况2: 显示的是手机号
            else if (/^\d{11}$/.test(referrerText)) {
                referrerPhone = referrerText;
                displayName = window.getUnifiedDisplayName(referrerPhone, 'driver');
                needFix = displayName && displayName !== referrerText;
            }
            
            // 执行修复
            if (needFix && referrerPhone && displayName) {
                referrerCell.innerHTML = `<span onclick="viewDriverDetail('${referrerPhone}')" style="cursor:pointer; color:#1890ff;">${displayName}</span>`;
                fixedCount++;
                console.log('✅ [名称修复]', referrerPhone, '->', displayName);
            }
        });
        
        if (fixedCount > 0) {
            console.log(`✅ [名称修复] 共修复 ${fixedCount} 个推荐人显示`);
        }
    }
    
    /**
     * 监听页面变化，自动修复
     */
    function setupAutoFix() {
        // 方法1: 使用 MutationObserver 监听表格变化
        const tbody = document.getElementById('shippers-tbody');
        if (tbody) {
            const observer = new MutationObserver((mutations) => {
                // 延迟执行，避免频繁触发
                clearTimeout(window._shipperFixTimer);
                window._shipperFixTimer = setTimeout(() => {
                    console.log('🔄 [名称修复] 检测到表格变化，执行修复...');
                    fixShipperReferrerNames();
                }, 100);
            });
            
            observer.observe(tbody, {
                childList: true,
                subtree: true
            });
            
            console.log('✅ [名称修复] 已设置自动监听');
        }
        
        // 方法2: 拦截原始的渲染函数
        if (typeof window.renderShippers === 'function') {
            const originalRenderShippers = window.renderShippers;
            window.renderShippers = function(...args) {
                const result = originalRenderShippers.apply(this, args);
                setTimeout(() => {
                    console.log('🔄 [名称修复] renderShippers 执行后自动修复');
                    fixShipperReferrerNames();
                }, 50);
                return result;
            };
            console.log('✅ [名称修复] 已拦截 renderShippers 函数');
        }
        
        if (typeof window.renderDispatcherShippers === 'function') {
            const originalRenderDispatcherShippers = window.renderDispatcherShippers;
            window.renderDispatcherShippers = function(...args) {
                const result = originalRenderDispatcherShippers.apply(this, args);
                setTimeout(() => {
                    console.log('🔄 [名称修复] renderDispatcherShippers 执行后自动修复');
                    fixShipperReferrerNames();
                }, 50);
                return result;
            };
            console.log('✅ [名称修复] 已拦截 renderDispatcherShippers 函数');
        }
    }
    
    /**
     * 初始化
     */
    function init() {
        // 等待页面加载完成
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                setTimeout(() => {
                    setupAutoFix();
                    fixShipperReferrerNames();
                }, 500);
            });
        } else {
            setTimeout(() => {
                setupAutoFix();
                fixShipperReferrerNames();
            }, 500);
        }
    }
    
    // 暴露手动修复函数到全局
    window.fixShipperReferrerNames = fixShipperReferrerNames;
    
    // 启动
    init();
    
    console.log('✅ [名称修复] 初始化完成');
})();



