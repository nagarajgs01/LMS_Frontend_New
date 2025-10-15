import { useState, useEffect, useRef, useMemo } from 'react';
import smartCache from '../utils/smartCache';

/**
 * Custom hook for managing data version and cache invalidation
 * Checks if cached data is stale compared to remote version
 */
export const useDataVersion = (courseId, dataType = 'course') => {
    const [isStale, setIsStale] = useState(false);
    const [localVersion, setLocalVersion] = useState(null);
    const [remoteVersion, setRemoteVersion] = useState(null);
    const intervalRef = useRef(null);

    // Check data version periodically
    useEffect(() => {
        if (!courseId) return;

        const checkVersion = async () => {
            try {
                // Get cached version
                const cached = smartCache.get(courseId, dataType);
                const cachedVersion = cached?.version || null;
                setLocalVersion(cachedVersion);

                // In a real app, you'd fetch the remote version from an API
                // For demo, we'll simulate checking last-modified timestamp
                const remoteVersionResponse = await fetch(`/api/version/${dataType}/${courseId}`, {
                    method: 'HEAD'
                }).catch(() => null);

                if (remoteVersionResponse) {
                    const lastModified = remoteVersionResponse.headers.get('last-modified');
                    const remoteVer = lastModified ? new Date(lastModified).getTime() : Date.now();
                    setRemoteVersion(remoteVer);

                    // Check if data is stale
                    const stale = smartCache.isStale(courseId, dataType, remoteVer);
                    setIsStale(stale);
                }
            } catch (error) {
                console.warn('Version check failed:', error);
            }
        };

        // Initial check
        checkVersion();

        // Set up periodic version checking (every 2 minutes)
        intervalRef.current = setInterval(checkVersion, 2 * 60 * 1000);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [courseId, dataType]);

    // Force refresh function
    const forceRefresh = async (refreshFunction) => {
        try {
            const freshData = await smartCache.forceRefresh(courseId, dataType, refreshFunction);
            setIsStale(false);
            setLocalVersion(freshData.version || Date.now());
            return freshData;
        } catch (error) {
            console.error('Force refresh failed:', error);
            throw error;
        }
    };

    return {
        isStale,
        localVersion,
        remoteVersion,
        forceRefresh
    };
};

/**
 * Hook for watching multiple data types
 */
export const useMultiDataVersion = (courseId, dataTypes = ['course', 'course-details', 'course-content']) => {
    const [staleData, setStaleData] = useState({});
    const [lastChecked, setLastChecked] = useState(null);

    // Use useMemo to stabilize dataTypes reference
    const stableDataTypes = useMemo(() => dataTypes, [JSON.stringify(dataTypes)]);

    useEffect(() => {
        if (!courseId) return;

        const checkAllVersions = async () => {
            const staleStatus = {};

            for (const dataType of stableDataTypes) {
                try {
                    // Simulate version check
                    const isStale = smartCache.isStale(courseId, dataType);
                    staleStatus[dataType] = isStale;
                } catch (error) {
                    console.warn(`Version check failed for ${dataType}:`, error);
                    staleStatus[dataType] = false;
                }
            }

            setStaleData(staleStatus);
            setLastChecked(new Date());
        };

        // Initial check
        checkAllVersions();

        // Periodic check every 3 minutes
        const interval = setInterval(checkAllVersions, 3 * 60 * 1000);

        return () => clearInterval(interval);
    }, [courseId, stableDataTypes]);

    // Get count of stale data types
    const staleCount = Object.values(staleData).filter(Boolean).length;
    const hasStaleData = staleCount > 0;

    return {
        staleData,
        staleCount,
        hasStaleData,
        lastChecked
    };
};

export default useDataVersion;
