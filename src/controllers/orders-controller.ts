import type { NextFunction, Request, Response } from "express";
import { knex } from "@/database/knex";
import { AppError } from "@/utils/AppError";
import { z } from "zod";

class OrdersController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const bodySchema = z.object({
        table_session_id: z.coerce.number().gt(0),
        product_id: z.coerce.number().gt(0),
        quantity: z.number(),
      });

      const { table_session_id, product_id, quantity } = bodySchema.parse(
        req.body,
      );

      const [session, product] = await Promise.all([
        knex<TablesSessionsRepository>("tables_sessions")
          .where({ id: table_session_id })
          .first(),
        knex<ProductRepository>("products").where({ id: product_id }).first(),
      ]);

      if (!session) {
        throw new AppError({
          message: "Table session not found",
          statusCode: 404,
        });
      }
      if (session.closed_at) {
        throw new AppError({
          message: "Table session is closed",
        });
      }

      if (!product) {
        throw new AppError({
          message: "Product not found",
          statusCode: 404,
        });
      }

      const order = await knex<OrderRepository>("orders").insert({
        table_session_id,
        product_id,
        quantity,
        price: product.price,
      });

      return res.status(201).json();
    } catch (error) {
      next(error);
    }
  }

  async index(req: Request, res: Response, next: NextFunction) {
    try {
      const table_session_id = z.coerce
        .number({ message: "id must be a number" })
        .int()
        .positive()
        .parse(req.params.table_session_id);

      const orders = await knex<OrderRepository>("orders as o")
        .select(
          "o.id",
          "o.table_session_id",
          "o.product_id",
          "p.name as product_name",
          "o.quantity",
          "o.price",
          knex.raw("(o.price * o.quantity) as total"),
          "o.created_at",
          "o.updated_at",
        )
        .innerJoin("products as p", "p.id", "o.product_id")
        .where({ table_session_id })
        .orderBy("o.created_at", "desc");

      if (orders.length === 0) {
        throw new AppError({
          message: "order not found for this table session",
          statusCode: 404,
        });
      }
      return res.json(orders);
    } catch (error) {
      next(error);
    }
  }

  async show(req: Request, res: Response, next: NextFunction) {
    const table_session_id = z.coerce
      .number({ message: "id must be a number" })
      .int()
      .positive()
      .parse(req.params.table_session_id);

    const session = await knex<TablesSessionsRepository>("tables_sessions")
      .where({ id: table_session_id })
      .first();

    if (!session || session.closed_at) {
      throw new AppError({
        message: "table session not found",
        statusCode: 404,
      });
    }

    const orders = await knex("orders")
      .select(
        knex.raw("COALESCE(SUM(orders.price * orders.quantity),0) as total"),
        knex.raw("COALESCE(SUM(orders.quantity),0) as quantity"),
      )
      .where({
        table_session_id,
      })
      .first();

    return res.json({ orders });
  }
}

export { OrdersController };
