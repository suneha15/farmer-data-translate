import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from "@jest/globals";
import request from "supertest";
import { createApp } from "../src/presentation/app.js";
import { createTestServices } from "./mocks/test-services.js";

describe("API", () => {
  afterEach(() => {
    delete process.env.API_KEY;
  });

  describe("without API_KEY", () => {
    beforeEach(() => {
      delete process.env.API_KEY;
    });

    it("GET /api/farmers returns data", async () => {
      const app = createApp(createTestServices());
      const res = await request(app).get("/api/farmers").expect(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].phoneNumber).toBe("+91999111222");
    });

    it("GET /api/farmers?lang=hi returns strings and lang", async () => {
      const app = createApp(createTestServices());
      const res = await request(app)
        .get("/api/farmers?lang=hi")
        .expect(200);
      expect(res.body.lang).toBe("hi");
      expect(res.body.data[0].farmerName).toBe("एलिस");
      expect(res.body.data[0].stateName).toBe("महा");
    });

    it("GET /api/farmers?lang=xx returns 400", async () => {
      const app = createApp(createTestServices());
      const res = await request(app).get("/api/farmers?lang=xx").expect(400);
      expect(res.body.error).toMatch(/Invalid lang/);
    });

    it("POST /api/farmers/upload without file returns 400", async () => {
      const app = createApp(createTestServices());
      const res = await request(app).post("/api/farmers/upload").expect(400);
      expect(res.body.error).toMatch(/file/i);
    });

    it("POST /api/farmers/upload accepts valid CSV row", async () => {
      const upserts: unknown[] = [];
      const app = createApp(
        createTestServices({
          farmers: [],
          upsertSpy: (u) => {
            upserts.push(u);
          },
        }),
      );
      const csv =
        "phone_number,farmer_name,state_name,district_name,village_name\n+918888888888,,,,\n";
      const res = await request(app)
        .post("/api/farmers/upload")
        .attach("file", Buffer.from(csv, "utf8"), "farmers.csv")
        .expect(200);
      expect(res.body.summary.processed).toBe(1);
      expect(res.body.summary.failed).toBe(0);
      expect(upserts).toHaveLength(1);
    });
  });

  describe("with API_KEY", () => {
    beforeEach(() => {
      process.env.API_KEY = "test-api-secret";
    });

    it("GET /api/farmers without header returns 401", async () => {
      const app = createApp(createTestServices());
      const res = await request(app).get("/api/farmers").expect(401);
      expect(res.body.code).toBe("API_KEY_REQUIRED");
    });

    it("GET /api/farmers with correct x-api-key returns 200", async () => {
      const app = createApp(createTestServices());
      await request(app)
        .get("/api/farmers")
        .set("x-api-key", "test-api-secret")
        .expect(200);
    });

    it("POST /api/farmers/upload requires x-api-key", async () => {
      const app = createApp(createTestServices());
      const csv =
        "phone_number,farmer_name,state_name,district_name,village_name\n+917777777777,,,,\n";
      await request(app)
        .post("/api/farmers/upload")
        .attach("file", Buffer.from(csv, "utf8"), "x.csv")
        .expect(401);
      await request(app)
        .post("/api/farmers/upload")
        .set("x-api-key", "test-api-secret")
        .attach("file", Buffer.from(csv, "utf8"), "x.csv")
        .expect(200);
    });
  });
});
