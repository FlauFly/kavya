import { Router } from "express";
import { prisma } from "../db";
import { createSourceSchema, updateSourceSchema } from "../schemas/source";
import z from "zod";

const router = Router();

// GET /sources?search=<string>
router.get("/", async (req, res, next) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    const sources = await prisma.sources.findMany({
      where: search
        ? { name: { contains: search, mode: "insensitive" } }
        : undefined,
      orderBy: { name: "asc" },
      take: 20,
    });
    res.json(sources);
  } catch (error) {
    next(error);
  }
});

// GET /sources/:id
router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: { message: "Invalid id" } });
    }

    const source = await prisma.sources.findUnique({ where: { id } });
    if (!source) {
      return res.status(404).json({ error: { message: "Source not found" } });
    }

    const links = await prisma.work_sources.findMany({
      where: { source_id: id },
      select: { work_id: true },
    });
    const workIds = links.map((l) => l.work_id);

    const works =
      workIds.length > 0
        ? await prisma.works.findMany({
            where: { id: { in: workIds } },
            include: { authors: true },
            orderBy: { title: "asc" },
          })
        : [];

    res.json({ ...source, works });
  } catch (error) {
    next(error);
  }
});

// POST /sources
router.post("/", async (req, res, next) => {
  const parsed = createSourceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: z.flattenError(parsed.error) });
  }

  try {
    const source = await prisma.sources.create({ data: parsed.data });
    res.status(201).json(source);
  } catch (error) {
    next(error);
  }
});

// PATCH /sources/:id
router.patch("/:id", async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: { message: "Invalid id" } });
  }
  const parsed = updateSourceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: z.flattenError(parsed.error) });
  }

  try {
    const existing = await prisma.sources.findUnique({ where: { id } });
    if (!existing)
      return res.status(404).json({ error: { message: "Author not found" } });
    const source = await prisma.sources.update({
      where: { id },
      data: parsed.data,
    });
    res.json(source);
  } catch (error) {
    next(error);
  }
});

export { router as sourcesRouter };
