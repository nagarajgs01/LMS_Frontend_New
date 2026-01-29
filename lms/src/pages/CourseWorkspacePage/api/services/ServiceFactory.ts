import {IAssignmentService, ICourseService, ICourseUnitService, IServiceFactory } from "../endpoints";
import  {AssignmentService} from './AssignmentService'
// import { CourseService } from "./CourseService";         //Uncomment when merged with Hyun Kyo's code
// import { CourseUnitService } from "./CourseUnitService";

export class ServiveFactory implements IServiceFactory{
    getCourseService(): ICourseService {
        throw new Error("Method not implemented.");
    }
    getCourseUnitService(): ICourseUnitService {
        throw new Error("Method not implemented.");
    }
    getAssignmentService(): IAssignmentService {
        throw new Error("Method not implemented.");
    }

}