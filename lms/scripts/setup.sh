#!/bin/bash

# 课程同步脚本安装和运行脚本

echo "🚀 开始安装课程同步脚本..."

# 进入scripts目录
cd "$(dirname "$0")"

# 安装依赖
echo "📦 安装Node.js依赖..."
npm install

# 检查依赖是否安装成功
if [ $? -eq 0 ]; then
    echo "✅ 依赖安装成功"
else
    echo "❌ 依赖安装失败"
    exit 1
fi

# 提示用户配置
echo ""
echo "⚠️  请先配置脚本："
echo "1. 编辑 sync-courses-to-rocketchat.js 文件"
echo "2. 填入RocketChat管理员凭证："
echo "   - adminToken"
echo "   - adminUserId"
echo "3. 确认数据库表名配置"
echo ""
echo "配置完成后运行："
echo "npm start"
echo ""

read -p "是否现在运行脚本？(y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🏃 开始运行脚本..."
    npm start
fi
