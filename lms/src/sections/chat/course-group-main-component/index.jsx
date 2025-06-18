import CourseGroupHeader from './header';

const CourseGroupComponent = ( {selectedChatSectionParams} ) => {
    return (
        <>
            {/* Header */}
            <div className="border-b border-[rgba(203,213,224,1)] px-6 py-[11.5px] h-[57px]">
                <CourseGroupHeader params={selectedChatSectionParams}/>
            </div>
        </>
    )
}
export default CourseGroupComponent;