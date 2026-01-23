# Component Architecture Documentation

## Overview
This document outlines the architectural decisions made during the refactoring of the AssignmentEdit and AssignmentSubmit components in the DetailWorkspacePage.

## Component Naming Convention

### Before Refactoring
Components in the AssignmentEdit and AssignmentSubmit directories had redundant "Assignment" prefixes that were repetitive given their location within specifically named directories.

### After Refactoring
Redundant "Assignment" prefixes have been removed to create cleaner, more concise component names:

#### AssignmentEdit Directory
- `AssignmentEditor.tsx` → `Editor.tsx`
- `AssignmentHeader.tsx` → `Header.tsx`
- `AssignmentInfoRow.tsx` → `InfoRow.tsx`
- `AssignmentSettingsSection.tsx` → `SettingsSection.tsx`
- `ActionButtons.tsx` → `ActionButtons.tsx` (unchanged, already appropriate)

#### AssignmentSubmit Directory
- `AssignmentHeader.tsx` → `Header.tsx`
- `AssignmentDescription.tsx` → `Description.tsx`
- `AttachmentsSection.tsx` → `AttachmentsSection.tsx` (unchanged, already appropriate)
- `SubmissionForm.tsx` → `SubmissionForm.tsx` (unchanged, already appropriate)

## Component Structure Optimization

### Principles Applied
- Each component should ideally be under 100 lines of code
- Avoid excessive subdivision of simple components
- Group related features together into cohesive component sets
- Maintain clear responsibility boundaries between components

### Current Component Responsibilities

#### AssignmentEdit Components
- **Header**: Manages the assignment title input field
- **InfoRow**: Reusable form row component with icon, label, and child controls
- **SettingsSection**: Handles assignment-specific settings (late submissions, resubmission limits)
- **Editor**: Provides rich text editor for assignment description
- **ActionButtons**: Contains save/cancel buttons for form actions

#### AssignmentSubmit Components
- **Header**: Displays assignment metadata including title, type, due time, and review summary
- **Description**: Shows the assignment description content
- **AttachmentsSection**: Lists assignment attachment files
- **SubmissionForm**: Manages the student submission process and view

## State Management Pattern

### ViewModel Architecture
The components utilize a ViewModel pattern with slice architecture:
- **Slices**: Defined in `index.slice.ts` files, containing state management logic
- **Stores**: Located in the parent `stores/` directory, managing global component state
- **Components**: Focus on presentation logic and user interaction handling

### Benefits
- Clear separation of concerns between presentation and business logic
- Reusable state management logic across components
- Predictable state updates through centralized store
- Type safety through TypeScript interfaces

## Feature-Based Organization

Components are organized by functional areas:
- **Editing features** are grouped in the AssignmentEdit directory
- **Submission features** are grouped in the AssignmentSubmit directory
- **Review features** remain in the AssignmentReview directory (untouched in this refactor)

This approach enables:
- Better code discoverability
- Reduced coupling between different feature sets
- Independent development and testing of features
- Scalable architecture for future enhancements