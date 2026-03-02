import type { NextFunction, Request, Response } from "express";

class ProductController {
  async index(req: Request, res: Response, next: NextFunction) {
    try {
      return res.json({ message: "Ok" });
    } catch (err) {
      next(err);
    }
  }
}

export { ProductController };
