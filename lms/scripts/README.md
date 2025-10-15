# 课程同步到RocketChat脚本

## 快速开始

1. **检查数据库结构**：
   ```bash
   cd lms/scripts
   node check-course-learn.js
   ```

2. **安装依赖**：
   ```bash
   npm install
   ```

3. **配置脚本**：
   - 编辑 `sync-courses-to-rocketchat.js` 中的 CONFIG 对象
   - 填入正确的RocketChat管理员凭证
   - 根据数据库检查结果配置正确的表名

4. **运行脚本**：
   ```bash
   npm start
   # 或者
   node sync-courses-to-rocketchat.js
   ```

## 配置说明

### RocketChat配置
```javascript
rocketChat: {
  baseURL: 'https://ec2.dev.xlearnedu.com:4000/api/v1',
  adminToken: '', // 需要填入RocketChat管理员token
  adminUserId: '', // 需要填入RocketChat管理员用户ID
}
```

**获取管理员凭证的步骤：**
1. 登录RocketChat管理员账号
2. 进入 "管理" -> "API" 
3. 创建新的个人访问令牌
4. 复制生成的Token和User ID

### 数据库配置

脚本已配置连接到您的MySQL数据库：
```javascript
database: {
  mysql: {
    host: '54.201.68.249',
    port: 3306,
    user: 'lms_api',
    password: 'xPLearnREduO@0@5D',
    database: 'lms' // 请根据实际情况修改
  },
  tables: {
    courses: 'Course', // 课程表名
    users: 'User', // 用户表名
    learn: 'Learn' // 学习记录表名（包含course_id和user_id）
  }
}
```

**重要**：请先运行 `check-database.js` 来确认Course、User和Learn表的结构。

## 脚本功能

1. **批量处理**：每批处理10个课程，避免API限制
2. **错误处理**：记录所有错误，不会因单个失败而停止
3. **日志记录**：详细的执行日志和统计信息
4. **重试机制**：批次间有延迟，避免API限制

## 执行结果

脚本会在 `scripts/` 目录下生成 `sync-log.txt` 日志文件，包含：
- 执行时间戳
- 详细的处理过程
- 成功/失败统计
- 错误详情

## 注意事项

1. **备份数据**：运行前请备份RocketChat数据
2. **测试环境**：建议先在测试环境运行
3. **权限检查**：确保管理员账号有足够权限
4. **网络连接**：确保能正常访问RocketChat服务器

## 用户密码同步与校验（单用户）

### 同步脚本：sync-password-one.js

- 将指定用户的 RC 密码重置为固定明文 `xlearn`（脚本内本地 bcrypt 后写入 Mongo）：
```powershell
cd lms\scripts
node .\sync-password-one.js --email user@example.com
```

- 写入“指定的 bcrypt 串”（不做本地哈希），用于对齐外部已生成的哈希：
  - Windows PowerShell（务必使用单引号，避免 $ 变量展开）：
```powershell
node .\sync-password-one.js --email ireneruan1022@gmail.com --set-bcrypt '$2b$10$nsBQfEPpv/K78tjpC57nOenq6bZhcW2j6NF6jR2eCXXyJL3qGWYBa'
```
  - Linux/macOS bash：
```bash
node ./sync-password-one.js --email ireneruan1022@gmail.com --set-bcrypt '$2b$10$nsBQfEPpv/K78tjpC57nOenq6bZhcW2j6NF6jR2eCXXyJL3qGWYBa'
```

说明：
- bcrypt 每次哈希使用随机盐，因此“同一明文”得到的哈希不同属正常；校验时服务器会用存储串中的盐比对。
- 传入 `--set-bcrypt` 时，脚本会先校验格式（形如 `$2b$10$...` 共 60 字符）。PowerShell 下请使用单引号，避免 `$` 变量展开导致校验失败。

### 只读校验脚本：inspect-user-hash.js

查看用户当前哈希与状态：
```powershell
node .\inspect-user-hash.js --username xlearn_irener_berkeley_edu
# 或按邮箱（若文档结构中保留了真实邮箱）
node .\inspect-user-hash.js --email user@example.com
```
