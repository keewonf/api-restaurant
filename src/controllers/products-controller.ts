import type { NextFunction, Request, Response } from "express";
import { knex } from "@/database/knex";
import { AppError } from "@/utils/AppError";
import { z } from "zod";

class ProductController {
  async index(req: Request, res: Response, next: NextFunction) {
    try {
      const { name } = req.query;

      const products = await knex<ProductRepository>("products")
        .select()
        .whereLike("name", `%${name ?? ""}%`)
        .orderBy("name");

      return res.json(products);
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const bodySchema = z.object({
        name: z.string().trim().min(6),
        price: z.coerce.number().gt(0),
      });
      const { name, price } = bodySchema.parse(req.body);

      await knex<ProductRepository>("products").insert({ name, price });

      return res.status(201).json();
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const paramsSchema = z.object({
        id: z.coerce.number().int().positive(),
      });
      const bodySchema = z.object({
        name: z.string().trim().min(6),
        price: z.coerce.number().gt(0),
      });

      const data = bodySchema
        .partial()
        .refine((data) => Object.keys(data).length > 0, {
          message: "At least one field must be provided",
        })
        .parse(req.body);

      const { id } = paramsSchema.parse(req.params);

      const updated = await knex<ProductRepository>("products")
        .where({ id })
        .update({ ...data, updated_at: knex.fn.now() });

      if (updated === 0) {
        throw new AppError({ message: "Product not found" });
      }

      return res.json();
    } catch (error) {
      next(error);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      const paramsSchema = z.object({
        id: z.coerce.number().int().positive(),
      });

      const { id } = paramsSchema.parse(req.params);

      const removed = await knex<ProductRepository>("products")
        .delete()
        .where({ id });

      if (removed === 0) {
        throw new AppError({ message: "Product not found" });
      }

      return res.json();
    } catch (error) {
      next(error);
    }
  }
}

export { ProductController };
