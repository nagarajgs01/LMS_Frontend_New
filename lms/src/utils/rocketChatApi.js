// Direct Rocket.Chat API client - uses Vite proxy to avoid CORS
const RC_URL = 'http://ec2.dev.xlearnedu.com:4000/api/v1'; // Proxy endpoint configured in vite.config.js

class RocketChatAPI {
  constructor() {
    this.baseURL = RC_URL;
    this.authToken = null;
    this.userId = null;
  }

  async login(email, password) {
    try {
      console.log('🚀 Direct RC Login attempt:', email);
      
      const response = await fetch(`${this.baseURL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const responseText = await response.text();
      console.log('🔍 RC Response status:', response.status);
      console.log('🔍 RC Response body:', responseText);

      if (!response.ok) {
        console.log('❌ RC Login failed:', response.status, responseText);
        
        // Try with username instead of email
        console.log('🔄 Trying login with username instead of email...');
        const username = email.split('@')[0]; // Extract username from email
        
        const usernameResponse = await fetch(`${this.baseURL}/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ user: username, password }),
        });

        const usernameResponseText = await usernameResponse.text();
        console.log('🔍 RC Username Response status:', usernameResponse.status);
        console.log('🔍 RC Username Response body:', usernameResponseText);

        if (!usernameResponse.ok) {
          throw new Error(`RC Login failed: ${response.status} - ${responseText}`);
        }

        const usernameData = JSON.parse(usernameResponseText);
        this.authToken = usernameData.data.authToken;
        this.userId = usernameData.data.userId;

        console.log('✅ RC Login successful with username:', {
          userId: this.userId,
          username: usernameData.data.me?.username,
        });

        return {
          success: true,
          user: {
            id: usernameData.data.userId,
            username: usernameData.data.me?.username,
            email: usernameData.data.me?.emails?.[0]?.address,
          },
        };
      }

      const data = JSON.parse(responseText);
      this.authToken = data.data.authToken;
      this.userId = data.data.userId;

      console.log('✅ RC Login successful with email:', {
        userId: this.userId,
        username: data.data.me?.username,
      });

      return {
        success: true,
        user: {
          id: data.data.userId,
          username: data.data.me?.username,
          email: data.data.me?.emails?.[0]?.address,
        },
      };
    } catch (error) {
      console.error('❌ RC Login error:', error);
      throw error;
    }
  }

  async getRooms() {
    if (!this.authToken || !this.userId) {
      throw new Error('Not authenticated');
    }

    try {
      console.log('🔄 Fetching rooms directly from RC...');
      
      const response = await fetch(`${this.baseURL}/channels.list.joined`, {
        headers: {
          'X-User-Id': this.userId,
          'X-Auth-Token': this.authToken,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch rooms: ${response.status}`);
      }

      const data = await response.json();
      console.log('📋 Direct RC rooms:', data.channels?.length || 0);
      
      return {
        channels: data.channels || [],
      };
    } catch (error) {
      console.error('❌ Failed to fetch rooms:', error);
      throw error;
    }
  }

  async getRoomMessages(roomId, count = 50) {
    if (!this.authToken || !this.userId) {
      throw new Error('Not authenticated');
    }

    try {
      const response = await fetch(
        `${this.baseURL}/channels.history?roomId=${roomId}&count=${count}`,
        {
          headers: {
            'X-User-Id': this.userId,
            'X-Auth-Token': this.authToken,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch messages: ${response.status}`);
      }

      const data = await response.json();
      return {
        messages: data.messages || [],
      };
    } catch (error) {
      console.error('❌ Failed to fetch messages:', error);
      throw error;
    }
  }

  async sendMessage(roomId, text) {
    if (!this.authToken || !this.userId) {
      throw new Error('Not authenticated');
    }

    try {
      console.log('📤 Sending message to room:', roomId);
      
      const response = await fetch(`${this.baseURL}/chat.postMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': this.userId,
          'X-Auth-Token': this.authToken,
        },
        body: JSON.stringify({
          roomId,
          text,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to send message: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Message sent successfully');
      
      return data;
    } catch (error) {
      console.error('❌ Failed to send message:', error);
      throw error;
    }
  }

  async createChannel(name, description = '', readOnly = false, members = []) {
    if (!this.authToken || !this.userId) {
      throw new Error('Not authenticated');
    }

    try {
      console.log('🏗️ Creating channel:', name);
      
      const response = await fetch(`${this.baseURL}/channels.create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': this.userId,
          'X-Auth-Token': this.authToken,
        },
        body: JSON.stringify({
          name: name.toLowerCase().replace(/[^a-z0-9-_]/g, ''),
          description,
          readOnly,
          members,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create channel');
      }

      const data = await response.json();
      console.log('✅ Channel created successfully:', data.channel?.name);
      
      return {
        success: true,
        channel: data.channel,
      };
    } catch (error) {
      console.error('❌ Failed to create channel:', error);
      throw error;
    }
  }

  async getUsers() {
    if (!this.authToken || !this.userId) {
      throw new Error('Not authenticated');
    }

    try {
      const response = await fetch(`${this.baseURL}/users.list`, {
        headers: {
          'X-User-Id': this.userId,
          'X-Auth-Token': this.authToken,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch users: ${response.status}`);
      }

      const data = await response.json();
      return {
        success: true,
        users: data.users || [],
        count: data.count || 0,
        total: data.total || 0,
      };
    } catch (error) {
      console.error('❌ Failed to fetch users:', error);
      throw error;
    }
  }

  async checkHealth() {
    try {
      console.log('🏥 Checking RC server health...');
      
      const response = await fetch(`${this.baseURL}/api/info`);
      
      if (!response.ok) {
        throw new Error(`RC server responded with ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ RC Server is healthy:', data.version);
      
      return {
        connected: true,
        server: {
          version: data.version,
          url: this.baseURL,
          nodeVersion: data.info?.nodeVersion,
        },
      };
    } catch (error) {
      console.error('❌ RC Server health check failed:', error);
      return {
        connected: false,
        error: error.message,
        url: this.baseURL,
      };
    }
  }
}

// Create a singleton instance
const rocketChatAPI = new RocketChatAPI();

export default rocketChatAPI;
