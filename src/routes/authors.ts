import { Router } from "express";
import { prisma } from "../db";
import { createAuthorSchema, updateAuthorSchema } from "../schemas/author";
import z from "zod";

const router = Router();

// GET /authors?search=<string>
router.get("/", async (req, res, next) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    const authors = await prisma.authors.findMany({
      where: search
        ? { name: { contains: search, mode: "insensitive" } }
        : undefined,
      orderBy: { name: "asc" },
      take: 20,
    });
    res.json(authors);
  } catch (error) {
    next(error);
  }
});

// GET /authors/:id
router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: { message: "Invalid id" } });
    }

    const author = await prisma.authors.findUnique({
      where: { id },
      include: {
        works: {
          include: { authors: true },
          orderBy: { title: "asc" },
        },
      },
    });

    if (!author) {
      return res.status(404).json({ error: { message: "Author not found" } });
    }

    res.json(author);
  } catch (error) {
    next(error);
  }
});

// POST /authors
router.post("/", async (req, res, next) => {
  const parsed = createAuthorSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: z.flattenError(parsed.error) });
  }

  try {
    const author = await prisma.authors.create({ data: parsed.data });
    res.status(201).json(author);
  } catch (error) {
    next(error);
  }
});

// PATCH /authors/:id
router.patch("/:id", async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: { message: "Invalid id" } });
  }
  const parsed = updateAuthorSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: z.flattenError(parsed.error) });
  }

  try {
    const existing = await prisma.authors.findUnique({ where: { id } });
    if (!existing)
      return res.status(404).json({ error: { message: "Author not found" } });
    const author = await prisma.authors.update({
      where: { id },
      data: parsed.data,
    });
    res.json(author);
  } catch (error) {
    next(error);
  }
});

export { router as authorsRouter };
