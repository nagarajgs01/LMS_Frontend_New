## API Service & Type Architecture

### Overview

This architecture establishes a structured approach to API integration, promoting type safety, consistency, and
maintainability across our frontend application.

### Core Principles

**1. Service-Centric Organization**

- Each service (`ICourseService`, `ICourseUnitService`, `IAssignmentService`) encapsulates all operations for a specific
  domain entity
- Services act as clean abstraction layers between UI components and backend APIs
- Follows Single Responsibility Principle—one service, one entity

**2. Consistent Method Signatures**

- **Query-first pattern**: All methods accept a query object as the first parameter
- **Create operations**: Use `Omit<Query, 'id'>` to exclude the identifier (which doesn't exist yet)
- **HTTP method alignment**: `get*` → GET, `delete*` → DELETE, other mutations → POST/PUT

**3. Type Safety & Naming Conventions**

- **Request types**: Suffixed with `Request` (e.g., `CreateCourseRequest`)
- **Response types**: Suffixed with `Response` (e.g., `CourseDetailResponse`)
- **Query types**: Define required identifiers for API calls
- **Type reuse**: Leverage TypeScript's utility types (`Omit`, `Pick`, etc.) to minimize duplication

### Type System Structure

```
/api
  /services    # Service interfaces defining API contracts
  /types       # API-specific type definitions (Request/Response/Query)
/types         # Core business entities (shared across application)
```

**Separation of Concerns:**

- **API types**: Mirror backend API contracts exactly
- **Business types**: Define frontend domain models
- **Lightweight mapping**: Use TypeScript's type system for compile-time transformations without runtime overhead

---

## API Specification Template for Backend Implementation

### 1. Overview

This document provides API specifications for the Course Management System. All endpoints should follow RESTful
conventions and include proper OpenAPI/SpringDoc annotations for documentation generation.

### 2. Core Design Patterns

#### 2.1 Request/Response Pattern

- **Query Parameters**: Always passed as path variables or query parameters
- **Request Body**: Used for create/update operations with DTOs
- **Response Body**: Always returns JSON with consistent structure

#### 2.2 Naming Conventions

- **Endpoints**: `/api/{resource}/{action}` format
- **DTO Classes**: Suffix with `Request`, `Response`, or `Query`
- **Methods**: Follow HTTP verb semantics (`GET`, `POST`, `PUT`, `DELETE`)

### 3. Course Service API Specifications

#### 3.1 Endpoints Structure

```java
@RestController
@RequestMapping("/api/courses")
public class CourseController {
    // Implementations below
}
```

#### 3.2 Data Transfer Objects (DTOs)

**Base Entity Types:**

```java
// CourseInfo.java
public class CourseInfo {
    private String courseCode;
    private String name;
    private String description;
    private String school;
    private String semester;
    private String teacherName;
    private String teacherPhone;
    private String teacherEmail;
    private List<CourseUnit> courseUnits;
    
    // Getters, setters, constructors
}

// CourseUnit.java
public class CourseUnit {
    private String id;
    private Integer index; // Starting from 0
    private String title;
    private String description; // Markdown content (HTML disallowed)
    private List<AssignmentThumbnail> assignments;
    
    // Getters, setters, constructors
}

// AssignmentThumbnail.java
public class AssignmentThumbnail {
    private String id;
    private Integer index; // Starting from 0
    private String title;
    private String type;
    private String dueTime; // ISO 8601 format: "yyyy-MM-dd'T'HH:mm:ss"
    
    // Role-specific information (mutually exclusive fields)
    // For students:
    private Integer submissionsCount;
    private Double grade; // null if not graded
    
    // For teachers:
    private Integer totalStudentsCount;
    private Integer submittedCount;
    private Integer gradedCount;
    private Double averageGrade;
    
    // IMPORTANT: These fields are mutually exclusive
    // - For student view: only student-specific fields are populated (submissionsCount, grade)
    // - For teacher view: only teacher-specific fields are populated (totalStudentsCount, submittedCount, gradedCount, averageGrade)
    // Documentation should clearly indicate this mutual exclusivity
    
    // Getters, setters, constructors
}
```

**API-Specific DTOs:**

```java
// CourseQuery.java - For path/query parameters
public class CourseQuery {
    @PathVariable
    private String courseCode;
    
    // Getters, setters
}

// CourseDetailResponse.java - Exactly matches CourseInfo
public class CourseDetailResponse extends CourseInfo {
    // Inherits all fields from CourseInfo
}

// CreateCourseRequest.java - CourseInfo without courseUnits
public class CreateCourseRequest {
    // All fields from CourseInfo EXCEPT courseUnits
    private String name;
    private String description;
    private String school;
    private String semester;
    private String teacherName;
    private String teacherPhone;
    private String teacherEmail;
    
    // Getters, setters
}

// CourseUpdateRequest.java - CourseInfo without courseCode and courseUnits
public class CourseUpdateRequest {
    // All fields from CourseInfo EXCEPT courseCode and courseUnits
    private String name;
    private String description;
    private String school;
    private String semester;
    private String teacherName;
    private String teacherPhone;
    private String teacherEmail;
    
    // Getters, setters
}
```

### 3.3 API Endpoints Implementation

```java
@RestController
@RequestMapping("/api/courses")
public class CourseController {
    
    /**
     * Get course details
     * GET /api/courses/{courseCode}
     * 
     * @param courseCode Path variable
     * @return CourseDetailResponse containing full course information
     */
    @GetMapping("/{courseCode}")
    @Operation(summary = "Get course details")
    public ResponseEntity<CourseDetailResponse> getCourseDetail(
            @PathVariable String courseCode) {
        // Implementation
    }
    
    /**
     * Create a new course
     * POST /api/courses
     * 
     * Note: courseCode is generated by the server, not provided by client
     * 
     * @param request CreateCourseRequest containing course information
     * @return 201 Created with location header
     */
    @PostMapping
    @Operation(summary = "Create a new course")
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<Void> createCourse(
            @Valid @RequestBody CreateCourseRequest request) {
        // Implementation
    }
    
    /**
     * Update an existing course
     * PUT /api/courses/{courseCode}
     * 
     * @param courseCode Path variable
     * @param updates CourseUpdateRequest with fields to update
     * @return 204 No Content on success
     */
    @PutMapping("/{courseCode}")
    @Operation(summary = "Update course information")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public ResponseEntity<Void> updateCourse(
            @PathVariable String courseCode,
            @Valid @RequestBody CourseUpdateRequest updates) {
        // Implementation
    }
    
    /**
     * Delete a course
     * DELETE /api/courses/{courseCode}
     * 
     * @param courseCode Path variable
     * @return 204 No Content on success
     */
    @DeleteMapping("/{courseCode}")
    @Operation(summary = "Delete a course")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public ResponseEntity<Void> deleteCourse(
            @PathVariable String courseCode) {
        // Implementation
    }
}
```

### 4. Important Implementation Notes

#### 4.1 TypeScript Type Equivalents

When you see TypeScript utility types in the frontend specifications:

- `Omit<Type, Keys>` → Create a new DTO class without those fields
- `Type & OtherType` → Combine all fields from both types in one DTO
- `Partial<Type>` → All fields optional (use `@Nullable` or `Optional` in Java)

#### 4.2 Mutual Exclusive Fields Pattern

For the `AssignmentThumbnail` role-specific fields:

- **Approach 1**: Single DTO with all fields, document mutual exclusivity
- **Approach 2**: Use inheritance with `@JsonTypeInfo` for polymorphic serialization
- **Recommendation**: Approach 1 is simpler; add clear Javadoc about field usage

#### 4.3 Validation

- Use Jakarta Bean Validation annotations (`@NotNull`, `@Size`, `@Pattern`, etc.)
- Add `@Valid` annotation on controller method parameters
- Implement custom validators for complex validation rules