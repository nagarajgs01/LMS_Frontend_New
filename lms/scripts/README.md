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
