import ChatHeader from '../sections/chat/chat-main-component/header';
import ChatMainComponent from '../sections/chat/chat-main-component/index';
import PostHeader from '../sections/chat/post-main-component/header';
import PostMainComponent from '../sections/chat/post-main-component/index';

export const CHAT_SECTION_MAP = {
  ai: {
    id: 'ai',
    title: 'AI Course',
    icon: '/icons/chat/ai-icon.png',
    header: ChatHeader,
    content: ChatMainComponent,
  },
  announcement: {
    id: 'announcement',
    title: 'Announcement',
    icon: '/icons/chat/announcement-icon.png',
    // header: <AnnouncementHeader />,
    // content: <AnnouncementBody />,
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
    header: PostHeader,
    content: PostMainComponent,
  },
  // Add more sections as needed
};
