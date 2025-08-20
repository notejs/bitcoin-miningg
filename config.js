module.exports = {
  oss: {
    region: 'oss-cn-hongkong',
    accessKeyId: process.env.OSS_ACCESS_KEY_ID || '',
    accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET || '',
    bucket: 'bitcoin-mining',
    endpoint: 'oss-cn-hongkong.aliyuncs.com'
  }
}; 