import { Router } from "express";
import { prisma } from "../db";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    const moods = await prisma.moods.findMany({
      where: search
        ? { name: { contains: search, mode: "insensitive" } }
        : undefined,
      orderBy: { name: "asc" },
    });
    res.json(moods);
  } catch (error) {
    next(error);
  }
});

export { router as moodsRouter };
