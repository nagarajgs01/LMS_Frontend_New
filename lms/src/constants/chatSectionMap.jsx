import ChatHeader from '../sections/chat/chat-main-component/header';
import ChatMainComponent from '../sections/chat/chat-main-component/index';
import PostHeader from '../sections/chat/post-main-component/post/header';
import PostMainComponent from '../sections/chat/post-main-component/index';
import FriendsMainComponent from '../sections/chat/friends-main-component/index';


const Empty = () => null;

export const CHAT_SECTION_MAP = {
  ai: {
    id: 'ai',
    title: 'AI Course',
    icon: '/icons/chat/ai-icon.png',
    content: ChatMainComponent,
  },
  announcement: {
    id: 'announcement',
    title: 'Announcement',
    icon: '/icons/chat/announcement-icon.png',
    // header: <AnnouncementHeader />,
    // content: <AnnouncementBody />,
    content: Empty,
  },

  friends: {
    id: 'friends',
    title: 'Friends',
    icon: '/icons/chat/friends/user-add.png',
    content: FriendsMainComponent
  },

  courseGroup: {
    id: 'courseGroup',
    title: 'Course Group',
    icon: '/icons/chat/group-icon.png',
    // header: <CourseGroupHeader />,
    // content: <CourseGroupBody />,
  },

  groupMessages: {
    id: 'groupMessages',
    title: 'Group Messages',
    icon: '/icons/chat/message-icon.svg',
    // header: <GroupMessagesHeader />,
    // content: <GroupMessagesBody />,
  },

  topicClassification: {
    id: 'topicClassification',
    title: 'Topic Classification',
    icon: '/icons/chat/hashtag-icon.png',
    // header: <TopicClassificationHeader />,
    // content: <TopicClassificationBody />,
  },

  post: {
    id: 'post',
    title: 'Post',
    icon: '/icons/chat/post-icon.png',
    content: PostMainComponent,
  },
  // Add more sections as needed
};
