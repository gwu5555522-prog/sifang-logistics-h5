// 抽屉修复补丁（带错误隔离）
console.log('🔧 抽屉修复补丁加载中...');

// 等待页面加载完成
setTimeout(() => {
    try {
        console.log('🔧 开始应用抽屉修复补丁...');
        
        // 修复1：确保 viewReferrerDetail 函数正确处理数据
        try {
            if (typeof window.viewReferrerDetail === 'function') {
                const originalViewReferrerDetail = window.viewReferrerDetail;
                
                window.viewReferrerDetail = function(phone) {
                    try {
                        console.log('🔍 [FIX] viewReferrerDetail 调用, phone:', phone);
                        
                        // 检查数据
                        const data = window.dashboardData || (typeof dashboardData !== 'undefined' ? dashboardData : null);
                        console.log('📊 [FIX] dashboardData:', data);
                        console.log('📋 [FIX] drivers 数量:', data?.drivers?.length);
                        
                        if (!data || !data.drivers || data.drivers.length === 0) {
                            console.error('❌ [FIX] dashboardData.drivers 为空或未加载');
                            alert('数据未加载，请刷新页面后重试');
                            return;
                        }
                        
                        const referrer = data.drivers.find(d => d.phone === phone);
                        console.log('👤 [FIX] 找到的推荐人:', referrer);
                        
                        if (!referrer) {
                            console.error('❌ [FIX] 未找到推荐人，phone:', phone);
                            console.log('📋 [FIX] 可用的推荐人列表:', data.drivers.map(d => d.phone));
                            alert('未找到该推荐人信息，请刷新页面后重试');
                            return;
                        }
                        
                        // 调用原始函数
                        return originalViewReferrerDetail.call(this, phone);
                    } catch (error) {
                        console.warn('⚠️ [FIX] viewReferrerDetail 执行失败:', error);
                    }
                };
                
                console.log('✅ [FIX] viewReferrerDetail 已修复');
            } else {
                console.warn('⚠️ [FIX] viewReferrerDetail 函数不存在');
            }
        } catch (error) {
            console.warn('⚠️ [FIX] viewReferrerDetail 修复失败:', error);
        }
        
        // 修复2：确保 viewShipperOrders 函数正确处理数据
        try {
            if (typeof window.viewShipperOrders === 'function') {
                const originalViewShipperOrders = window.viewShipperOrders;
                
                window.viewShipperOrders = function(phone) {
                    try {
                        console.log('🔍 [FIX] viewShipperOrders 调用, phone:', phone);
                        
                        // 检查数据
                        const data = window.dashboardData || (typeof dashboardData !== 'undefined' ? dashboardData : null);
                        console.log('📊 [FIX] dashboardData:', data);
                        console.log('📋 [FIX] shippers 数量:', data?.shippers?.length);
                        
                        if (!data || !data.shippers || data.shippers.length === 0) {
                            console.error('❌ [FIX] dashboardData.shippers 为空或未加载');
                            alert('数据未加载，请刷新页面后重试');
                            return;
                        }
                        
                        const shipper = data.shippers.find(s => s.phone === phone);
                        console.log('👤 [FIX] 找到的货主:', shipper);
                        
                        if (!shipper) {
                            console.error('❌ [FIX] 未找到货主，phone:', phone);
                            alert('未找到该货主信息，请刷新页面后重试');
                            return;
                        }
                        
                        // 调用原始函数
                        return originalViewShipperOrders.call(this, phone);
                    } catch (error) {
                        console.warn('⚠️ [FIX] viewShipperOrders 执行失败:', error);
                    }
                };
                
                console.log('✅ [FIX] viewShipperOrders 已修复');
            } else {
                console.warn('⚠️ [FIX] viewShipperOrders 函数不存在');
            }
        } catch (error) {
            console.warn('⚠️ [FIX] viewShipperOrders 修复失败:', error);
        }
        
        console.log('✅ 抽屉修复补丁应用完成');
    } catch (error) {
        console.warn('⚠️ 抽屉修复补丁应用失败（不影响主流程）:', error);
    }
}, 2000);

console.log('✅ 抽屉修复补丁已加载');

