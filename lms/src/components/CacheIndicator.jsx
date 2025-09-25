import React, { useState, useEffect } from 'react';
import smartCache from '../utils/smartCache';

/**
 * Cache Status Indicator Component
 * Shows cache status and provides cache management options
 */
const CacheIndicator = ({ courseId, showDetails = false }) => {
    const [cacheStats, setCacheStats] = useState(null);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        updateCacheStats();

        // Update stats every 30 seconds
        const interval = setInterval(updateCacheStats, 30000);

        return () => clearInterval(interval);
    }, [courseId]);

    const updateCacheStats = () => {
        const stats = smartCache.getStats();
        setCacheStats(stats);
    };

    const handleClearCache = () => {
        if (window.confirm('Clear all cached data? This will reload all course data.')) {
            smartCache.clearAll();
            updateCacheStats();
            window.location.reload();
        }
    };

    const handleClearCourseCache = () => {
        if (window.confirm(`Clear cached data for this course? This will reload the course data.`)) {
            smartCache.clearCourseCache(courseId);
            updateCacheStats();
            window.location.reload();
        }
    };

    if (!showDetails && !cacheStats) return null;

    return (
        <div className="fixed bottom-4 right-4 z-50">
            {/* Cache Status Badge */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 max-w-sm">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium text-gray-700">Cache Active</span>
                    </div>
                    <button
                        onClick={() => setExpanded(!expanded)}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <svg
                            className={`w-4 h-4 transform transition-transform ${expanded ? 'rotate-180' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                </div>

                {expanded && cacheStats && (
                    <div className="mt-3 space-y-2">
                        {/* Cache Statistics */}
                        <div className="text-xs text-gray-600">
                            <div className="flex justify-between">
                                <span>Memory Cache:</span>
                                <span className="font-medium">{cacheStats.memorySize} items</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Storage Cache:</span>
                                <span className="font-medium">{cacheStats.storageSize} items</span>
                            </div>
                        </div>

                        {/* Cache Actions */}
                        <div className="flex space-x-2 pt-2 border-t border-gray-100">
                            <button
                                onClick={handleClearCourseCache}
                                disabled={!courseId}
                                className="flex-1 px-2 py-1 text-xs bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Clear Course
                            </button>
                            <button
                                onClick={handleClearCache}
                                className="flex-1 px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                            >
                                Clear All
                            </button>
                        </div>

                        {/* Data Freshness Indicator */}
                        <div className="text-xs text-gray-500 pt-2 border-t border-gray-100">
                            <div className="flex items-center space-x-1">
                                <div className="w-1 h-1 bg-green-400 rounded-full"></div>
                                <span>Auto-refresh: 5min</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CacheIndicator;
