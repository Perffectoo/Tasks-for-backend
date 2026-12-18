import { HUserDocuemt } from "../../DB/models/user.model";

declare global {
  namespace Express {
    interface Request {
      user?: HUserDocuemt;
    }

    namespace Multer {
      interface File {
        finalPath?: string;
      }
    }
  }
}

export {};