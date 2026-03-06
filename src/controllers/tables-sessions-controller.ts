import type { NextFunction, Request, Response } from "express";
import { knex } from "@/database/knex";
import { z } from "zod";
import { AppError } from "@/utils/AppError.js";

const bodySchema = z.object({
  table_id: z.coerce.number().gt(0),
});

class TablesSessionsController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { table_id } = bodySchema.parse(req.body);

      const session = await knex<TablesSessionsRepository>("tables_sessions")
        .where({ table_id })
        .orderBy("opened_at", "desc")
        .first();

      if (session && !session.closed_at) {
        throw new AppError({
          message: "this table is already open",
          statusCode: 400,
        });
      }

      const [session_id] = await knex<TablesSessionsRepository>(
        "tables_sessions",
      ).insert({
        table_id,
      });

      return res.status(201).json({ id: session_id, table_id });
    } catch (error) {
      next(error);
    }
  }

  async index(req: Request, res: Response, next: NextFunction) {
    try {
      const sessions = await knex<TablesSessionsRepository>("tables_sessions")
        .select()
        .orderBy("closed_at", "asc")
        .orderBy("opened_at", "desc");

      return res.json(sessions);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = z.coerce
        .number({ message: "id must be a number" })
        .int()
        .positive()
        .parse(req.params.id);

      const session = await knex<TablesSessionsRepository>("tables_sessions")
        .where({ id })
        .orderBy("opened_at", "desc")
        .first();

      if (!session) {
        throw new AppError({
          message: "table not found",
          statusCode: 404,
        });
      }

      if (session.closed_at) {
        throw new AppError({
          message: "this session table is already closed",
        });
      }

      await knex<TablesSessionsRepository>("tables_sessions")
        .update({
          closed_at: knex.fn.now(),
        })
        .where({ id });

      return res.json();
    } catch (error) {
      next(error);
    }
  }
}

export { TablesSessionsController };
