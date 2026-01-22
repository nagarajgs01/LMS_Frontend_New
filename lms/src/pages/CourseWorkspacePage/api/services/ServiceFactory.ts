import {IAssignmentService, ICourseService, ICourseUnitService, IServiceFactory } from "../endpoints";
import  {AssignmentService} from './AssignmentService'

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