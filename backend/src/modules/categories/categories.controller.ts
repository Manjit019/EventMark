import { Response, NextFunction } from "express";
import { AuthRequest } from "../../middleware/auth";
import * as svc from "./categories.service";

export async function getAll(
  _req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json(await svc.getAllCategories());
  } catch (err) {
    next(err);
  }
}

export async function create(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    res.status(201).json(await svc.createCategory(req.body));
  } catch (err) {
    next(err);
  }
}

export async function update(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json(await svc.updateCategory(req.params.id as string, req.body));
  } catch (err) {
    next(err);
  }
}

export async function remove(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    await svc.deleteCategory(req.params.id as string);
    res.json({ message: "Category deleted" });
  } catch (err) {
    next(err);
  }
}
