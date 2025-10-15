#!/usr/bin/env node

/**
 * 完整的课程同步脚本 - 修复版本
 * 功能：
 * 1. 将所有课程创建为RocketChat房间（避免重复）
 * 2. 将所有学生添加到对应课程房间（避免重复）
 * 3. 将所有教师添加到对应课程房间（避免重复）
 * 4. 更新所有用户的__rooms列表（使用正确的字段名）
 * 5. 课程名转换为全英文
 */

const { Client } = require('ssh2');
const { MongoClient } = require('mongodb');
const mysql = require('mysql2/promise');
const net = require('net');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const CONFIG = {
  ssh: {
    host: '54.201.68.249',
    port: 22,
    username: 'ubuntu',
    privateKeyPath: 'C:\\Users\\Irene\\xlearnedu_west2.pem',
    passphrase: '88888888'
  },
  mysql: {
    host: '127.0.0.1',
    port: 3306,
    user: 'lms_api',
    password: 'xLearnEdu@0@5',
    database: 'lms'
  },
  mongodb: {
    remoteHost: '127.0.0.1',
    remotePort: 27017,
    database: 'rocketchat'
  }
};

class CompleteSyncManager {
  constructor() {
    this.sshClient = new Client();
    this.mongoClient = null;
    this.mysqlConnection = null;
    this.localForwardServer = null;
    this.localPort = 0;
    this.stats = {
      coursesProcessed: 0,
      roomsCreated: 0,
      roomsSkipped: 0,
      studentsAdded: 0,
      studentsSkipped: 0,
      teachersAdded: 0,
      teachersSkipped: 0,
      usersUpdated: 0,
      errors: []
    };
  }

  async connectDatabases() {
    console.log('🔗 建立数据库连接...');

    // 建立SSH连接
    await new Promise((resolve, reject) => {
      this.sshClient.on('ready', () => {
        console.log('✅ SSH连接成功');

        // 建立MongoDB隧道
        this.localForwardServer = net.createServer(socket => {
          this.sshClient.forwardOut(
            '127.0.0.1',
            this.localPort,
            CONFIG.mongodb.remoteHost,
            CONFIG.mongodb.remotePort,
            (err, stream) => {
              if (err) {
                console.error('❌ MongoDB SSH forwardOut 失败:', err);
                socket.end();
                return;
              }
              socket.pipe(stream).pipe(socket);
            }
          );
        }).listen(0, '127.0.0.1', () => {
          this.localPort = this.localForwardServer.address().port;
          console.log(`✅ MongoDB SSH隧道建立成功: 127.0.0.1:${this.localPort} -> ${CONFIG.mongodb.remoteHost}:${CONFIG.mongodb.remotePort}`);
          resolve();
        }).on('error', reject);
      }).on('error', reject).connect({
        host: CONFIG.ssh.host,
        port: CONFIG.ssh.port,
        username: CONFIG.ssh.username,
        privateKey: fs.readFileSync(CONFIG.ssh.privateKeyPath),
        passphrase: CONFIG.ssh.passphrase
      });
    });

    // 连接MySQL (使用SSH隧道)
    console.log('🔍 连接MySQL...');
    this.mysqlConnection = await mysql.createConnection({
      host: CONFIG.ssh.host,
      port: 3306,
      user: CONFIG.mysql.user,
      password: CONFIG.mysql.password,
      database: CONFIG.mysql.database
    });
    console.log('✅ MySQL连接成功！');

    // 连接MongoDB
    const mongoUrl = `mongodb://127.0.0.1:${this.localPort}/${CONFIG.mongodb.database}?directConnection=true`;
    console.log(`🔍 连接MongoDB: ${mongoUrl}`);
    
    this.mongoClient = new MongoClient(mongoUrl, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 5000,
    });
    
