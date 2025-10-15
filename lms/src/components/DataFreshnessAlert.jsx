import React from 'react';

/**
 * Data Freshness Alert Component
 * Shows alert when cached data might be outdated
 */
const DataFreshnessAlert = ({
    isStale,
    onRefresh,
    onDismiss,
    message = "Course data may be outdated. Refresh to get the latest information.",
    type = "warning" // "warning", "info", "error"
}) => {
    if (!isStale) return null;

    const alertStyles = {
        warning: "bg-yellow-50 border-yellow-200 text-yellow-800",
        info: "bg-blue-50 border-blue-200 text-blue-800",
        error: "bg-red-50 border-red-200 text-red-800"
    };

    const iconStyles = {
        warning: "text-yellow-400",
        info: "text-blue-400",
        error: "text-red-400"
    };

    const buttonStyles = {
        warning: "bg-yellow-100 hover:bg-yellow-200 text-yellow-800",
        info: "bg-blue-100 hover:bg-blue-200 text-blue-800",
        error: "bg-red-100 hover:bg-red-200 text-red-800"
    };

    return (
        <div className={`border rounded-lg p-4 mb-4 ${alertStyles[type]} animate-slide-down`}>
            <div className="flex items-start">
                {/* Icon */}
                <div className="flex-shrink-0">
                    <svg
                        className={`w-5 h-5 ${iconStyles[type]}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                    >
                        {type === 'warning' && (
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        )}
                        {type === 'info' && (
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        )}
                        {type === 'error' && (
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        )}
                    </svg>
                </div>

                {/* Content */}
                <div className="ml-3 flex-1">
                    <p className="text-sm font-medium">
                        {message}
                    </p>
                </div>

                {/* Actions */}
                <div className="ml-4 flex-shrink-0 flex space-x-2">
                    <button
                        onClick={onRefresh}
                        className={`text-xs px-3 py-1 rounded font-medium transition-colors ${buttonStyles[type]}`}
                    >
                        Refresh Now
                    </button>
                    {onDismiss && (
                        <button
                            onClick={onDismiss}
                            className={`text-xs px-2 py-1 rounded font-medium transition-colors ${buttonStyles[type]}`}
                        >
                            ×
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DataFreshnessAlert;
