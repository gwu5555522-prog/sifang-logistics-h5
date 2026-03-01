// 调试补丁 - 用于诊断抽屉问题
console.log('🔧 调试补丁已加载');

// 监听所有点击事件
document.addEventListener('click', function(e) {
    const target = e.target;
    
    // 检查是否点击了推荐人头像或名称
    if (target.closest('[onclick*="viewReferrerDetail"]')) {
        console.log('🖱️ 点击了推荐人元素');
        console.log('📊 当前 dashboardData:', window.dashboardData);
        console.log('📋 推荐人列表:', window.dashboardData?.drivers);
    }
    
    // 检查是否点击了货主头像或名称
    if (target.closest('[onclick*="viewShipperOrders"]')) {
        console.log('🖱️ 点击了货主元素');
        console.log('📊 当前 dashboardData:', window.dashboardData);
        console.log('📋 货主列表:', window.dashboardData?.shippers);
    }
}, true);

// 包装 viewReferrerDetail 函数
if (window.viewReferrerDetail) {
    const originalViewReferrerDetail = window.viewReferrerDetail;
    window.viewReferrerDetail = function(phone) {
        console.log('🔍 [DEBUG] viewReferrerDetail 被调用, phone:', phone);
        console.log('📊 [DEBUG] dashboardData:', window.dashboardData);
        console.log('📋 [DEBUG] drivers:', window.dashboardData?.drivers);
        
        const referrer = window.dashboardData?.drivers?.find(d => d.phone === phone);
        console.log('👤 [DEBUG] 找到的推荐人:', referrer);
        
        return originalViewReferrerDetail.call(this, phone);
    };
    console.log('✅ viewReferrerDetail 已被包装');
}

// 包装 viewShipperOrders 函数
if (window.viewShipperOrders) {
    const originalViewShipperOrders = window.viewShipperOrders;
    window.viewShipperOrders = function(phone) {
        console.log('🔍 [DEBUG] viewShipperOrders 被调用, phone:', phone);
        console.log('📊 [DEBUG] dashboardData:', window.dashboardData);
        console.log('📋 [DEBUG] shippers:', window.dashboardData?.shippers);
        
        const shipper = window.dashboardData?.shippers?.find(s => s.phone === phone);
        console.log('👤 [DEBUG] 找到的货主:', shipper);
        console.log('📝 [DEBUG] 货主备注名:', shipper?.name);
        
        return originalViewShipperOrders.call(this, phone);
    };
    console.log('✅ viewShipperOrders 已被包装');
}

// 延迟包装（等待函数加载）
setTimeout(() => {
    if (window.viewReferrerDetail && !window.viewReferrerDetail.toString().includes('DEBUG')) {
        const originalViewReferrerDetail = window.viewReferrerDetail;
        window.viewReferrerDetail = function(phone) {
            console.log('🔍 [DEBUG] viewReferrerDetail 被调用, phone:', phone);
            console.log('📊 [DEBUG] dashboardData:', window.dashboardData);
            console.log('📋 [DEBUG] drivers:', window.dashboardData?.drivers);
            
            const referrer = window.dashboardData?.drivers?.find(d => d.phone === phone);
            console.log('👤 [DEBUG] 找到的推荐人:', referrer);
            
            return originalViewReferrerDetail.call(this, phone);
        };
        console.log('✅ viewReferrerDetail 已被延迟包装');
    }
    
    if (window.viewShipperOrders && !window.viewShipperOrders.toString().includes('DEBUG')) {
        const originalViewShipperOrders = window.viewShipperOrders;
        window.viewShipperOrders = function(phone) {
            console.log('🔍 [DEBUG] viewShipperOrders 被调用, phone:', phone);
            console.log('📊 [DEBUG] dashboardData:', window.dashboardData);
            console.log('📋 [DEBUG] shippers:', window.dashboardData?.shippers);
            
            const shipper = window.dashboardData?.shippers?.find(s => s.phone === phone);
            console.log('👤 [DEBUG] 找到的货主:', shipper);
            console.log('📝 [DEBUG] 货主备注名:', shipper?.name);
            
            return originalViewShipperOrders.call(this, phone);
        };
        console.log('✅ viewShipperOrders 已被延迟包装');
    }
}, 1000);

console.log('🔧 调试补丁初始化完成');





