    await this.mongoClient.connect();
    console.log('✅ MongoDB连接成功！');
  }

  async getAllCourses() {
    console.log('\n📚 获取所有课程...');
    const [rows] = await this.mysqlConnection.execute(`
      SELECT id, name 
      FROM Course 
      WHERE name IS NOT NULL AND name != ''
      ORDER BY id
    `);
    console.log(`✅ 找到 ${rows.length} 个课程`);
    return rows;
  }

  // 将课程名转换为全英文
  translateCourseName(name) {
    const translations = {
      '测试': 'test',
      '课程': 'course',
      '计算机科学': 'computer-science',
      '数据科学': 'data-science',
      '机器学习': 'machine-learning',
      '数据结构': 'data-structures',
      '网络处理器': 'network-processor',
      '设计和编程': 'design-and-programming',
      '专业实习': 'professional-practicum',
      '云计算': 'cloud-computing',
      '分布式系统': 'distributed-system',
      '概率': 'probability',
      '人类生物学': 'human-biology',
      '细胞到系统': 'cells-to-systems',
      'Python': 'python',
      'Java': 'java',
      'C\\+\\+': 'cpp',
      'JavaScript': 'javascript',
      'HTML': 'html',
      'CSS': 'css',
      '数据库': 'database',
      '算法': 'algorithms',
      '软件工程': 'software-engineering',
      '人工智能': 'artificial-intelligence',
      '深度学习': 'deep-learning',
      '神经网络': 'neural-networks',
      '操作系统': 'operating-systems',
      '计算机网络': 'computer-networks',
      '信息安全': 'information-security',
      '移动应用开发': 'mobile-app-development',
      '网页开发': 'web-development',
      '游戏开发': 'game-development',
      '数据分析': 'data-analysis',
      '统计': 'statistics',
      '数学': 'mathematics',
      '物理': 'physics',
      '化学': 'chemistry',
      '生物': 'biology',
      '英语': 'english',
      '历史': 'history',
      '地理': 'geography',
      '经济': 'economics',
      '管理': 'management',
      '市场营销': 'marketing',
      '金融': 'finance',
      '会计': 'accounting',
      '法律': 'law',
      '心理学': 'psychology',
      '社会学': 'sociology',
      '哲学': 'philosophy',
      '艺术': 'art',
      '音乐': 'music',
      '体育': 'physical-education',
      '医学': 'medicine',
      '护理': 'nursing',
      '工程': 'engineering',
      '建筑': 'architecture',
      '设计': 'design',
      '商业': 'business',
      '教育': 'education',
      '新闻': 'journalism',
      '传播': 'communication',
      '政治': 'politics',
      '国际关系': 'international-relations'
    };

    let translatedName = name;
    
    // 替换中文词汇
    for (const [chinese, english] of Object.entries(translations)) {
      translatedName = translatedName.replace(new RegExp(chinese, 'gi'), english);
    }
    
    // 清理特殊字符，只保留字母、数字和连字符
    return translatedName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  async createOrGetRoom(course) {
    const englishName = this.translateCourseName(course.name);
    const roomName = `course-${course.id}-${englishName}`;
    
    const db = this.mongoClient.db(CONFIG.mongodb.database);
    const roomsCollection = db.collection('rocketchat_room');

    // 检查房间是否已存在
    const existingRoom = await roomsCollection.findOne({
      name: roomName,
      t: 'c' // channel type
    });

    if (existingRoom) {
      console.log(`  ⏭️  房间已存在: ${roomName} (_id=${existingRoom._id})`);
      this.stats.roomsSkipped++;
      return existingRoom;
    }

    // 创建新房间
    const newRoom = {
      _id: `course-${course.id}`,
      name: roomName,
      fname: course.name,
      t: 'c', // channel type
      msgs: 0,
      usersCount: 0,
      u: {
        _id: 'E3AccjmXgZHA8Jxee', // admin user ID
        username: 'leicui'
      },
      ts: new Date(),
      _updatedAt: new Date(),
      topic: course.name,
      description: course.name,
      default: false,
      sysMes: true,
      uids: [],
      usernames: [],
      broadcast: false,
      encrypted: false,
      e2eKeyId: '',
      avatarETag: '',
      tokenpass: '',
      teamId: '',
      teamDefault: false,
      prid: '',
      announcement: '',
      announcementDetails: null,
      muted: [],
      unmuted: [],
      autoTranslate: false,
      autoTranslateLanguage: '',
      retention: {
        enabled: false,
        maxAge: 30,
        excludePinned: false,
        filesOnly: false
      }
    };

    const insertRes = await roomsCollection.insertOne(newRoom);
    console.log(`  ✅ 创建房间: ${roomName} (_id=${newRoom._id}) ack=${insertRes.acknowledged}`);
    this.stats.roomsCreated++;
    return newRoom;
  }

  async createOrGetUser(email, name) {
    const db = this.mongoClient.db(CONFIG.mongodb.database);
    const usersCollection = db.collection('users');

    // 检查用户是否已存在
    let user = await usersCollection.findOne({
      emails: { $elemMatch: { address: email } }
    });

    if (user) {
      const emailLower = (email || '').toLowerCase();
      if (user.username !== emailLower) {
        try {
          await usersCollection.updateOne(
            { _id: user._id },
            { $set: { username: emailLower, _updatedAt: new Date() } }
          );
          user.username = emailLower;
          console.log(`  ✏️  更新现有用户username为邮箱: ${emailLower}`);
        } catch (e) {
          if (e && e.code === 11000) {
            console.log(`  ⚠️  username唯一性冲突，保留原username: ${user.username}`);
          } else {
            throw e;
          }
        }
      }
      console.log(`  🔎  已存在用户: ${email} (_id=${user._id}, username=${user.username})`);
      return user;
    }

    // 创建新用户
    const hashedPassword = await bcrypt.hash('password123', 10);
    const newUser = {
      _id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      services: {
        password: {
          bcrypt: hashedPassword
        }
      },
      emails: [{
        address: email,
        verified: true
      }],
      name: name || email.split('@')[0],
      username: (email || '').toLowerCase(),
      roles: ['user'],
      active: true,
      type: 'user',
      _updatedAt: new Date(),
      status: 'online',
      statusConnection: 'online',
      lastLogin: new Date(),
      statusDefault: 'online',
      utcOffset: 0,
      settings: {
        preferences: {
          enableAutoAway: true,
          idleTimeLimit: 300,
          desktopNotifications: 'all',
          soundNotifications: 'all',
          emailNotifications: 'mentions',
          unreadAlert: true,
          useEmojis: true,
          convertAsciiEmoji: true,
          saveMobileBandwidth: true,
          collapseMediaByDefault: false,
          autoImageLoad: true,
          emailNotificationMode: 'mentions',
          desktopNotificationDuration: 3000,
          viewMode: 0,
          hideUsernames: false,
          hideRoles: false,
          hideAvatars: false,
          sidebarGroupByType: true,
          sidebarShowFavorites: true,
          sidebarShowUnread: true,
          sidebarSortby: 'activity',
          sidebarViewMode: 'medium',
          sidebarDisplayAvatar: true,
          sidebarShowDiscussion: true,
          newRoomNotification: 'door',
          newMessageNotification: 'chime',
          muteFocusedConversations: true,
          notificationsSoundVolume: 100
        }
      },
      language: 'en',
      rooms: [],
      __rooms: [],
      importIds: [],
      requirePasswordChange: false,
      passwordReset: {
        token: '',
        when: null
      }
    };

    const ures = await usersCollection.insertOne(newUser);
    console.log(`  ✅ 创建用户: ${email} (_id=${newUser._id}, username=${newUser.username}) ack=${ures.acknowledged}`);
    return newUser;
  }

  async addUserToRoom(room, user, role = 'user') {
    const db = this.mongoClient.db(CONFIG.mongodb.database);
    const roomsCollection = db.collection('rocketchat_room');
    const subsCollection = db.collection('rocketchat_subscription');

    // 检查用户是否已在房间中
    if (room.uids && room.uids.includes(user._id)) {
      console.log(`    ⏭️  用户已在房间中: ${user.emails[0].address}`);
      return false;
    }

    // 添加用户到房间
    console.log(`    🔧 准备加入房间: rid=${room._id}, userId=${user._id}, username=${user.username}, role=${role}`);
    const updateData = {
      $addToSet: {
        uids: user._id,
        usernames: user.username
      },
      $inc: { usersCount: 1 }
    };

    // 如果是教师，添加教师角色
    if (role === 'teacher') {
      updateData.$addToSet = updateData.$addToSet || {};
      updateData.$addToSet['roles.teacher'] = user._id;
    }

    const roomUpd = await roomsCollection.updateOne(
      { _id: room._id },
      updateData
    );
    console.log(`    🧮 房间更新: matched=${roomUpd.matchedCount} modified=${roomUpd.modifiedCount}`);

    // Ensure a subscription exists so the room shows up in UI (channels.list.joined)
    const now = new Date();
    const baseSetOnInsert = {
      rid: room._id,
      t: room.t || 'c',
      name: room.name,
      fname: room.fname || room.name,
      u: { _id: user._id, username: user.username },
      open: true,
      alert: false,
      unread: 0,
      ts: now,
      ls: new Date(0),
      _updatedAt: now,
      roles: role === 'teacher' ? ['owner'] : []
    };

    // Two-step upsert to avoid $set and $setOnInsert conflicts
    const subFilter = { rid: room._id, 'u._id': user._id };

    const updateExisting = {
      $set: {
        name: room.name,
        fname: room.fname || room.name,
        open: true,
        _updatedAt: now,
        'u.username': user.username
      }
    };
    if (role === 'teacher') {
      updateExisting.$addToSet = { roles: 'owner' };
    }

    const subUpd1 = await subsCollection.updateOne(subFilter, updateExisting, { upsert: false });
    let matched = subUpd1.matchedCount;
    let modified = subUpd1.modifiedCount;
    let upserted = null;

    if (matched === 0) {
      const insertUpdate = { $setOnInsert: baseSetOnInsert };
      const subUpd2 = await subsCollection.updateOne(subFilter, insertUpdate, { upsert: true });
      matched = subUpd2.matchedCount;
      modified = subUpd2.modifiedCount;
      upserted = subUpd2.upsertedId ? JSON.stringify(subUpd2.upsertedId) : null;
    }

    console.log(`    📬 订阅更新: matched=${matched} modified=${modified} upserted=${upserted || 'null'}`);

    // 读取订阅回显一条（便于定位错库/错 rid）
    const sub = await subsCollection.findOne({ rid: room._id, 'u._id': user._id }, { projection: { rid: 1, t: 1, name: 1, fname: 1, 'u._id': 1, 'u.username': 1, roles: 1 } });
    console.log(`    🔎 订阅确认:`, sub);

    console.log(`    ✅ 添加用户到房间并创建订阅: ${user.emails[0].address} (${role})`);
    return true;
  }

  async syncStudentsToRoom(room, courseId) {
    console.log(`  👥 同步学生到房间: ${room.name}`);

    const [students] = await this.mysqlConnection.execute(`
      SELECT u.id, u.email, u.name
      FROM Learn l
      JOIN User u ON l.user_id = u.id
      WHERE l.course_id = ? AND u.email IS NOT NULL AND u.email != ''
    `, [courseId]);

    let addedCount = 0;
    let skippedCount = 0;

    for (const student of students) {
      try {
        const user = await this.createOrGetUser(student.email, student.name);
        const wasAdded = await this.addUserToRoom(room, user, 'user');
        
        if (wasAdded) {
          addedCount++;
          this.stats.studentsAdded++;
        } else {
          skippedCount++;
          this.stats.studentsSkipped++;
        }
      } catch (error) {
        console.log(`    ❌ 处理学生失败: ${student.email} - ${error.message}`);
        this.stats.errors.push(`学生 ${student.email}: ${error.message}`);
      }
    }

    console.log(`    📊 学生同步结果: 添加 ${addedCount}, 跳过 ${skippedCount}`);
  }

  async syncTeachersToRoom(room, courseId) {
    console.log(`  👨‍🏫 同步教师到房间: ${room.name}`);

    const [teachers] = await this.mysqlConnection.execute(`
      SELECT u.id, u.email, u.name
      FROM Teach t
      JOIN User u ON t.user_id = u.id
      WHERE t.course_id = ? AND u.email IS NOT NULL AND u.email != ''
    `, [courseId]);

    let addedCount = 0;
    let skippedCount = 0;

    for (const teacher of teachers) {
      try {
        const user = await this.createOrGetUser(teacher.email, teacher.name);
        
        // 确保用户有teacher角色
        const db = this.mongoClient.db(CONFIG.mongodb.database);
        const usersCollection = db.collection('users');
        
        if (!user.roles.includes('teacher')) {
          await usersCollection.updateOne(
            { _id: user._id },
            { $addToSet: { roles: 'teacher' } }
          );
          console.log(`    🔧 添加教师角色: ${teacher.email}`);
        }

        const wasAdded = await this.addUserToRoom(room, user, 'teacher');
        
        if (wasAdded) {
          addedCount++;
          this.stats.teachersAdded++;
        } else {
          skippedCount++;
          this.stats.teachersSkipped++;
        }
      } catch (error) {
        console.log(`    ❌ 处理教师失败: ${teacher.email} - ${error.message}`);
        this.stats.errors.push(`教师 ${teacher.email}: ${error.message}`);
      }
    }

    console.log(`    📊 教师同步结果: 添加 ${addedCount}, 跳过 ${skippedCount}`);
  }

  async updateUserRoomsList() {
    console.log('\n🔄 更新用户房间列表...');

    const db = this.mongoClient.db(CONFIG.mongodb.database);
    const roomsCollection = db.collection('rocketchat_room');
    const usersCollection = db.collection('users');

    // 获取所有课程房间
    const courseRooms = await roomsCollection.find({
      name: { $regex: /^course-/ }
    }).toArray();

    // 获取所有活跃用户
    const activeUsers = await usersCollection.find({
      active: true,
      type: 'user'
    }).toArray();

    console.log(`📊 找到 ${courseRooms.length} 个课程房间和 ${activeUsers.length} 个活跃用户`);

    let updatedCount = 0;

    for (const user of activeUsers) {
      try {
        // 查找用户所在的房间
        const userRooms = courseRooms.filter(room => 
          room.uids && room.uids.includes(user._id)
        );

        // 提取课程名字（去掉course-id-前缀）
        const courseNames = userRooms.map(room => {
          // 从房间名 course-123-course-name 中提取课程名
          const parts = room.name.split('-');
          if (parts.length >= 3) {
            // 跳过 course 和 id，取剩余部分作为课程名
            return parts.slice(2).join('-');
          }
          return room.name;
        });

        // 更新用户的__rooms字段，存储课程名字，并删除rooms字段
        await usersCollection.updateOne(
          { _id: user._id },
          { 
            $set: { 
              __rooms: courseNames
            },
            $unset: {
              rooms: ""  // 删除rooms字段
            }
          }
        );

        if (courseNames.length > 0) {
          updatedCount++;
          console.log(`  ✅ 更新用户房间列表: ${user.emails?.[0]?.address || user.username} (${courseNames.length} 个课程: ${courseNames.slice(0, 3).join(', ')}${courseNames.length > 3 ? '...' : ''})`);
        }
      } catch (error) {
        console.log(`  ❌ 更新用户房间列表失败: ${user.emails?.[0]?.address || user.username} - ${error.message}`);
        this.stats.errors.push(`用户房间列表 ${user.emails?.[0]?.address || user.username}: ${error.message}`);
      }
    }

    this.stats.usersUpdated = updatedCount;
    console.log(`✅ 房间列表更新完成: ${updatedCount} 个用户`);
  }

  async syncAllCourses() {
    console.log('\n🚀 开始同步所有课程...');

    const courses = await this.getAllCourses();
    this.stats.coursesProcessed = courses.length;

    for (const course of courses) {
      try {
        console.log(`\n📚 处理课程: ${course.name} (ID: ${course.id})`);
        
        // 创建或获取房间
        const room = await this.createOrGetRoom(course);
        
        // 同步学生到房间
        await this.syncStudentsToRoom(room, course.id);
        
        // 同步教师到房间
        await this.syncTeachersToRoom(room, course.id);
        
        console.log(`✅ 课程处理完成: ${course.name}`);
      } catch (error) {
        console.log(`❌ 处理课程失败: ${course.name} - ${error.message}`);
        this.stats.errors.push(`课程 ${course.name}: ${error.message}`);
      }
    }

    // 更新所有用户的房间列表
    await this.updateUserRoomsList();
  }

  async disconnect() {
    if (this.mongoClient) {
      await this.mongoClient.close();
    }
    if (this.mysqlConnection) {
      await this.mysqlConnection.end();
    }
    if (this.localForwardServer) {
      this.localForwardServer.close();
    }
    this.sshClient.end();
  }

  printFinalStats() {
    console.log('\n🎉 完整同步完成！');
    console.log('📊 最终统计结果:');
    console.log(`  📚 处理课程: ${this.stats.coursesProcessed}`);
    console.log(`  🏠 创建房间: ${this.stats.roomsCreated}`);
    console.log(`  ⏭️  跳过房间: ${this.stats.roomsSkipped}`);
    console.log(`  👥 添加学生: ${this.stats.studentsAdded}`);
    console.log(`  ⏭️  跳过学生: ${this.stats.studentsSkipped}`);
    console.log(`  👨‍🏫 添加教师: ${this.stats.teachersAdded}`);
    console.log(`  ⏭️  跳过教师: ${this.stats.teachersSkipped}`);
    console.log(`  🔄 更新用户: ${this.stats.usersUpdated}`);
    
    if (this.stats.errors.length > 0) {
      console.log(`  ❌ 错误数量: ${this.stats.errors.length}`);
      console.log('  📝 错误详情:');
      this.stats.errors.forEach((error, index) => {
        console.log(`    ${index + 1}. ${error}`);
      });
    }
  }
}

async function main() {
  const syncManager = new CompleteSyncManager();
  
  try {
    await syncManager.connectDatabases();
    await syncManager.syncAllCourses();
    syncManager.printFinalStats();
  } catch (error) {
    console.error('❌ 同步失败:', error.message);
  } finally {
    await syncManager.disconnect();
  }
}

main();
