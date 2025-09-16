import { useState, useEffect } from 'react';
import rocketChatAPI from '../services/rocketChatApi';

const RocketChatIframe = () => {
    const [rocketChatUrl, setRocketChatUrl] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [checkingAvailability, setCheckingAvailability] = useState(false);
    const [iframeLoaded, setIframeLoaded] = useState(false);

    // Check RocketChat availability on component mount
    useEffect(() => {
        checkRocketChatAvailability();
    }, []);

    const checkRocketChatAvailability = async () => {
        try {
            setCheckingAvailability(true);
            setError(null);
            console.log('🔍 Checking EC2 RocketChat availability...');

            const result = await rocketChatAPI.checkEC2RocketChatAvailability();

            if (result.available) {
                // Use direct EC2 URL since X-Frame-Options has been resolved on server side
                // This ensures cookies and sessions work properly
                setRocketChatUrl('http://35.167.85.149:4002/channel/general');
                setError(null);
                console.log('✅ RocketChat available:', result);
            } else {
                setError(result.message);
                console.error('❌ RocketChat not available:', result);
            }
        } catch (err) {
            setError(`Check failed: ${err.message}`);
            console.error('❌ Availability check error:', err);
        } finally {
            setCheckingAvailability(false);
            setLoading(false);
        }
    };

    const handleIframeLoad = () => {
        console.log('📱 RocketChat iframe loaded successfully');
        setIframeLoaded(true);
    };

    const handleIframeError = () => {
        console.error('❌ RocketChat iframe failed to load');
        setError('RocketChat iframe failed to load');
        setIframeLoaded(false);
    };


    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Checking RocketChat service...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center max-w-md p-6">
                    <div className="text-red-500 mb-4">
                        <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">RocketChat Service Unavailable</h3>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <button
                        onClick={checkRocketChatAvailability}
                        disabled={checkingAvailability}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {checkingAvailability ? 'Checking...' : 'Retry Check'}
                    </button>

                    {/* Manual test links */}
          <div className="mt-6 text-left">
            <p className="text-sm text-gray-600 mb-2">Manual test connections:</p>
            <div className="space-y-1">
              {[
                'http://35.167.85.149:4002',
                'https://35.167.85.149:4002',
                'http://ec2.dev.xlearnedu.com:4002',
                'https://ec2.dev.xlearnedu.com:4002'
              ].map(url => (
                                <a
                                    key={url}
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block text-xs text-blue-600 hover:text-blue-800 break-all"
                                >
                                    {url}
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-full">
            {/* Header with info */}
            <div className="bg-blue-50 border-b border-blue-200 px-4 py-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${iframeLoaded ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                        <span className="text-sm text-blue-800">
                            RocketChat {iframeLoaded ? 'Loaded' : 'Loading'}: {rocketChatUrl}
                        </span>
                    </div>
                    <button
                        onClick={checkRocketChatAvailability}
                        disabled={checkingAvailability}
                        className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                        {checkingAvailability ? 'Checking' : 'Recheck'}
                    </button>
                </div>
            </div>

            {/* RocketChat iframe */}
            <iframe
                src={rocketChatUrl}
                className="w-full h-full border-0"
                title="RocketChat"
                onLoad={handleIframeLoad}
                onError={handleIframeError}
                allow="microphone; camera; geolocation; notifications; fullscreen"
                style={{ height: 'calc(100% - 44px)' }} // Subtract header height
            />
        </div>
    );
};

export default RocketChatIframe;
