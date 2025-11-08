import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const app = express();
const PORT = process.env.PORT ?? 4000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const imagePath = path.join(__dirname, "public", "sample.jpg");
const imageBuffer = fs.readFileSync(imagePath);

const fixedLastModified = new Date("2024-01-01T00:00:00Z").toUTCString();
const fixedEtag = 'W/"fixed-etag"';

const sendImage = (req, res, headers = {}) => {
  const etag =
    typeof headers.ETag === "function" ? headers.ETag(req) : headers.ETag;
  const lastModifiedValue =
    typeof headers["Last-Modified"] === "function"
      ? headers["Last-Modified"](req)
      : headers["Last-Modified"];

  const ifNoneMatch = req.headers["if-none-match"];
  const ifModifiedSince = req.headers["if-modified-since"];

  if (ifNoneMatch && ifNoneMatch === etag) {
    res.set({
      "Cache-Control": headers["Cache-Control"],
      ETag: etag,
      "Last-Modified": lastModifiedValue
    });
    res.status(304).end();
    return;
  }

  if (
    ifModifiedSince &&
    Date.parse(ifModifiedSince) >= Date.parse(lastModifiedValue)
  ) {
    res.set({
      "Cache-Control": headers["Cache-Control"],
      ETag: etag,
      "Last-Modified": lastModifiedValue
    });
    res.status(304).end();
    return;
  }

  const mimeType = "image/jpeg";
  res.set({
    "Content-Type": mimeType,
    "Content-Length": imageBuffer.length,
    "Cache-Control": headers["Cache-Control"],
    ETag: etag,
    "Last-Modified": lastModifiedValue
  });
  res.send(imageBuffer);
};

app.get("/img/max-age", (req, res) => {
  sendImage(req, res, {
    "Cache-Control": "public, max-age=3600",
    ETag: fixedEtag,
    "Last-Modified": fixedLastModified
  });
});

app.get("/img/no-cache", (req, res) => {
  sendImage(req, res, {
    "Cache-Control": "no-cache",
    ETag: () => `W/"${Date.now()}"`,
    "Last-Modified": () => new Date().toUTCString()
  });
});

app.get("/img/short", (req, res) => {
  sendImage(req, res, {
    "Cache-Control": "public, max-age=5",
    ETag: fixedEtag,
    "Last-Modified": fixedLastModified
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

