import Model from "../models/Permission.model.js";
import { masterService } from "./master.service.js";
export default masterService(Model, "name", "Permission");
