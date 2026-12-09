import "express";

declare global {
  namespace Express {
    interface User {
      publicId: string;
      name: string;
      email: string;
      role: "elderly" | "caregiver" | "volunteer";
      verified: boolean;
      createdAt: Date;
      updatedAt: Date;
    }

    interface Request {
      user?: User;
    }
  }
}

export {};
