
// Course List
import ChatComponent from "@/sections/dashboard/chatbot";
import AssignmentComponent from "@/sections/assignments/AssignmentComponent";
import DashboardCourse from "@/sections/course/dashboard-course";
import LearningScheduleComponent from "@/sections/learning_schedule/LearningScheduleComponent";
import PostComponent from "@/sections/posts/PostComponent";
import SkillGraphComponent from "@/sections/skill_graph/SkillGraphComponent";
import React from "react";

const courseList1 = [
  {
    instructor: "Sylvia Reyes",
    title: "[CS01]Computer Science",
    subtitle: "8 UNTS · 95 SKILLS",
    avatar: "/icons/course/instructor.png",
  },
  {
    instructor: "Sylvia Reyes",
    title: "[CS02]Data Structures",
    subtitle: "6 UNTS · 78 SKILLS",
    avatar: "/icons/course/instructor.png",
  },
];


const posts = [
  {
    title: "Test post",
    time: "12:14 PM",
    body: "In this course, we'll be teaching the concepts of the JavaScript language and the cool functions you can usewith it in the concepts of",
    instructor: {
      name: "Sylvia Reyes",
      role: "Instructor",
      image: "/icons/course/instructor.png",
    },
    category: "Question",
    link: "#",
    stats: {
      likes: 12,
      comments: 12,
      shares: 12,
    },
  },
  {
    title: "Test post",
    time: "12:14 PM",
    body: "In this course, we'll be teaching the concepts of the JavaScript language and the cool functions you can usewith it in the concepts of",
    instructor: {
      name: "Sylvia Reyes",
      role: "Instructor",
      image: "/icons/course/instructor.png",
    },
    category: "Question",
    link: "#",
    stats: {
      likes: 12,
      comments: 12,
      shares: 12,
    },
  }
];