# 完整课程同步脚本使用指南

## 脚本功能

`complete-sync-all-courses.js` 是一个完整的课程同步脚本，用于将MySQL数据库中的所有课程、学生和教师数据同步到RocketChat。

### 主要功能：

1. **课程房间创建** - 为每个课程创建RocketChat聊天室
2. **学生同步** - 将课程学生添加到对应聊天室
3. **教师同步** - 将课程教师添加到对应聊天室并分配教师角色
4. **用户房间列表更新** - 更新每个用户的rooms字段，确保在界面中正确显示
5. **重复检测** - 避免重复创建房间或添加用户

## 配置要求

### 1. SSH配置
```javascript
ssh: {
  host: '54.201.68.249',
  port: 22,
  username: 'ubuntu',
  privateKeyPath: 'C:\\Users\\Irene\\xlearnedu_west2.pem',
  passphrase: '88888888'
}
```

### 2. MySQL配置
```javascript
mysql: {
  host: '127.0.0.1',
  port: 3306,
  user: 'lms_api',
  password: 'xLearnEdu@0@5',
  database: 'lms'
}
```

### 3. MongoDB配置
```javascript
mongodb: {
  remoteHost: '127.0.0.1',
  remotePort: 27017,
  database: 'rocketchat'
}
```

## 数据库表结构要求

### MySQL表：
- **Course表**: `id`, `name`, `description`
- **User表**: `id`, `email`, `name`
- **Learn表**: `course_id`, `user_id` (学生-课程关系)
- **Teach表**: `course_id`, `user_id` (教师-课程关系)

### MongoDB集合：
- **rocketchat_room**: 存储聊天室信息
- **users**: 存储用户信息

## 运行脚本

```bash
cd lms/scripts
node complete-sync-all-courses.js
```

## 脚本执行流程

### 1. 连接建立
- 建立SSH隧道连接到MySQL和MongoDB
- 验证数据库连接

### 2. 课程处理
- 获取所有有效课程（name不为空）
- 为每个课程创建或获取RocketChat房间
- 房间命名规则: `course-{id}-{name}`

### 3. 学生同步
- 查询Learn表获取课程学生关系
- 创建或获取学生RocketChat账户
- 将学生添加到对应课程房间
- 默认密码: `password123`

### 4. 教师同步
- 查询Teach表获取课程教师关系
- 创建或获取教师RocketChat账户
- 为教师分配`teacher`角色
- 将教师添加到对应课程房间

### 5. 房间列表更新
- 更新每个用户的`rooms`字段
- 确保用户在RocketChat界面中看到正确的课程房间

## 重复检测机制

### 房间重复检测
- 检查房间名称是否已存在
- 已存在的房间跳过创建，直接使用

### 用户重复检测
- 检查用户邮箱是否已存在
- 已存在的用户跳过创建，直接使用

### 房间成员重复检测
- 检查用户是否已在房间成员列表中
- 已在房间的用户跳过添加

## 输出统计

脚本执行完成后会显示详细统计信息：

```
🎉 完整同步完成！
📊 最终统计结果:
  📚 处理课程: 59
  🏠 创建房间: 46
  ⏭️  跳过房间: 13
  👥 添加学生: 120
  ⏭️  跳过学生: 51
  👨‍🏫 添加教师: 8
  ⏭️  跳过教师: 23
  🔄 更新用户: 46
```

## 错误处理

- 所有错误都会被捕获并记录
- 单个用户或课程的错误不会影响整体执行
- 错误详情会在最终统计中显示

## 安全特性

- 使用SSH隧道确保数据库连接安全
- 密码使用bcrypt加密存储
- 输入验证防止SQL注入

## 注意事项

1. **备份数据**: 运行前建议备份MongoDB数据
2. **权限检查**: 确保SSH密钥和数据库用户有足够权限
3. **网络稳定**: 确保网络连接稳定，避免SSH隧道中断
4. **资源监控**: 大量数据处理时注意服务器资源使用情况

## 故障排除

### 常见错误：

1. **SSH连接失败**
   - 检查SSH密钥路径和权限
   - 验证服务器地址和端口

2. **数据库连接失败**
   - 检查数据库用户权限
   - 验证数据库名称和表结构

3. **MongoDB连接超时**
   - 检查MongoDB服务状态
   - 验证网络连接

### 调试建议：

1. 使用`check-config.js`验证配置
2. 使用`simple-ssh-check.js`测试SSH连接
3. 使用`check-rocketchat-mongo-simple.js`测试MongoDB连接

## 相关脚本

- `check-config.js` - 配置验证
- `simple-ssh-check.js` - SSH连接测试
- `check-rocketchat-mongo-simple.js` - MongoDB连接测试
- `create-all-courses-rooms.js` - 基础房间创建脚本
- `add-teachers-to-rooms.js` - 教师添加脚本
- `update-user-rooms.js` - 用户房间列表更新脚本
