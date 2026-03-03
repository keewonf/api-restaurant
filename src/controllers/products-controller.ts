import type { NextFunction, Request, Response } from "express";
import { AppError } from "@/utils/AppError";
import { z } from "zod";

class ProductController {
  async index(req: Request, res: Response, next: NextFunction) {
    try {
      return res.json({ message: "Ok" });
    } catch (error) {
      next(error);
    }
  }
}

export { ProductController };
