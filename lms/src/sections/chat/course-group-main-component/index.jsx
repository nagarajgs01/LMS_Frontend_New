import CourseGroupHeader from './header';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import { useState } from 'react';

const CourseGroupComponent = ( {selectedChatSectionParams} ) => {
    const [messages, setMessages] = useState([
        {
          id: 1,
          sender: 'Sylvia Reyes',
          time: '07:40 AM',
          content: "Hi, everyone! 👋\nI'd like to start this thread to discuss social media marketing.",
          avatarUrl: 'https://randomuser.me/api/portraits/women/44.jpg',
          reactions: [
            { emoji: '👍', count: 2 },
            { emoji: '❤️', count: 1 }
          ],
          file: null
        },
        {
            id: 2,
            sender: 'Alfonso Vacaaro',
            time: '10:00 AM',
            content: 'joined along with Brandon Francisco',
            avatarUrl: 'https://randomuser.me/api/portraits/men/45.jpg',
            file: null,
            reactions: []
        },
        {
            id: 4,
            sender: 'Kaiya Lubin',
            time: '12:00 PM',
            content: 'Please check this file',
            avatarUrl: 'https://randomuser.me/api/portraits/women/45.jpg',
            file: { name: 'ReactJS-for-beginner.pdf', size: '4.5 MB' },
            reactions: []
        },
        {
            id: 5,
            sender: 'Kaith Lubin',
            time: '12:10 PM',
            content: 'Hi, everyone!',
            avatarUrl: 'https://randomuser.me/api/portraits/women/42.jpg',
            reactions: []
        }
      ]);
    const handleSend = (newMessage) => {
        setMessages([...messages, newMessage]);
    };

    return (
        <>
            {/* Header */}
            <div className="border-b border-[rgba(203,213,224,1)] px-6 py-[11.5px] h-[57px]">
                <CourseGroupHeader params={selectedChatSectionParams}/>
            </div>
            {/* Main Content */}
            {/* <iframe src="http://coursistant.com:4000" width="100%" height="800px"></iframe> */}
            {/* <iframe src="http://localhost:5173" width="100%" height="800px"></iframe> */}
            <div className="h-full flex flex-col">
                <div className="p-4">
                    <MessageList messages={messages} />
                </div>
                <div className="flex-1"/>
                <div className="p-4">
                    <MessageInput onSend={handleSend} />
                </div>
            </div>
        </>
    )
}
export default CourseGroupComponent;