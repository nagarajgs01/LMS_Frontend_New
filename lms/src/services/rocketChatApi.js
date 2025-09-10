// Direct Rocket.Chat API client with WebSocket support
class RocketChatAPI {
  constructor() {
    // Use new proxy path to bypass CORS
    this.baseURL = '/rcapi';
    this.credentials = this.loadCredentials();
    
    // Polling properties for near-real-time updates
    this.pollingIntervals = new Map();
    this.lastUpdateISO = new Map(); // Track last update timestamp per room
    this.messageHandlers = new Map();
    this.basePollingInterval = 2000; // 2 seconds for near real-time
    this.maxPollingInterval = 5000; // 5 seconds max
    this.minPollingInterval = 1000; // 1 second min
    this.backoffMultiplier = new Map(); // For exponential backoff
    
    // Room caching to avoid repeated API calls
    this.cachedRooms = null;
    this.roomsLastFetched = null;
    this.roomsCacheExpiry = 5 * 60 * 1000; // 5 minutes
  }

  // Load credentials from localStorage
  loadCredentials() {
    try {
      const stored = localStorage.getItem('rc_credentials');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      console.error('Failed to load RC credentials:', e);
      return null;
    }
  }

  // Save credentials to localStorage
  saveCredentials(credentials) {
    try {
      localStorage.setItem('rc_credentials', JSON.stringify(credentials));
      this.credentials = credentials;
    } catch (e) {
      console.error('Failed to save RC credentials:', e);
    }
  }

  // Clear credentials and cache
  clearCredentials() {
    localStorage.removeItem('rc_credentials');
    this.credentials = null;
    // Clear room cache when logging out
    this.cachedRooms = null;
    this.roomsLastFetched = null;
  }

