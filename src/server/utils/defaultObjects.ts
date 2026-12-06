import { mongoose } from "~/database/database";
import { Category } from "../models/category.model";
import { Subcategory } from "../models/subcategory.model";
import { WithIdObject } from "../types/common";

const { Types } = mongoose;

export const defaultCategory: WithIdObject<Category> = {
  _id: new Types.ObjectId("000000000000000000000001"),
  slug: "",
  name: { bg: "", en: "" },
  isActive: true,
  files: [],
  thumbnail: "",
  subcategories: [],
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

export const defaultSubcategory: WithIdObject<Subcategory> = {
  _id: new Types.ObjectId("000000000000000000000001"),
  slug: "",
  name: { bg: "", en: "" },
  isActive: true,
  createdAt: new Date(0),
  updatedAt: new Date(0),
};
