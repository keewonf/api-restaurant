import path from "node:path";

export default {
  client: "sqlite3",
  connection: {
    filename: path.resolve("src", "database", "database.db"),
  },
  pool: {
    afterCreate: (connection: any, done: any) => {
      connection.run("PRAGMA foreign_keys = ON");
      done();
    },
  },
  useNullAsDefault: true,
  migrations: {
    extensions: "ts",
    directory: path.resolve("src", "database", "migrations"),
  },
  seeds: {
    extensions: "ts",
    directory: path.resolve("src", "database", "seeds"),
  },
};