  // Login with email and password
  async login(email, password) {
    console.log(' RC Login attempt for:', email);
    
    try {
      const url = `${this.baseURL}/login.bcrypt`;
      console.log("🔍 Login URL:", url);
      console.log("🔍 Base URL:", this.baseURL);
      console.log("🔍 Window location:", window.location.origin);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ user: email, password: password })
      });
      
      console.log(`🚀 RC API Request: POST ${url}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ RC API Error: ${response.status} ${errorText}`);
        console.error('Response content:', errorText.substring(0, 200));
        return { success: false, error: `Server error: ${response.status}` };
      }
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      console.log('🔍 Response Content-Type:', contentType);
      console.log('🔍 Response Status:', response.status);
      console.log('🔍 Response Headers:', Object.fromEntries(response.headers.entries()));
      
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('❌ Expected JSON but got:', contentType);
        console.error('Response content:', text.substring(0, 500));
        return { success: false, error: 'Server returned invalid response format' };
      }
      
      const data = await response.json();
      console.log('✅ RC API Success:', data);
      
      // Handle new response format: { userId, authToken, success }
      if (data.success && data.userId && data.authToken) {
        const credentials = {
          userId: data.userId,
          authToken: data.authToken,
          user: data.user || { email } // Use provided user data or create minimal user object
        };
        
        this.saveCredentials(credentials);
        console.log('✅ RC Login successful - New format');
        return { success: true, user: credentials.user };
      }
      // Legacy format support (keep for backward compatibility)
      else if (data.status === 'success' && data.data) {
        const credentials = {
          userId: data.data.userId,
          authToken: data.data.authToken,
          user: data.data.me
        };
        
        this.saveCredentials(credentials);
        console.log('✅ RC Login successful - Legacy format');
        return { success: true, user: data.data.me };
      } else {
        console.error('❌ RC Login failed:', data);
        return { success: false, error: data.error || 'Login failed' };
      }
    } catch (error) {
      console.error('❌ RC Login failed:', error);
      if (error.message.includes('Unexpected token')) {
        return { success: false, error: 'Server configuration error - please check Rocket.Chat connection' };
      }
      return { success: false, error: error.message };
    }
  }

  async getRocketUserInfo(email) {

    const url = `${this.baseURL}/api/v1/users.info?username=${email}`;
    const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': this.credentials.userId,
          'X-Auth-Token': this.credentials.authToken
        },
      });
      if(!response.ok) {
        const errorText = await response.text();
        console.error(`❌ RC API Error: ${response.status} ${errorText}`);
        throw new Error(`${response.status} ${response.statusText}`);
      }
      const data = await response.json();
      return data;
  }

  async register(email, password) {
    const url = `${this.baseURL}/api/v1/users.register`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': this.credentials.userId,
        'X-Auth-Token': this.credentials.authToken
      },
      body: JSON.stringify({ email, password })
    });
    if(!response.ok) {
      const errorText = await response.text();
      console.error(`❌ RC API Error: ${response.status} ${errorText}`);
      throw new Error(`${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    return data;
  }

  async changePassword(oldPassword, newPassword) {
    const url = `${this.baseURL}/api/v1/users.updateOwnBasicInfo`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': this.credentials.userId,
        'X-Auth-Token': this.credentials.authToken
      },
      body: JSON.stringify({ 'currentPassword':crypto.createHash('sha256').update(oldPassword).digest('hex'), 'newPassword':newPassword })
    });
    if(!response.ok) {
      const errorText = await response.text();
      console.error(`❌ RC API Error: ${response.status} ${errorText}`);
      throw new Error(`${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    return data;
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!(this.credentials?.userId && this.credentials?.authToken);
  }

  // Check if email exists in the system
  async checkEmailExists(email) {
    try {
      const url = `${this.baseURL}/users.info?username=${encodeURIComponent(email)}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log(`🔍 RC API Request: GET ${url}`);
      
      if (response.status === 200) {
        // User exists
        console.log("🔍 Email exists");
        return { exists: true };
      } else if (response.status === 400) {
        console.log("🔍 Email does not exist");
        // User doesn't exist
        return { exists: false };
      } else {
        // Other error
        const errorText = await response.text();
        console.error(`❌ RC API Error: ${response.status} ${errorText}`);
        return { exists: false, error: `Server error: ${response.status}` };
      }
    } catch (error) {
      console.error('❌ Failed to check email existence:', error);
      return { exists: false, error: error.message };
    }
  }

  // Sign up new user
  async signup(email, password, username, name = '') {
    console.log('🔐 RC Signup attempt for:', email);
    
    try {
      const url = `${this.baseURL}/users.register`;
      console.log("🔍 Signup URL:", url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          email, 
          pass: password, 
          username: username || email.split('@')[0], // Use email prefix as username if not provided
          name: name || username || email.split('@')[0]
        })
      });
      
      console.log(`🚀 RC API Request: POST ${url}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ RC API Error: ${response.status} ${errorText}`);
        
        // Parse specific error messages
        let errorMessage = `Server error: ${response.status}`;
        let errorType = null;
        try {
          const errorData = JSON.parse(errorText);
          if (errorData.error) {
            errorMessage = errorData.error;
          }
          if (errorData.errorType) {
            errorType = errorData.errorType;
          }
          // Handle specific Rocket.Chat error cases
          if (errorData.errorType === 'error-email-domain-blacklisted') {
            errorMessage = 'Email domain is not allowed';
          } else if (errorData.errorType === 'error-user-already-exists') {
            errorMessage = 'User already exists with this email';
          }
        } catch (e) {
          // Keep default error message if parsing fails
        }
        
        return { 
          success: false, 
          error: errorMessage, 
          errorType: errorType 
        };
      }
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      console.log('🔍 Response Content-Type:', contentType);
      
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('❌ Expected JSON but got:', contentType);
        return { success: false, error: 'Server returned invalid response format' };
      }
      
      const data = await response.json();
      console.log('✅ RC API Success:', data);
      
      if (data.success && data.user) {
        console.log('✅ RC Signup successful');
        return { 
          success: true, 
          user: data.user,
          message: 'Account created successfully! You can now log in.'
        };
      } else {
        console.error('❌ RC Signup failed:', data);
        return { success: false, error: data.error || 'Signup failed' };
      }
    } catch (error) {
      console.error('❌ RC Signup failed:', error);
      if (error.message.includes('Unexpected token')) {
        return { success: false, error: 'Server configuration error - please check Rocket.Chat connection' };
      }
      return { success: false, error: error.message };
    }
  }



  // Get current user info
  getCurrentUser() {
    return this.credentials?.user || null;
  }

  // Get list of joined channels/rooms with caching
  async getRooms(forceRefresh = false) {
    if (!this.isAuthenticated()) {
      throw new Error('Not authenticated');
    }

    // Check cache first
    const now = Date.now();
    if (!forceRefresh && this.cachedRooms && this.roomsLastFetched && 
        (now - this.roomsLastFetched) < this.roomsCacheExpiry) {
      console.log('📋 Using cached rooms data');
      return this.cachedRooms;
    }

    try {
      const url = `${this.baseURL}/channels.list.joined`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'X-User-Id': this.credentials.userId,
          'X-Auth-Token': this.credentials.authToken
        }
      });
      
      console.log(`🚀 RC API Request: GET ${url}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ RC API Error: ${response.status} ${errorText}`);
        throw new Error(`${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ RC API Success:', data);
      
      const result = {
        channels: data.channels || [],
        success: true
      };

      // Cache the result
      this.cachedRooms = result;
      this.roomsLastFetched = now;
      
      return result;
    } catch (error) {
      console.error('❌ Failed to get rooms:', error);
      throw error;
    }
  }

  // Get messages from a room
  async getRoomMessages(roomId, count = 50) {
    if (!this.isAuthenticated()) {
      throw new Error('Not authenticated');
    }

    try {
      const url = `${this.baseURL}/channels.history?roomId=${roomId}&count=${count}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'X-User-Id': this.credentials.userId,
          'X-Auth-Token': this.credentials.authToken
        }
      });
      
      console.log(`📋 RC API Request: GET ${url}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ RC API Error: ${response.status} ${errorText}`);
        throw new Error(`${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log(' RC API Success:', data);
      
      return {
        messages: data.messages || [], // Keep original order (already oldest first)
        success: true
      };
    } catch (error) {
      console.error(' Failed to get messages:', error);
      throw error;
    }
  }

  // Send message via REST API
  async sendMessage(roomId, text) {
    if (!this.isAuthenticated()) {
      throw new Error('Not authenticated');
    }

    try {
      const url = `${this.baseURL}/chat.postMessage`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': this.credentials.userId,
          'X-Auth-Token': this.credentials.authToken
        },
        body: JSON.stringify({ roomId, text })
      });
      
      console.log(`🚀 RC API Request: POST ${url}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ RC API Error: ${response.status} ${errorText}`);
        throw new Error(`${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ RC API Success:', data);
      
      return {
        message: data.message,
        success: data.success
      };
    } catch (error) {
      console.error('❌ Failed to send message:', error);
      throw error;
    }
  }

  // Send file upload via REST API
  async sendFile(roomId, file, description = '') {
    if (!this.isAuthenticated()) {
      throw new Error('Not authenticated');
    }

    try {
      const url = `${this.baseURL}/rooms.upload/${roomId}`;
      const formData = new FormData();
      formData.append('file', file);
      if (description) {
        formData.append('description', description);
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'X-User-Id': this.credentials.userId,
          'X-Auth-Token': this.credentials.authToken
          // Don't set Content-Type for FormData, let browser set it with boundary
        },
        body: formData
      });
      
      console.log(`🚀 RC API File Upload: POST ${url}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ RC API File Upload Error: ${response.status} ${errorText}`);
        throw new Error(`${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ RC API File Upload Success:', data);
      
      return {
        message: data.message,
        success: data.success
      };
    } catch (error) {
      console.error('❌ Failed to send file:', error);
      throw error;
    }
  }

  // Get channel members
  async getChannelMembers(roomId) {
    if (!this.isAuthenticated()) {
      throw new Error('Not authenticated');
    }

    try {
      const url = `${this.baseURL}/channels.members?roomId=${encodeURIComponent(roomId)}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'X-User-Id': this.credentials.userId,
          'X-Auth-Token': this.credentials.authToken
        }
      });
      
      console.log(`🚀 RC API Request: GET ${url}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ RC API Error: ${response.status} ${errorText}`);
        throw new Error(`${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ RC API Success:', data);
      
      return {
        members: data.members || [],
        count: data.count || 0,
        total: data.total || 0,
        success: data.success !== false
      };
    } catch (error) {
      console.error('❌ Failed to get channel members:', error);
      throw error;
    }
  }

  // Get all users
  async getAllUsers() {
    if (!this.isAuthenticated()) {
      throw new Error('Not authenticated');
    }

    try {
      const url = `${this.baseURL}/users.list?count=100&sort={"name": 1}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'X-User-Id': this.credentials.userId,
          'X-Auth-Token': this.credentials.authToken
        }
      });
      
      console.log(`🚀 RC API Request: GET ${url}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ RC API Error: ${response.status} ${errorText}`);
        throw new Error(`${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ RC API Success:', data);
      
      return {
        users: data.users || [],
        count: data.count || 0,
        total: data.total || 0,
        success: data.success !== false
      };
    } catch (error) {
      console.error('❌ Failed to get all users:', error);
      throw error;
    }
  }

  // Invite members to a channel
  async inviteToChannel(roomId, userIds) {
    if (!this.isAuthenticated()) {
      throw new Error('Not authenticated');
    }

    try {
      const url = `${this.baseURL}/channels.invite`;
      
      // Handle both single user and multiple users
      const usersToInvite = Array.isArray(userIds) ? userIds : [userIds];
      
      const results = [];
      
      // Invite each user individually (Rocket.Chat API typically handles one at a time)
      for (const userId of usersToInvite) {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-User-Id': this.credentials.userId,
            'X-Auth-Token': this.credentials.authToken
          },
          body: JSON.stringify({
            roomId: roomId,
            userId: userId
          })
        });
        
        console.log(`🚀 RC API Request: POST ${url} (userId: ${userId})`);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error(`❌ RC API Error for user ${userId}: ${response.status} ${errorText}`);
          results.push({
            userId,
            success: false,
            error: `${response.status} ${response.statusText}`
          });
          continue;
        }
        
        const data = await response.json();
        console.log(`✅ RC API Success for user ${userId}:`, data);
        
        results.push({
          userId,
          success: data.success !== false,
          data: data
        });
      }
      
      const successCount = results.filter(r => r.success).length;
      const totalCount = results.length;
      
      return {
        success: successCount > 0,
        results: results,
        summary: {
          total: totalCount,
          successful: successCount,
          failed: totalCount - successCount
        }
      };
    } catch (error) {
      console.error('❌ Failed to invite members to channel:', error);
      throw error;
    }
  }

  // Request password reset email
  async requestPasswordReset(email) {
    try {
      const url = `${this.baseURL}/users.forgotPassword`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });
      
      console.log(`🚀 RC API Request: POST ${url}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ RC API Error: ${response.status} ${errorText}`);
        let errorMessage = `Server error: ${response.status}`;
        try {
          const errorData = JSON.parse(errorText);
          if (errorData.error) {
            errorMessage = errorData.error;
          }
        } catch (e) {
          // Keep default error message if parsing fails
        }
        return {
          success: false,
          error: errorMessage
        };
      }
      
      const data = await response.json();
      console.log('✅ RC API Success:', data);
      
      return {
        success: data.success !== false,
        message: 'Password reset email sent successfully'
      };
    } catch (error) {
      console.error('❌ Failed to request password reset:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Reset password with token
  async resetPassword(token, newPassword) {
    try {
      const url = `${this.baseURL}/users.resetPassword`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          token,
          password: newPassword
        })
      });
      
      console.log(`🚀 RC API Request: POST ${url}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ RC API Error: ${response.status} ${errorText}`);
        let errorMessage = `Server error: ${response.status}`;
        try {
          const errorData = JSON.parse(errorText);
          if (errorData.error) {
            errorMessage = errorData.error;
          }
        } catch (e) {
          // Keep default error message if parsing fails
        }
        return {
          success: false,
          error: errorMessage
        };
      }
      
      const data = await response.json();
      console.log('✅ RC API Success:', data);
      
      return {
        success: data.success !== false,
        message: 'Password reset successfully'
      };
    } catch (error) {
      console.error('❌ Failed to reset password:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create a new channel
  async createChannel(name, description = '', readOnly = false, members = []) {
    if (!this.isAuthenticated()) {
      throw new Error('Not authenticated');
    }

    try {
      const sanitizedName = name.toLowerCase().replace(/[^a-z0-9-_]/g, '');
      const url = `${this.baseURL}/channels.create`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': this.credentials.userId,
          'X-Auth-Token': this.credentials.authToken
        },
        body: JSON.stringify({
          name: sanitizedName,
          description,
          readOnly,
          members
        })
      });
      
      console.log(`🚀 RC API Request: POST ${url}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ RC API Error: ${response.status} ${errorText}`);
        throw new Error(`${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log(' RC API Success:', data);
      
      return {
        channel: data.channel,
        success: data.success
      };
    } catch (error) {
      console.error('❌ Failed to create channel:', error);
      throw error;
    }
  }
  startPollingRoom(roomId, callback) {
    if (this.pollingIntervals.has(roomId)) {
      console.log('🔄 Already polling room:', roomId);
      return;
    }

    console.log('⏱️ Start polling room', roomId);
    this.messageHandlers.set(roomId, callback);

    // First load all historical messages
    const loadInitialMessages = async () => {
      try {
        console.log('📥 Loading initial messages for room:', roomId);
        const result = await this.getRoomMessages(roomId, 50);
        const messages = result.messages || [];
        
        if (messages.length > 0) {
          console.log('📨 Loaded', messages.length, 'initial messages');
          callback({ roomId, messages, type: 'initial' });
          
          // Set lastUpdate to the most recent message timestamp
          const latestMessage = messages[messages.length - 1];
          const timestamp = latestMessage._updatedAt || latestMessage.ts;
          this.lastUpdateISO.set(roomId, new Date(timestamp).toISOString());
        } else {
          // No messages, start from now
          this.lastUpdateISO.set(roomId, new Date().toISOString());
        }
      } catch (error) {
        console.error('❌ Failed to load initial messages:', error);
        this.lastUpdateISO.set(roomId, new Date().toISOString());
      }
    };

    const poll = async () => {
      try {
        const last = this.lastUpdateISO.get(roomId);
        if (!last) {
          console.log('❌ No lastUpdate timestamp for room:', roomId);
          return;
        }
        
        console.log('🔄 Polling for updates since:', last);
        const data = await this.getSyncMessages(roomId, last);
        console.log('📊 Sync response:', { updated: data.updated?.length || 0, deleted: data.deleted?.length || 0 });
        
        // data.updated is new/edited messages, data.deleted is deleted messages
        if (data.updated && data.updated.length > 0) {
          // Sort by timestamp (ascending order - oldest first)
          const sorted = data.updated.sort((a, b) => new Date(a.ts) - new Date(b.ts));
          console.log('💬 New messages:', sorted.length);
          // Callback to UI
          callback({ roomId, messages: sorted, type: 'update' });
          
          // Update lastUpdate to the most recent message
          const latestMessage = sorted[sorted.length - 1];
          const timestamp = latestMessage._updatedAt || latestMessage.ts;
          this.lastUpdateISO.set(roomId, new Date(timestamp).toISOString());
        }
        
        if (data.deleted && data.deleted.length > 0) {
          console.log('🗑️ Deleted messages:', data.deleted.length);
          callback({ roomId, deleted: data.deleted, type: 'delete' });
        }
        
      } catch (err) {
        console.error('❌ Polling error for room', roomId, err);
      }
    };

    // Load initial messages first
    loadInitialMessages().then(() => {
      // Then start polling for updates every 2 seconds
      console.log('🔄 Starting 2-second polling interval for room:', roomId);
      const intervalId = setInterval(() => {
        console.log('⏰ Polling tick for room:', roomId);
        poll();
      }, 1000);
      this.pollingIntervals.set(roomId, intervalId);
    });
  }

  // Stop polling for a room
  stopPollingRoom(roomId) {
    const intervalId = this.pollingIntervals.get(roomId);
    if (intervalId) {
      clearInterval(intervalId);
      this.pollingIntervals.delete(roomId);
      this.messageHandlers.delete(roomId);
      this.lastUpdateISO.delete(roomId);
      this.backoffMultiplier.delete(roomId);
      console.log('⏹️ Stopped polling room:', roomId);
    }
  }

  // Get incremental message updates using chat.syncMessages
  async getSyncMessages(roomId, lastUpdate) {
    if (!this.isAuthenticated()) {
      throw new Error('Not authenticated');
    }

    try {
      const url = `${this.baseURL}/chat.syncMessages?roomId=${encodeURIComponent(roomId)}&lastUpdate=${encodeURIComponent(lastUpdate)}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'X-User-Id': this.credentials.userId,
          'X-Auth-Token': this.credentials.authToken
        }
      });
      
      console.log(`🔄 RC Sync Request: GET ${url}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ RC Sync Error: ${response.status} ${errorText}`);
        throw new Error(`${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ RC Sync Success:', data);
      
      // Handle nested result structure
      const result = data.result || data;
      
      return {
        updated: result.updated || [],
        deleted: result.deleted || [],
        success: data.success
      };
    } catch (error) {
      console.error('❌ Failed to sync messages:', error);
      throw error;
    }
  }

  // Adjust polling interval based on activity - more conservative to reduce UI disruption
  adjustPollingInterval(roomId, hasActivity) {
    const currentInterval = this.pollingIntervals.get(roomId);
    if (!currentInterval) return;

    let newInterval;
    if (hasActivity) {
      // Slightly increase frequency when there's activity (but not too aggressive)
      newInterval = Math.max(this.minPollingInterval, this.basePollingInterval * 0.8);
    } else {
      // Gradually decrease frequency when no activity
      newInterval = Math.min(this.maxPollingInterval, this.basePollingInterval * 1.2);
    }

    // Only adjust if the change is significant (more than 5 seconds difference)
    if (Math.abs(newInterval - this.basePollingInterval) > 5000) {
      clearInterval(currentInterval);
      const callback = this.messageHandlers.get(roomId);
      
      const pollMessages = async () => {
        try {
          const lastTimestamp = this.lastMessageTimestamps.get(roomId);
          const messages = await this.getMessagesSince(roomId, lastTimestamp);
          
          if (messages.length > 0) {
            // Sort and send messages individually for smooth updates
            const sortedMessages = messages.sort((a, b) => 
              new Date(a.ts || a._updatedAt) - new Date(b.ts || b._updatedAt)
            );
            
            sortedMessages.forEach(message => {
              callback({ roomId, message });
            });
            
            const latestMessage = sortedMessages[sortedMessages.length - 1];
            this.lastMessageTimestamps.set(roomId, new Date(latestMessage._updatedAt || latestMessage.ts));
          }
        } catch (error) {
          console.error('❌ Polling error:', error);
        }
      };

      const newIntervalId = setInterval(pollMessages, newInterval);
      this.pollingIntervals.set(roomId, newIntervalId);
      this.basePollingInterval = newInterval;
      
      console.log(`🔄 Adjusted polling interval for room ${roomId}: ${newInterval}ms`);
    }
  }

  // Subscribe to room updates using polling
  subscribeToRoom(roomId, callback) {
    console.log('📡 Subscribing to room with polling:', roomId);
    this.startPollingRoom(roomId, callback);
    return roomId;
  }

  // Unsubscribe from room updates
  unsubscribeFromRoom(roomId) {
    console.log('📡 Unsubscribing from room:', roomId);
    this.stopPollingRoom(roomId);
  }

  // Stub methods for backward compatibility with React components
  connectWebSocket() {
    console.log('🔌 connectWebSocket called - using polling instead');
    // No-op since we're using polling
  }

  disconnectWebSocket() {
    console.log('🔌 disconnectWebSocket called - stopping all polling');
    // Stop all polling intervals
    this.pollingIntervals.forEach((intervalId, roomId) => {
      clearInterval(intervalId);
    });
    this.pollingIntervals.clear();
    this.messageHandlers.clear();
    this.lastUpdateISO.clear();
    this.backoffMultiplier.clear();
  }

  // Logout
  async logout() {
    // Stop all polling intervals
    this.pollingIntervals.forEach((intervalId, roomId) => {
      clearInterval(intervalId);
    });
    this.pollingIntervals.clear();
    this.messageHandlers.clear();
    this.lastUpdateISO.clear();
    this.backoffMultiplier.clear();
    
    if (this.isAuthenticated()) {
      try {
        const url = `${this.baseURL}/logout`;
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'X-User-Id': this.credentials.userId,
            'X-Auth-Token': this.credentials.authToken
          }
        });
        
        console.log(`🚀 RC API Request: POST ${url}`);
        
        if (!response.ok) {
          console.error(`❌ RC API Error: ${response.status}`);
        } else {
          console.log('✅ RC API Success: Logged out');
        }
      } catch (error) {
        console.error('❌ Logout request failed:', error);
        // Continue with local cleanup even if server request fails
      }
    }
    
    this.clearCredentials();
    console.log('✅ Logged out from Rocket.Chat');
  }
}

// Create and export singleton instance
const rocketChatAPI = new RocketChatAPI();
export default rocketChatAPI;

// Export individual functions for convenience
export const {
  login,
  signup,
  logout,
  isAuthenticated,
  getCurrentUser,
  getRooms,
  getRoomMessages,
  sendMessage,
  sendFile,
  getChannelMembers,
  getAllUsers,
  inviteToChannel,
  requestPasswordReset,
  resetPassword,
  createChannel,
  checkEmailExists,
  getUsers,
  testConnection
} = rocketChatAPI;
