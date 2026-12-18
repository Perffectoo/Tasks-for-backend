import{CorsOptions} from "cors";
import { WHILE_LIST } from "../../config/config.service";



const whiteList: string[] = WHILE_LIST;

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // POSTMAN || CURL
    if (!origin) return callback(null, true);
    // origin of request
    if (whiteList.includes(origin)) return callback(null, true);

    return callback(new Error("Not Allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
};