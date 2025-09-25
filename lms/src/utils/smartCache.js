/**
 * Smart Cache Utility for LMS Frontend
 * Provides multi-level caching with automatic expiration and error handling
 */

class SmartCache {
    constructor() {
        // Memory cache for immediate access
        this.memoryCache = new Map();
        // Default cache TTL (15 minutes)
        this.defaultTTL = 15 * 60 * 1000;
    }

    /**
     * Generate cache key from course ID and data type
     */
    generateCacheKey(courseId, dataType = 'course') {
        return `${dataType}-${courseId}`;
    }

    /**
     * Check if cached data is still valid
     */
    isValid(cacheEntry) {
        if (!cacheEntry || !cacheEntry.expiry) return false;
        return Date.now() < cacheEntry.expiry;
    }

    /**
     * Get data from cache (memory first, then localStorage)
     */
    get(courseId, dataType = 'course') {
        const cacheKey = this.generateCacheKey(courseId, dataType);

        // Check memory cache first
        const memoryEntry = this.memoryCache.get(cacheKey);
        if (memoryEntry && this.isValid(memoryEntry)) {
            console.log(`📋 Cache hit (memory): ${cacheKey}`);
            return memoryEntry.data;
        }

        // Check localStorage cache
        try {
            const storageData = localStorage.getItem(cacheKey);
            const storageExpiry = localStorage.getItem(`${cacheKey}-expiry`);

            if (storageData && storageExpiry && Date.now() < parseInt(storageExpiry)) {
                const data = JSON.parse(storageData);

                // Sync to memory cache
                this.memoryCache.set(cacheKey, {
                    data,
                    expiry: parseInt(storageExpiry)
                });

                console.log(`💾 Cache hit (storage): ${cacheKey}`);
                return data;
            }
        } catch (error) {
            console.warn(`Cache read error for ${cacheKey}:`, error);
        }

        console.log(`❌ Cache miss: ${cacheKey}`);
        return null;
    }

    /**
     * Set data in cache (both memory and localStorage)
     */
    set(courseId, data, dataType = 'course', ttl = this.defaultTTL) {
        const cacheKey = this.generateCacheKey(courseId, dataType);
        const expiry = Date.now() + ttl;

        // Set in memory cache
        this.memoryCache.set(cacheKey, { data, expiry });

        // Set in localStorage
        try {
            localStorage.setItem(cacheKey, JSON.stringify(data));
            localStorage.setItem(`${cacheKey}-expiry`, expiry.toString());
            console.log(`💾 Cache set: ${cacheKey} (TTL: ${ttl}ms)`);
        } catch (error) {
            console.warn(`Cache write error for ${cacheKey}:`, error);
        }
    }

    /**
     * Remove data from cache
     */
    remove(courseId, dataType = 'course') {
        const cacheKey = this.generateCacheKey(courseId, dataType);

        // Remove from memory
        this.memoryCache.delete(cacheKey);

        // Remove from localStorage
        try {
            localStorage.removeItem(cacheKey);
            localStorage.removeItem(`${cacheKey}-expiry`);
            console.log(`🗑️ Cache removed: ${cacheKey}`);
        } catch (error) {
            console.warn(`Cache removal error for ${cacheKey}:`, error);
        }
    }

    /**
     * Clear all course-related cache
     */
    clearCourseCache(courseId) {
        const types = ['course', 'course-details', 'course-content', 'assignments'];
        types.forEach(type => this.remove(courseId, type));
    }

    /**
     * Clear all cache
     */
    clearAll() {
        // Clear memory cache
        this.memoryCache.clear();

        // Clear localStorage cache
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.includes('course-') || key.includes('-expiry')) {
                    localStorage.removeItem(key);
                }
            });
            console.log('🧹 All cache cleared');
        } catch (error) {
            console.warn('Cache clear error:', error);
        }
    }

    /**
     * Get cache statistics
     */
    getStats() {
        const memorySize = this.memoryCache.size;
        let storageSize = 0;

        try {
            const keys = Object.keys(localStorage);
            storageSize = keys.filter(key => key.includes('course-') && !key.includes('-expiry')).length;
        } catch (error) {
            console.warn('Cache stats error:', error);
        }

        return {
            memorySize,
            storageSize,
            memoryKeys: Array.from(this.memoryCache.keys())
        };
    }

    /**
     * Cleanup expired cache entries
     */
    cleanup() {
        const now = Date.now();

        // Cleanup memory cache
        for (const [key, entry] of this.memoryCache.entries()) {
            if (!this.isValid(entry)) {
                this.memoryCache.delete(key);
            }
        }

        // Cleanup localStorage cache
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.includes('-expiry')) {
                    const expiry = parseInt(localStorage.getItem(key));
                    if (now >= expiry) {
                        const dataKey = key.replace('-expiry', '');
                        localStorage.removeItem(key);
                        localStorage.removeItem(dataKey);
                    }
                }
            });
        } catch (error) {
            console.warn('Cache cleanup error:', error);
        }
    }
}

// Create singleton instance
const smartCache = new SmartCache();

// Auto cleanup every 5 minutes
setInterval(() => {
    smartCache.cleanup();
}, 5 * 60 * 1000);

export default smartCache;

// Helper functions for specific data types
export const courseCache = {
    get: (courseId) => smartCache.get(courseId, 'course'),
    set: (courseId, data, ttl) => smartCache.set(courseId, data, 'course', ttl),
    remove: (courseId) => smartCache.remove(courseId, 'course')
};

export const courseDetailsCache = {
    get: (courseId) => smartCache.get(courseId, 'course-details'),
    set: (courseId, data, ttl) => smartCache.set(courseId, data, 'course-details', ttl),
    remove: (courseId) => smartCache.remove(courseId, 'course-details')
};

export const courseContentCache = {
    get: (courseId) => smartCache.get(courseId, 'course-content'),
    set: (courseId, data, ttl) => smartCache.set(courseId, data, 'course-content', ttl),
    remove: (courseId) => smartCache.remove(courseId, 'course-content')
};
