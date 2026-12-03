import { Router } from "express";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";
import { s3 } from "../storage";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const { contentType } = req.body;
    const key = `covers/${randomUUID()}`;
    const url = await getSignedUrl(
      s3,
      new PutObjectCommand({
        Bucket: "kavya-covers",
        Key: key,
        ContentType: contentType,
      }),
      { expiresIn: 300 },
    );

    const readableUrl = `${process.env.AWS_ENDPOINT_URL_S3}/kavya-covers/${key}`;

    res.json({ url, key, readableUrl });
  } catch (error) {
    next(error);
  }
});

export { router as UploadRouter };
