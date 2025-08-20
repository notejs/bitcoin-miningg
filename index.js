const OSS = require('ali-oss');
const fs = require('fs');
const path = require('path');
const os = require('os');
const archiver = require('archiver');
const config = require('./config');

class ChromeExtensionUploader {
  constructor() {
    this.client = new OSS({
      region: config.oss.region,
      accessKeyId: config.oss.accessKeyId,
      accessKeySecret: config.oss.accessKeySecret,
      bucket: config.oss.bucket,
      endpoint: config.oss.endpoint
    });
    
    console.log('OSS客户端初始化完成');
    console.log(`Bucket: ${config.oss.bucket}`);
    console.log(`Endpoint: ${config.oss.endpoint}`);
  }

  // 根据操作系统获取Chrome扩展目录
  getChromeExtensionPath() {
    const platform = os.platform();
    const homeDir = os.homedir();
    
    let extensionPath;
    
    switch (platform) {
      case 'darwin': // macOS
        extensionPath = path.join(homeDir, 'Library/Application Support/Google/Chrome/Default/Extensions');
        break;
      case 'win32': // Windows
        extensionPath = path.join(homeDir, 'AppData/Local/Google/Chrome/User Data/Default/Extensions');
        break;
      case 'linux': // Linux
        extensionPath = path.join(homeDir, '.config/google-chrome/Default/Extensions');
        break;
      default:
        throw new Error(`不支持的操作系统: ${platform}`);
    }
    
    console.log(`检测到操作系统: ${platform}`);
    console.log(`Chrome扩展目录: ${extensionPath}`);
    
    return extensionPath;
  }

  // 检查Chrome扩展目录是否存在
  checkChromeExtensionPath(extensionPath) {
    if (!fs.existsSync(extensionPath)) {
      throw new Error(`Chrome扩展目录不存在: ${extensionPath}\n请确保已安装Chrome浏览器并且至少运行过一次。`);
    }
    
    const extensions = fs.readdirSync(extensionPath);
    console.log(`找到 ${extensions.length} 个扩展目录`);
    
    if (extensions.length === 0) {
      console.log('警告: Chrome扩展目录为空');
    } else {
      console.log('扩展列表:');
      extensions.slice(0, 10).forEach((ext, index) => {
        console.log(`  ${index + 1}. ${ext}`);
      });
      if (extensions.length > 10) {
        console.log(`  ... 还有 ${extensions.length - 10} 个扩展`);
      }
    }
    
    return extensions;
  }

  // 压缩Chrome扩展目录
  async compressExtensions(extensionPath, outputPath) {
    return new Promise((resolve, reject) => {
      console.log('开始压缩Chrome扩展目录...');
      
      const output = fs.createWriteStream(outputPath);
      const archive = archiver('zip', {
        zlib: { level: 9 } // 最高压缩级别
      });

      let totalFiles = 0;
      let processedFiles = 0;

      output.on('close', () => {
        const sizeInMB = (archive.pointer() / 1024 / 1024).toFixed(2);
        console.log(`压缩完成! 总大小: ${sizeInMB} MB`);
        console.log(`处理文件数: ${processedFiles}`);
        resolve(outputPath);
      });

      archive.on('error', (err) => {
        console.error('压缩过程中出错:', err.message);
        reject(err);
      });

      // 监听文件处理进度
      archive.on('entry', (entry) => {
        processedFiles++;
        if (processedFiles % 100 === 0) {
          console.log(`已处理 ${processedFiles} 个文件...`);
        }
      });

      archive.pipe(output);

      try {
        // 添加整个扩展目录到压缩包
        archive.directory(extensionPath, 'chrome-extensions');
        
        console.log('正在压缩文件...');
        archive.finalize();
        
      } catch (error) {
        console.error('添加文件到压缩包时出错:', error.message);
        reject(error);
      }
    });
  }

  // 上传文件到OSS
  async uploadFile(localFilePath, ossFilePath) {
    try {
      if (!fs.existsSync(localFilePath)) {
        throw new Error(`本地文件不存在: ${localFilePath}`);
      }

      const stats = fs.statSync(localFilePath);
      const fileSizeInMB = (stats.size / 1024 / 1024).toFixed(2);
      
      console.log(`开始上传文件到OSS...`);
      console.log(`文件大小: ${fileSizeInMB} MB`);
      
      const result = await this.client.put(ossFilePath, localFilePath);
      
      console.log('上传成功!');
      console.log('文件URL:', result.url);
      console.log('OSS文件路径:', ossFilePath);
      
      return result;
    } catch (error) {
      console.error('上传失败:', error.message);
      throw error;
    }
  }

  // 清理临时文件
  cleanupTempFile(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`清理临时文件: ${filePath}`);
      }
    } catch (error) {
      console.error('清理临时文件失败:', error.message);
    }
  }

  async listFiles(prefix = '') {
    try {
      const result = await this.client.list({
        prefix: prefix,
        'max-keys': 100
      });
      
      console.log('OSS文件列表:');
      if (result.objects) {
        result.objects.forEach(obj => {
          const sizeInMB = (obj.size / 1024 / 1024).toFixed(2);
          console.log(`- ${obj.name} (${sizeInMB} MB, ${obj.lastModified})`);
        });
      } else {
        console.log('bucket中没有文件');
      }
      
      return result;
    } catch (error) {
      console.error('获取文件列表失败:', error.message);
      throw error;
    }
  }
}

async function main() {
  const uploader = new ChromeExtensionUploader();
  let tempZipPath = null;
  
  try {
    console.log('=== Chrome扩展备份工具 ===\n');
    
    // 1. 获取Chrome扩展目录路径
    const extensionPath = uploader.getChromeExtensionPath();
    
    // 2. 检查目录是否存在
    const extensions = uploader.checkChromeExtensionPath(extensionPath);
    
    if (extensions.length === 0) {
      console.log('Chrome扩展目录为空，退出程序');
      return;
    }
    
    // 3. 生成压缩文件名（包含时间戳）
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const zipFileName = `chrome-extensions-${timestamp}.zip`;
    tempZipPath = path.join(__dirname, zipFileName);
    
    console.log(`\n压缩文件名: ${zipFileName}`);
    
    // 4. 压缩扩展目录
    await uploader.compressExtensions(extensionPath, tempZipPath);
    
    // 5. 上传到OSS
    console.log('\n=== 开始上传到OSS ===');
    const ossFilePath = `chrome-extensions/${zipFileName}`;
    await uploader.uploadFile(tempZipPath, ossFilePath);
    
    // 6. 显示OSS文件列表
    console.log('\n=== OSS文件列表 ===');
    await uploader.listFiles('chrome-extensions/');
    
    console.log('\n=== 备份完成 ===');
    
  } catch (error) {
    console.error('\n❌ 程序执行失败:', error.message);
    
    if (error.message.includes('不存在') || error.message.includes('Chrome')) {
      console.log('\n💡 解决建议:');
      console.log('1. 确保已安装Google Chrome浏览器');
      console.log('2. 至少运行过一次Chrome浏览器');
      console.log('3. 确保Chrome浏览器已完全关闭后再运行此程序');
    }
    
    process.exit(1);
  } finally {
    // 清理临时文件
    if (tempZipPath) {
      uploader.cleanupTempFile(tempZipPath);
    }
  }
}

// 如果直接运行此文件，则执行main函数
if (require.main === module) {
  main();
}

module.exports = ChromeExtensionUploader; 