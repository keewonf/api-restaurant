import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Deletes ALL existing entries
  await knex("products").del();

  // Inserts seed entries
  await knex("products").insert([
    { name: "Frango Grelhado Executivo", price: 28.9 },
    { name: "Porção de Batatas Fritas", price: 18.5 },
    { name: "Hambúrguer Artesanal", price: 32.9 },
    { name: "Pizza Margherita", price: 45.0 },
    { name: "Espaguete à Bolonhesa", price: 30.5 },
    { name: "Risoto de Frango", price: 34.9 },
    { name: "Filé de Tilápia Grelhado", price: 36.9 },
    { name: "Salada Caesar com Frango", price: 26.5 },
    { name: "Lasanha à Bolonhesa", price: 33.9 },
    { name: "Porção de Onion Rings", price: 22.5 },
  ]);
}
