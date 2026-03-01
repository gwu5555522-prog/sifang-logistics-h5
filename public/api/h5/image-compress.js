/**
 * 图片压缩工具
 * @param {File} file - 原始图片文件
 * @param {Object} options - 压缩选项
 * @returns {Promise<File>} - 压缩后的图片文件
 */
window.compressImage = function(file, options = {}) {
    return new Promise((resolve, reject) => {
        // 默认配置
        const config = {
            maxWidth: options.maxWidth || 1920,      // 最大宽度
            maxHeight: options.maxHeight || 1920,    // 最大高度
            quality: options.quality || 0.85,        // 压缩质量 0-1
            mimeType: options.mimeType || 'image/jpeg' // 输出格式
        };
        
        console.log('📸 开始压缩图片:', file.name);
        console.log('   - 原始大小:', (file.size / 1024 / 1024).toFixed(2), 'MB');
        
        // 检查文件类型
        if (!file.type.startsWith('image/')) {
            console.warn('⚠️ 不是图片文件，跳过压缩');
            resolve(file);
            return;
        }
        
        // 如果文件小于100KB，不压缩
        if (file.size < 100 * 1024) {
            console.log('✅ 文件已经很小，无需压缩');
            resolve(file);
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const img = new Image();
            
            img.onload = function() {
                console.log('   - 原始尺寸:', img.width, 'x', img.height);
                
                // 计算压缩后的尺寸
                let width = img.width;
                let height = img.height;
                
                if (width > config.maxWidth || height > config.maxHeight) {
                    const ratio = Math.min(config.maxWidth / width, config.maxHeight / height);
                    width = Math.floor(width * ratio);
                    height = Math.floor(height * ratio);
                }
                
                console.log('   - 压缩尺寸:', width, 'x', height);
                
                // 创建canvas
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                
                const ctx = canvas.getContext('2d');
                
                // 绘制图片
                ctx.drawImage(img, 0, 0, width, height);
                
                // 转换为Blob
                canvas.toBlob(function(blob) {
                    if (!blob) {
                        reject(new Error('图片压缩失败'));
                        return;
                    }
                    
                    console.log('   - 压缩后大小:', (blob.size / 1024 / 1024).toFixed(2), 'MB');
                    console.log('   - 压缩率:', ((1 - blob.size / file.size) * 100).toFixed(1), '%');
                    
                    // 创建新的File对象
                    const compressedFile = new File([blob], file.name, {
                        type: config.mimeType,
                        lastModified: Date.now()
                    });
                    
                    console.log('✅ 图片压缩完成');
                    resolve(compressedFile);
                }, config.mimeType, config.quality);
            };
            
            img.onerror = function() {
                reject(new Error('图片加载失败'));
            };
            
            img.src = e.target.result;
        };
        
        reader.onerror = function() {
            reject(new Error('文件读取失败'));
        };
        
        reader.readAsDataURL(file);
    });
};

/**
 * 批量压缩图片
 * @param {FileList|Array} files - 图片文件列表
 * @param {Object} options - 压缩选项
 * @returns {Promise<Array>} - 压缩后的图片文件数组
 */
window.compressImages = async function(files, options = {}) {
    console.log('📸 批量压缩', files.length, '张图片');
    
    const compressedFiles = [];
    
    for (let i = 0; i < files.length; i++) {
        try {
            const compressed = await window.compressImage(files[i], options);
            compressedFiles.push(compressed);
        } catch (error) {
            console.error('❌ 压缩失败:', files[i].name, error);
            // 压缩失败时使用原图
            compressedFiles.push(files[i]);
        }
    }
    
    console.log('✅ 批量压缩完成');
    return compressedFiles;
};

/**
 * 为文件输入框添加自动压缩功能
 * @param {string} inputId - 文件输入框的ID
 * @param {Object} options - 压缩选项
 */
window.enableAutoCompress = function(inputId, options = {}) {
    const input = document.getElementById(inputId);
    if (!input) {
        console.error('❌ 未找到文件输入框:', inputId);
        return;
    }
    
    input.addEventListener('change', async function(e) {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;
        
        console.log('🔄 自动压缩已触发');
        
        try {
            const compressedFiles = await window.compressImages(files, options);
            
            // 创建新的DataTransfer对象
            const dataTransfer = new DataTransfer();
            compressedFiles.forEach(file => dataTransfer.items.add(file));
            
            // 替换文件输入框的文件
            input.files = dataTransfer.files;
            
            console.log('✅ 文件已替换为压缩版本');
        } catch (error) {
            console.error('❌ 自动压缩失败:', error);
        }
    });
    
    console.log('✅ 已为', inputId, '启用自动压缩');
};

console.log('✅ 图片压缩工具已加载');

// 全局监听所有文件输入框的变化，自动压缩图片
document.addEventListener('change', async function(e) {
    const target = e.target;
    
    // 只处理 type="file" 的输入框
    if (target.tagName !== 'INPUT' || target.type !== 'file') {
        return;
    }
    
    const files = Array.from(target.files);
    if (files.length === 0) return;
    
    // 检查是否有图片文件
    const hasImages = files.some(f => f.type.startsWith('image/'));
    if (!hasImages) return;
    
    console.log('🔄 检测到图片上传，自动压缩中...');
    
    try {
        const compressedFiles = await window.compressImages(files);
        
        // 创建新的 DataTransfer 对象
        const dataTransfer = new DataTransfer();
        compressedFiles.forEach(file => dataTransfer.items.add(file));
        
        // 替换文件输入框的文件
        target.files = dataTransfer.files;
        
        console.log('✅ 文件已自动压缩');
    } catch (error) {
        console.error('❌ 自动压缩失败:', error);
    }
}, true); // 使用捕获阶段，确保在其他监听器之前执行

console.log('✅ 已启用全局图片自动压缩');

