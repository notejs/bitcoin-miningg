# Bitcoin Mining

这个项目用于自动备份Chrome浏览器扩展到阿里云OSS存储。

## 🚀 功能特点

- 🔍 **自动检测**: 根据操作系统自动找到Chrome扩展目录
- 📦 **智能压缩**: 将所有扩展打包成ZIP文件，节省存储空间
- ☁️ **云端备份**: 自动上传到阿里云OSS进行安全存储
- 🕒 **时间戳**: 备份文件包含时间戳，避免覆盖
- 🧹 **自动清理**: 完成后自动删除本地临时文件
- 📊 **进度显示**: 实时显示压缩和上传进度

## 📋 系统要求

- Node.js 12.0 或更高版本
- Google Chrome 浏览器
- 支持的操作系统：
  - ✅ macOS
  - ✅ Windows
  - ✅ Linux

## 📁 Chrome扩展目录位置

程序会自动检测以下位置：

- **macOS**: `~/Library/Application Support/Google/Chrome/Default/Extensions/`
- **Windows**: `%LOCALAPPDATA%\Google\Chrome\User Data\Default\Extensions\`
- **Linux**: `~/.config/google-chrome/Default/Extensions/`

## 🛠️ 安装和使用

### 1. 安装依赖
```bash
npm install
```

### 2. 配置OSS访问凭证

#### 方法1: 环境变量（推荐）
```bash
export OSS_ACCESS_KEY_ID="你的AccessKey ID"
export OSS_ACCESS_KEY_SECRET="你的AccessKey Secret"
```

#### 方法2: 直接修改 config.js
编辑 `config.js` 文件，将 `YOUR_ACCESS_KEY_ID` 和 `YOUR_ACCESS_KEY_SECRET` 替换为你的实际凭证。

### 3. 运行备份
```bash
npm start
# 或者
npm run upload
# 或者
node index.js
```

## 📦 OSS配置信息

- **Bucket名称**: bitcoin-mining
- **地域**: 中国香港
- **Endpoint**: oss-cn-hongkong.aliyuncs.com
- **存储类型**: 标准存储
- **读写权限**: 私有

## 📂 项目结构

```
bitcoin-mining/
├── package.json              # 项目配置和依赖
├── config.js                 # OSS配置文件
├── index.js                  # 主要备份逻辑
├── test.js                   # 测试文件
└── README.md                 # 项目说明文档
```

## 🎯 使用示例

运行程序后，你会看到类似以下的输出：

```
=== Chrome扩展备份工具 ===

检测到操作系统: darwin
Chrome扩展目录: /Users/username/Library/Application Support/Google/Chrome/Default/Extensions
找到 15 个扩展目录
扩展列表:
  1. abcdefghijklmnop
  2. bcdefghijklmnopq
  3. cdefghijklmnopqr
  ...

压缩文件名: chrome-extensions-2024-01-15T10-30-45.zip
开始压缩Chrome扩展目录...
已处理 100 个文件...
已处理 200 个文件...
压缩完成! 总大小: 25.67 MB
处理文件数: 342

=== 开始上传到OSS ===
开始上传文件到OSS...
文件大小: 25.67 MB
上传成功!
文件URL: https://bitcoin-mining.oss-cn-hongkong.aliyuncs.com/chrome-extensions/chrome-extensions-2024-01-15T10-30-45.zip
OSS文件路径: chrome-extensions/chrome-extensions-2024-01-15T10-30-45.zip

=== OSS文件列表 ===
OSS文件列表:
- chrome-extensions/chrome-extensions-2024-01-15T10-30-45.zip (25.67 MB, 2024-01-15T10:30:45.000Z)

清理临时文件: /path/to/chrome-extensions-2024-01-15T10-30-45.zip

=== 备份完成 ===
```

## 📦 依赖包说明

- **ali-oss**: 阿里云OSS SDK，用于文件上传
- **archiver**: 文件压缩库，用于创建ZIP压缩包
- **fs/path/os**: Node.js内置模块，用于文件和系统操作

## 🔐 获取阿里云访问凭证

1. 登录 [阿里云控制台](https://ram.console.aliyun.com/users)
2. 进入 RAM 访问控制
3. 创建用户并授予 OSS 相关权限
4. 创建 AccessKey，获取 AccessKey ID 和 AccessKey Secret

## ⚠️ 注意事项

- 建议在Chrome浏览器完全关闭后运行备份程序
- 扩展文件可能较大，首次备份可能需要一些时间
- 备份文件存储在OSS的 `chrome-extensions/` 目录下
- 每次备份都会生成新的文件，不会覆盖之前的备份
- 程序会自动清理本地临时文件

## 🔒 安全提醒

- 不要将 AccessKey 信息提交到版本控制系统
- 建议使用环境变量来配置敏感信息
- 定期更换 AccessKey 以确保安全
- Chrome扩展可能包含敏感信息，请妥善保管备份文件

## 🐛 故障排除

如果遇到以下错误：

### Chrome扩展目录不存在
```
解决方案:
1. 确保已安装Google Chrome浏览器
2. 至少运行过一次Chrome浏览器
3. 检查Chrome浏览器是否使用默认配置文件
```

### 权限错误
```
解决方案:
1. 确保OSS AccessKey权限正确
2. 检查bucket名称和endpoint是否正确
3. 确认网络连接正常
``` 